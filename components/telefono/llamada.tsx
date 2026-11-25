"use client"

import { gateway } from "@ai-sdk/gateway"
import { experimental_useRealtime as useRealtime } from "@ai-sdk/react"
import {
  ChatCircleText,
  ClipboardText,
  Microphone,
  MicrophoneSlash,
  Phone,
  PhoneDisconnect,
  Waveform,
} from "@phosphor-icons/react"
import { cn } from "cn"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import { CLIENTE_EN_VIVO, LLAMADA_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { NEGOCIO } from "@/negocio/config"
import { instrucciones } from "@/negocio/instrucciones"
import { aMensajes, textoDe, type MensajeUI } from "@/negocio/mensajes"
import { negocio, useNegocio, vistoEn } from "@/negocio/store"
import { Orb, type EstadoOrb } from "@/components/orb"

type Fase = "escuchando" | "pensando" | "hablando"

const ETIQUETAS: Record<Fase | "conectando" | "lista", string> = {
  lista: "Listo para llamar",
  conectando: "Conectando",
  escuchando: "Escuchando",
  pensando: "Pensando",
  hablando: "Hablando",
}

function duracion(segundos: number) {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`
}

export function Llamada({ visible, onVolver }: { visible: boolean; onVolver: () => void }) {
  const { modeloVoz, voz } = useDemo()
  const estado = useNegocio()
  const [fase, setFase] = useState<Fase>("escuchando")
  const [silenciado, setSilenciado] = useState(false)
  const [inicio, setInicio] = useState<number>()
  const [segundos, setSegundos] = useState(0)
  const [ronda, setRonda] = useState(0)
  const [falla, setFalla] = useState<string>()
  const microfono = useRef<MediaStream | null>(null)
  const analizador = useRef<{ contexto: AudioContext; nodo: AnalyserNode; datos: Float32Array<ArrayBuffer> } | null>(null)

  /** Volumen del micrófono (RMS de 0 a 1) para que el orb respire con la voz. */
  const nivel = useCallback(() => {
    const a = analizador.current
    if (!a) return 0
    a.nodo.getFloatTimeDomainData(a.datos)
    let suma = 0
    for (const v of a.datos) suma += v * v
    return Math.sqrt(suma / a.datos.length)
  }, [])

  // Las capacidades quedan fijas durante la llamada: cambiarlas recrearía la sesión.
  const capacidades = estado?.capacidades.join(",") ?? ""
  const [clave, setClave] = useState(capacidades)
  const enLlamada = inicio !== undefined
  if (!enLlamada && clave !== capacidades) setClave(capacidades)

  const modelo = useMemo(() => gateway.experimental_realtime(modeloVoz), [modeloVoz])
  const sessionConfig = useMemo(
    () => ({
      instructions: instrucciones({
        ahora: new Date(negocio.leer().ahora),
        capacidades: negocio.leer().capacidades,
        canal: "voz",
      }),
      voice: voz,
      turnDetection: { type: "server-vad" as const },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    }),
    // `ronda` renueva la hora en cada llamada; `clave`, las capacidades.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [voz, clave, ronda]
  )

  const rt = useRealtime({
    model: modelo,
    api: { token: `/api/voz/token?capacidades=${clave}` },
    sessionConfig,
    onToolCall: ({ toolCall }) => {
      setFase("pensando")
      return negocio.ejecutar(LLAMADA_EN_VIVO, toolCall.toolName, toolCall.args, toolCall.toolCallId)
    },
    onEvent: (evento) => {
      if (evento.type === "speech-started") setFase("escuchando")
      else if (evento.type === "speech-stopped" || evento.type === "function-call-arguments-done")
        setFase("pensando")
      else if (evento.type === "audio-delta") setFase("hablando")
      else if (evento.type === "response-done") setFase("escuchando")
    },
    onError: (error) => {
      console.error(error)
      setFalla("Se cortó la conexión con el agente. Probá llamar de nuevo.")
    },
  })

  // Si la sesión falla en medio de la llamada, se corta todo lo local (micrófono, reloj).
  const fallo = rt.status === "error" && inicio !== undefined
  useEffect(() => {
    if (fallo) cortar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallo])

  const conectado = rt.status === "connected"
  const conectando = rt.status === "connecting"

  // Lo que se dice en la llamada aparece en el panel mientras se habla.
  useEffect(() => {
    negocio.reflejar(LLAMADA_EN_VIVO, {
      canal: "voz",
      cliente: CLIENTE_EN_VIVO,
      mensajes: aMensajes(rt.messages as MensajeUI[], vistoEn),
    })
  }, [rt.messages])

  useEffect(() => {
    if (inicio === undefined) return
    const id = setInterval(() => setSegundos(Math.floor((Date.now() - inicio) / 1000)), 500)
    return () => clearInterval(id)
  }, [inicio])

  async function llamar() {
    setFalla(undefined)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      microfono.current = stream
      const contexto = new AudioContext()
      const nodo = contexto.createAnalyser()
      nodo.fftSize = 512
      contexto.createMediaStreamSource(stream).connect(nodo)
      analizador.current = { contexto, nodo, datos: new Float32Array(nodo.fftSize) }
      setInicio(Date.now())
      setSegundos(0)
      setFase("escuchando")
      negocio.cambiar(LLAMADA_EN_VIVO, { enVivo: true, resuelta: false })
      await rt.connect()
      rt.startAudioCapture(stream)
    } catch (e) {
      console.error(e)
      setFalla(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Para llamar hace falta permiso para usar el micrófono."
          : "No se pudo conectar la llamada. Probá de nuevo en un momento."
      )
      cortar()
    }
  }

  function cortar() {
    rt.stopAudioCapture()
    rt.stopPlayback()
    void rt.close()
    microfono.current?.getTracks().forEach((t) => t.stop())
    microfono.current = null
    void analizador.current?.contexto.close()
    analizador.current = null
    setSilenciado(false)
    setInicio(undefined)
    setRonda((r) => r + 1)
    negocio.cambiar(LLAMADA_EN_VIVO, { enVivo: false, resuelta: true })
  }

  function alternarMicrofono() {
    const pista = microfono.current?.getAudioTracks()[0]
    if (!pista) return
    pista.enabled = silenciado
    setSilenciado(!silenciado)
  }

  const estadoOrb: EstadoOrb = !conectado
    ? conectando || (enLlamada && !falla)
      ? "conectando"
      : "inactivo"
    : rt.isPlaying || fase === "hablando"
      ? "hablando"
      : silenciado
        ? "inactivo"
        : fase

  const etiqueta = conectado
    ? ETIQUETAS[rt.isPlaying ? "hablando" : fase]
    : conectando || (enLlamada && !falla)
      ? ETIQUETAS.conectando
      : ETIQUETAS.lista

  const ultimo = (rt.messages as MensajeUI[]).findLast((m) => textoDe(m))
  const acciones = estado?.acciones.filter((a) => a.conversacion === LLAMADA_EN_VIVO) ?? []
  const accion = enLlamada ? acciones.at(-1) : undefined

  return (
    <div className="relative flex h-full flex-col bg-gradient-to-b from-surface via-surface to-subtle">
      <div className="flex items-center justify-between px-4 pt-1">
        <div className="flex items-center gap-2 rounded-full border bg-surface/80 px-3 py-1.5 backdrop-blur">
          <span className={cn("size-2 rounded-full", conectado ? "bg-green" : "bg-ink-3")} />
          <div className="leading-none">
            <p className="text-[13px] font-medium">{NEGOCIO.nombre}</p>
            <p className="tabular mt-0.5 text-[11px] text-ink-2">{enLlamada ? duracion(segundos) : "Voz"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border bg-surface/80 px-3 py-1.5 backdrop-blur">
          <Waveform className="size-4 text-ink-2" />
          <div className="leading-none">
            <p className="text-[12px] font-medium">Grok Voice</p>
            <p className="mt-0.5 text-[11px] text-ink-2 capitalize">{voz}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6">
        {visible ? <Orb estado={estadoOrb} nivel={nivel} className="size-56" /> : <div className="size-56" />}
        <p className="mt-6 text-sm text-ink-2">{etiqueta}</p>
        <p className="mt-2 line-clamp-3 min-h-[3.9em] max-w-[290px] text-center text-[15px] leading-snug text-ink">
          {falla ? (
            <span className="text-red">{falla}</span>
          ) : ultimo ? (
            textoDe(ultimo)
          ) : enLlamada ? (
            ""
          ) : (
            "Hablá con el agente como si llamaras al negocio: pedí un turno, preguntá algo o hacé un pedido."
          )}
        </p>
      </div>

      <div className="px-4">
        <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-medium tracking-wider text-ink-3 uppercase">
          <span className="flex items-center gap-1.5">
            <ClipboardText className="size-3.5" />
            Acción en vivo
          </span>
          <span className="tracking-normal normal-case">
            {accion ? `${acciones.length} en esta llamada` : "Esperando"}
          </span>
        </div>
        {accion ? (
          <TarjetaAccion key={accion.id} herramienta={accion.herramienta} salida={accion.salida} />
        ) : (
          <div className="rounded-lg border border-dashed px-3 py-2.5 text-xs text-ink-2">
            Lo que el agente haga durante la llamada aparece acá: reservas, pedidos, respuestas.
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-5 pt-5 pb-9">
        <button
          type="button"
          onClick={alternarMicrofono}
          disabled={!enLlamada}
          aria-label={silenciado ? "Activar micrófono" : "Silenciar"}
          className="grid size-14 place-items-center rounded-full border bg-surface text-ink transition-transform active:scale-95 disabled:opacity-40"
        >
          {silenciado ? <MicrophoneSlash className="size-5" /> : <Microphone className="size-5" />}
        </button>
        <button
          type="button"
          onClick={onVolver}
          aria-label="Volver al chat"
          className="grid size-14 place-items-center rounded-full border bg-surface text-ink transition-transform active:scale-95"
        >
          <ChatCircleText weight="fill" className="size-5" />
        </button>
        {enLlamada ? (
          <button
            type="button"
            onClick={cortar}
            aria-label="Cortar"
            className="grid size-14 place-items-center rounded-full bg-red text-white transition-transform active:scale-95"
          >
            <PhoneDisconnect weight="fill" className="size-6" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void llamar()}
            aria-label="Llamar"
            className="grid size-14 place-items-center rounded-full bg-green text-white transition-transform active:scale-95"
          >
            <Phone weight="fill" className="size-6" />
          </button>
        )}
      </div>
    </div>
  )
}

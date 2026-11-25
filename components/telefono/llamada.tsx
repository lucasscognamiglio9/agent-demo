"use client"

import { gateway } from "@ai-sdk/gateway"
import { experimental_useRealtime as useRealtime } from "@ai-sdk/react"
import { experimental_decodeRealtimeAudio as decodificar } from "ai"
import { ChatCircleText, MicrophoneSlash, Phone, PhoneDisconnect } from "@phosphor-icons/react"
import { Toggle } from "@ui-sdk/react/toggle"
import { Toolbar, ToolbarButton } from "@ui-sdk/react/toolbar"
import { cn } from "cn"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import { avisar } from "@/components/demo/avisos"
import { CLIENTE_EN_VIVO, LLAMADA_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { Orb, type EstadoOrb } from "@/components/orb"
import { NEGOCIO } from "@/negocio/config"
import { instrucciones } from "@/negocio/instrucciones"
import { aMensajes, textoDe, type MensajeUI } from "@/negocio/mensajes"
import { negocio, useNegocio, vistoEn } from "@/negocio/store"

type Fase = "escuchando" | "pensando" | "hablando"

const ETIQUETAS: Record<Fase | "conectando" | "lista", string> = {
  lista: "Listo para llamar",
  conectando: "Conectando",
  escuchando: "Escuchando",
  pensando: "Pensando",
  hablando: "Hablando",
}

const MUESTRAS_POR_SEGUNDO = 24_000

function duracion(segundos: number) {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`
}

function rms(muestras: Float32Array) {
  let suma = 0
  for (const v of muestras) suma += v * v
  return Math.sqrt(suma / Math.max(1, muestras.length))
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

  const salida = useRef<{ desde: number; hasta: number; nivel: number }[]>([])

  const nivelMicrofono = useCallback(() => {
    const a = analizador.current
    if (!a) return 0
    a.nodo.getFloatTimeDomainData(a.datos)
    return rms(a.datos)
  }, [])

  // El audio llega más rápido de lo que suena: se agenda cada trozo para leer su volumen cuando se escucha.
  const nivelSalida = useCallback(() => {
    const ahora = performance.now()
    const cola = salida.current
    while (cola.length && cola[0]!.hasta < ahora) cola.shift()
    const actual = cola[0]
    return actual && actual.desde <= ahora ? actual.nivel : 0
  }, [])

  function agendar(base64: string) {
    const muestras = decodificar(base64)
    const cola = salida.current
    const desde = Math.max(performance.now(), cola.at(-1)?.hasta ?? 0)
    cola.push({ desde, hasta: desde + (muestras.length / MUESTRAS_POR_SEGUNDO) * 1000, nivel: rms(muestras) })
  }

  // Cambiar las capacidades en plena llamada recrearía la sesión: se congelan hasta cortar.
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [voz, clave, ronda]
  )

  const rt = useRealtime({
    model: modelo,
    api: { token: `/api/voz/token?capacidades=${clave}` },
    sessionConfig,
    onToolCall: ({ toolCall }) => {
      setFase("pensando")
      const salida = negocio.ejecutar(LLAMADA_EN_VIVO, toolCall.toolName, toolCall.args, toolCall.toolCallId)
      avisar(toolCall.toolName, salida)
      return salida
    },
    onEvent: (evento) => {
      if (evento.type === "speech-started") {
        salida.current = []
        setFase("escuchando")
      } else if (evento.type === "speech-stopped" || evento.type === "function-call-arguments-done")
        setFase("pensando")
      else if (evento.type === "audio-delta") {
        agendar(evento.delta)
        setFase("hablando")
      }
      else if (evento.type === "response-done") setFase("escuchando")
    },
    onError: (error) => {
      console.error(error)
      setFalla("Se cortó la conexión con el agente. Probá llamar de nuevo.")
    },
  })

  const fallo = rt.status === "error" && inicio !== undefined
  useEffect(() => {
    if (fallo) cortar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallo])

  const conectado = rt.status === "connected"
  const conectando = rt.status === "connecting"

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
    salida.current = []
    setSilenciado(false)
    setInicio(undefined)
    setRonda((r) => r + 1)
    negocio.cambiar(LLAMADA_EN_VIVO, { enVivo: false, resuelta: true })
  }

  function silenciar(silencio: boolean) {
    const pista = microfono.current?.getAudioTracks()[0]
    if (!pista) return
    pista.enabled = !silencio
    setSilenciado(silencio)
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

  const hablando = estadoOrb === "hablando"
  const nivel = hablando ? nivelSalida : nivelMicrofono
  const subtitulo = falla ?? (ultimo ? textoDe(ultimo) : enLlamada ? "" : "Pedí un turno, preguntá algo o hacé un pedido.")

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 text-xs">
        <span className="flex h-7 items-center gap-2 rounded-full border px-3">
          <span className={enLlamada ? "latido size-1.5 rounded-full bg-green" : "size-1.5 rounded-full bg-line-strong"} />
          <span className="font-medium">{enLlamada ? "En vivo" : NEGOCIO.nombre}</span>
          {enLlamada && <span className="tabular text-ink-2">{duracion(segundos)}</span>}
        </span>
        <span className="flex h-7 items-center rounded-full border px-3 font-mono text-ink-2">grok-voice · {voz}</span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center">
        {visible ? <Orb estado={estadoOrb} nivel={nivel} className="size-[300px]" /> : <div className="size-[300px]" />}
        <p role="status" className="-mt-4 text-sm text-ink-2">
          {etiqueta}
        </p>
        <p
          aria-live="polite"
          className={cn(
            "mt-3 line-clamp-3 min-h-[4.2em] max-w-[300px] px-4 text-center text-[15px] leading-snug text-pretty",
            falla && "text-red",
            !ultimo && !falla && "text-ink-2"
          )}
        >
          {subtitulo}
        </p>
      </div>

      <div className="px-4">
        <p className="mb-1.5 flex justify-between text-xs text-ink-2">
          <span>Acción</span>
          <span className="tabular">{accion ? `${acciones.length} en esta llamada` : "Ninguna todavía"}</span>
        </p>
        {accion ? (
          <TarjetaAccion key={accion.id} herramienta={accion.herramienta} salida={accion.salida} className="rounded-lg" />
        ) : (
          <div className="rounded-lg border border-dashed px-3 py-2.5 text-xs text-ink-2">
            Reservas, pedidos y respuestas aparecen acá mientras se habla.
          </div>
        )}
      </div>

      <Toolbar aria-label="Controles de la llamada" className="justify-center gap-4 border-0 bg-transparent pt-5 pb-9">
        <Toggle
          pressed={silenciado}
          onPressedChange={silenciar}
          disabled={!enLlamada}
          aria-label="Silenciar"
          className="size-14 rounded-full"
        >
          <MicrophoneSlash className="size-5" />
        </Toggle>
        <ToolbarButton onClick={onVolver} aria-label="Volver al chat" className="size-14 rounded-full">
          <ChatCircleText className="size-5" />
        </ToolbarButton>
        {enLlamada ? (
          <ToolbarButton onClick={cortar} aria-label="Cortar" data-variant="destructive" className="size-14 rounded-full">
            <PhoneDisconnect weight="fill" className="size-6" />
          </ToolbarButton>
        ) : (
          <ToolbarButton onClick={() => void llamar()} aria-label="Llamar" data-variant="solid" className="size-14 rounded-full">
            <Phone weight="fill" className="size-6" />
          </ToolbarButton>
        )}
      </Toolbar>
    </div>
  )
}

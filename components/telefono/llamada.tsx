"use client"

import { gateway } from "@ai-sdk/gateway"
import { experimental_useRealtime as useRealtime } from "@ai-sdk/react"
import {
  ChatCircleText,
  MicrophoneSlash,
  Phone,
  PhoneDisconnect,
} from "@phosphor-icons/react"
import { Toggle } from "@ui-sdk/react/toggle"
import { Toolbar, ToolbarButton } from "@ui-sdk/react/toolbar"
import { cn } from "cn"
import { useEffect, useMemo, useRef, useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import { Persona, type PersonaState } from "@/components/ai-elements/persona"
import { avisar } from "@/components/demo/avisos"
import {
  CLIENTE_EN_VIVO,
  LLAMADA_EN_VIVO,
  useDemo,
} from "@/components/demo/contexto"
import { minutosYSegundos } from "@/lib/formato"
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

export function Llamada({
  visible,
  onVolver,
}: {
  visible: boolean
  onVolver: () => void
}) {
  const { modeloVoz, voz } = useDemo()
  const estado = useNegocio()
  const [fase, setFase] = useState<Fase>("escuchando")
  const [silenciado, setSilenciado] = useState(false)
  const [inicio, setInicio] = useState<number>()
  const [segundos, setSegundos] = useState(0)
  const [ronda, setRonda] = useState(0)
  const [falla, setFalla] = useState<string>()
  const microfono = useRef<MediaStream | null>(null)

  // Cambiar las capacidades en plena llamada recrearía la sesión: se congelan hasta cortar.
  const capacidades = estado?.capacidades.join(",") ?? ""
  const [clave, setClave] = useState(capacidades)
  const enLlamada = inicio !== undefined
  if (!enLlamada && clave !== capacidades) setClave(capacidades)

  const modelo = useMemo(
    () => gateway.experimental_realtime(modeloVoz),
    [modeloVoz]
  )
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
      const salida = negocio.ejecutar(
        LLAMADA_EN_VIVO,
        toolCall.toolName,
        toolCall.args,
        toolCall.toolCallId
      )
      avisar(toolCall.toolName, salida)
      return salida
    },
    onEvent: (evento) => {
      if (evento.type === "speech-started") setFase("escuchando")
      else if (
        evento.type === "speech-stopped" ||
        evento.type === "function-call-arguments-done"
      )
        setFase("pensando")
      else if (evento.type === "audio-delta") setFase("hablando")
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
    const id = setInterval(
      () => setSegundos(Math.floor((Date.now() - inicio) / 1000)),
      500
    )
    return () => clearInterval(id)
  }, [inicio])

  async function llamar() {
    setFalla(undefined)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      microfono.current = stream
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

  const persona: PersonaState = !conectado
    ? conectando || (enLlamada && !falla)
      ? "thinking"
      : "idle"
    : rt.isPlaying || fase === "hablando"
      ? "speaking"
      : silenciado
        ? "asleep"
        : fase === "pensando"
          ? "thinking"
          : "listening"

  const etiqueta = conectado
    ? ETIQUETAS[rt.isPlaying ? "hablando" : fase]
    : conectando || (enLlamada && !falla)
      ? ETIQUETAS.conectando
      : ETIQUETAS.lista

  const ultimo = (rt.messages as MensajeUI[]).findLast((m) => textoDe(m))
  const acciones =
    estado?.acciones.filter((a) => a.conversacion === LLAMADA_EN_VIVO) ?? []
  const accion = enLlamada ? acciones.at(-1) : undefined

  const subtitulo =
    falla ??
    (ultimo
      ? textoDe(ultimo)
      : enLlamada
        ? ""
        : "Pedí un turno, preguntá algo o hacé un pedido.")

  return (
    <>
      <div className="flex items-center justify-between px-4 pt-3 text-xs lg:pt-0">
        <span className="flex h-7 items-center gap-2 rounded-full border px-3">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              enLlamada
                ? "bg-green motion-safe:animate-pulse"
                : "bg-line-strong"
            )}
          />
          <span className="font-medium">
            {enLlamada ? "En vivo" : NEGOCIO.nombre}
          </span>
          {enLlamada && (
            <span className="text-ink-2 tabular-nums">
              {minutosYSegundos(segundos * 1000)}
            </span>
          )}
        </span>
        <span className="flex h-7 items-center rounded-full border px-3 font-mono text-ink-2">
          grok-voice · {voz}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        {visible && (
          <Persona state={persona} variant="opal" className="size-64" />
        )}
        <p role="status" className="text-sm text-ink-2">
          {etiqueta}
        </p>
        <p
          aria-live="polite"
          className={cn(
            "line-clamp-3 min-h-[4.2em] max-w-[300px] px-4 text-center text-[15px] leading-snug text-pretty",
            falla ? "text-red" : !ultimo && "text-ink-2"
          )}
        >
          {subtitulo}
        </p>
      </div>

      <div className="px-4">
        <p className="mb-1.5 flex justify-between text-xs text-ink-2">
          <span>Acción</span>
          <span className="tabular-nums">
            {accion ? `${acciones.length} en esta llamada` : "Ninguna todavía"}
          </span>
        </p>
        {accion ? (
          <TarjetaAccion
            key={accion.id}
            herramienta={accion.herramienta}
            salida={accion.salida}
            className="rounded-xl"
          />
        ) : (
          <p className="rounded-xl border border-dashed px-3 py-2.5 text-xs text-ink-2">
            Reservas, pedidos y respuestas aparecen acá mientras se habla.
          </p>
        )}
      </div>

      <div
        data-region="controles-llamada"
        className="flex justify-center pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pb-9"
      >
        <Toolbar aria-label="Controles de la llamada" data-variant="ghost">
          <Toggle
            pressed={silenciado}
            onPressedChange={silenciar}
            disabled={!enLlamada}
            aria-label="Silenciar"
          >
            <MicrophoneSlash className="size-5" />
          </Toggle>
          <ToolbarButton onClick={onVolver} aria-label="Volver al chat">
            <ChatCircleText className="size-5" />
          </ToolbarButton>
          {enLlamada ? (
            <ToolbarButton
              onClick={cortar}
              aria-label="Cortar"
              data-variant="destructive"
            >
              <PhoneDisconnect weight="fill" className="size-6" />
            </ToolbarButton>
          ) : (
            <ToolbarButton
              onClick={() => void llamar()}
              aria-label="Llamar"
              data-variant="solid"
            >
              <Phone weight="fill" className="size-6" />
            </ToolbarButton>
          )}
        </Toolbar>
      </div>
    </>
  )
}

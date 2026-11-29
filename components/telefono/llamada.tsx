"use client"

import { gateway } from "@ai-sdk/gateway"
import { experimental_useRealtime as useRealtime } from "@ai-sdk/react"
import {
  ArrowClockwise,
  ChatCircleText,
  MicrophoneSlash,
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
import { instrucciones } from "@/negocio/instrucciones"
import { aMensajes, textoDe, type MensajeUI } from "@/negocio/mensajes"
import { negocio, useDelNegocio, vistoEn } from "@/negocio/store"

type Fase = "conectando" | "escuchando" | "pensando" | "hablando"

const ETIQUETAS: Record<Fase, string> = {
  conectando: "Conectando…",
  escuchando: "Escuchando",
  pensando: "Pensando",
  hablando: "Hablando",
}

const MUESTRAS_POR_SEGUNDO = 24_000
const REFLEJO_MS = 250

export type Llamada = ReturnType<typeof useLlamada>

export function useLlamada({ onTerminar }: { onTerminar: () => void }) {
  const { modeloVoz, voz } = useDemo()
  const capacidades = useDelNegocio((e) => e.capacidades.join(",")) ?? ""
  const [fase, setFase] = useState<Fase>("conectando")
  const [silenciado, setSilenciado] = useState(false)
  const [inicio, setInicio] = useState<number>()
  const [ronda, setRonda] = useState(0)
  const [falla, setFalla] = useState<string>()
  const microfono = useRef<MediaStream | null>(null)

  // Cambiar las capacidades en plena llamada recrearía la sesión: se congelan hasta cortar.
  const enLlamada = inicio !== undefined
  const [clave, setClave] = useState(capacidades)
  if (!enLlamada && clave !== capacidades) setClave(capacidades)

  const modelo = useMemo(
    () => gateway.experimental_realtime(modeloVoz),
    [modeloVoz]
  )
  const sessionConfig = useMemo(
    () => ({
      instructions: instrucciones({
        ahora: new Date(),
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
    sampleRate: MUESTRAS_POR_SEGUNDO,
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
      setFalla(
        rt.status === "connected"
          ? "Se cortó la llamada."
          : "No se pudo conectar con el agente."
      )
    },
  })

  const conectado = rt.status === "connected"
  const fallo = rt.status === "error" && enLlamada
  useEffect(() => {
    if (fallo) cortar({ volver: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallo])

  // La transcripción llega palabra por palabra: el panel se actualiza a ritmo humano, no por cada evento.
  const mensajes = rt.messages as MensajeUI[]
  const ultimoReflejo = useRef(0)
  useEffect(() => {
    const reflejar = () => {
      ultimoReflejo.current = performance.now()
      negocio.reflejar(LLAMADA_EN_VIVO, {
        canal: "voz",
        cliente: CLIENTE_EN_VIVO,
        mensajes: aMensajes(mensajes, vistoEn),
      })
    }
    const espera = REFLEJO_MS - (performance.now() - ultimoReflejo.current)
    if (espera <= 0) return reflejar()
    const id = setTimeout(reflejar, espera)
    return () => clearTimeout(id)
  }, [mensajes])

  async function iniciar() {
    if (enLlamada) return
    setFalla(undefined)
    setFase("conectando")
    setInicio(Date.now())
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      microfono.current = stream
      negocio.cambiar(LLAMADA_EN_VIVO, { enVivo: true, resuelta: false })
      await rt.connect()
      rt.startAudioCapture(stream)
      setFase("escuchando")
    } catch (e) {
      console.error(e)
      setFalla(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Para llamar hace falta permiso para usar el micrófono."
          : "No se pudo conectar con el agente."
      )
      cortar({ volver: false })
    }
  }

  function cortar({ volver = true }: { volver?: boolean } = {}) {
    rt.stopAudioCapture()
    rt.stopPlayback()
    void rt.close()
    microfono.current?.getTracks().forEach((t) => t.stop())
    microfono.current = null
    setSilenciado(false)
    setInicio(undefined)
    setRonda((r) => r + 1)
    negocio.cambiar(LLAMADA_EN_VIVO, { enVivo: false, resuelta: true })
    if (volver) onTerminar()
  }

  function silenciar(silencio: boolean) {
    const pista = microfono.current?.getAudioTracks()[0]
    if (!pista) return
    pista.enabled = !silencio
    setSilenciado(silencio)
  }

  const momento: Fase = !conectado
    ? "conectando"
    : rt.isPlaying
      ? "hablando"
      : fase

  return {
    enLlamada,
    conectado,
    inicio,
    falla,
    silenciado,
    momento,
    mensajes,
    iniciar,
    cortar,
    silenciar,
  }
}

function Duracion({ inicio }: { inicio: number }) {
  const [ahora, setAhora] = useState(inicio)
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="tabular-nums">
      {minutosYSegundos(Math.max(0, ahora - inicio))}
    </span>
  )
}

const PERSONA: Record<Fase, PersonaState> = {
  conectando: "thinking",
  escuchando: "listening",
  pensando: "thinking",
  hablando: "speaking",
}

export function PantallaLlamada({
  llamada,
  visible,
  onChat,
}: {
  llamada: Llamada
  visible: boolean
  onChat: () => void
}) {
  const { voz } = useDemo()
  const accion = useDelNegocio((e) =>
    e.acciones.findLast((a) => a.conversacion === LLAMADA_EN_VIVO)
  )
  const [desde] = useState(() => Date.now())
  const {
    enLlamada,
    inicio,
    falla,
    silenciado,
    momento,
    mensajes,
    iniciar,
    cortar,
    silenciar,
  } = llamada

  const ultimo = mensajes.findLast((m) => textoDe(m))
  const estado: PersonaState = !enLlamada
    ? "idle"
    : silenciado
      ? "asleep"
      : PERSONA[momento]
  const accionDeEstaLlamada =
    accion && inicio && accion.at >= inicio ? accion : undefined

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[radial-gradient(120%_70%_at_50%_0%,var(--ui-muted),var(--ui-background)_70%)]">
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-3">
        <span className="flex h-8 items-center gap-2 rounded-full px-3 text-xs font-medium vidrio">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              enLlamada ? "bg-green motion-safe:animate-pulse" : "bg-red"
            )}
          />
          {enLlamada && inicio ? (
            <Duracion inicio={inicio} />
          ) : (
            "Llamada terminada"
          )}
        </span>
        <span className="flex h-8 items-center rounded-full px-3 text-xs text-ink-2 capitalize vidrio">
          Voz {voz}
        </span>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        {visible && (
          <Persona state={estado} variant="obsidian" className="size-56" />
        )}
        <div className="flex min-h-28 flex-col items-center gap-2 text-center">
          <p role="status" className="text-sm font-medium text-ink-2">
            {falla ?? (enLlamada ? ETIQUETAS[momento] : "")}
          </p>
          <p
            aria-live="polite"
            key={ultimo?.id ?? desde}
            className="line-clamp-3 max-w-72 text-[17px] leading-snug text-pretty motion-safe:animate-[aparecer_300ms_ease-out]"
          >
            {ultimo
              ? textoDe(ultimo)
              : enLlamada
                ? "Hablá cuando quieras."
                : ""}
          </p>
        </div>
      </div>

      <div className="px-4">
        {accionDeEstaLlamada && (
          <TarjetaAccion
            key={accionDeEstaLlamada.id}
            herramienta={accionDeEstaLlamada.herramienta}
            salida={accionDeEstaLlamada.salida}
            className="rounded-2xl border-0 vidrio motion-safe:animate-[subir_350ms_cubic-bezier(.2,.8,.2,1)]"
          />
        )}
      </div>

      <div
        data-region="controles-llamada"
        className="flex justify-center pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pb-8"
      >
        {enLlamada ? (
          <Toolbar aria-label="Controles de la llamada" data-variant="vidrio">
            <Toggle
              pressed={silenciado}
              onPressedChange={silenciar}
              aria-label="Silenciar"
            >
              <MicrophoneSlash className="size-6" />
            </Toggle>
            <ToolbarButton onClick={onChat} aria-label="Ver el chat">
              <ChatCircleText className="size-6" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => cortar()}
              aria-label="Cortar"
              data-variant="destructive"
            >
              <PhoneDisconnect weight="fill" className="size-7" />
            </ToolbarButton>
          </Toolbar>
        ) : (
          <Toolbar aria-label="Después de la llamada" data-variant="vidrio">
            <ToolbarButton onClick={onChat} aria-label="Volver al chat">
              <ChatCircleText className="size-6" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => void iniciar()}
              aria-label="Llamar de nuevo"
              data-variant="solid"
            >
              <ArrowClockwise weight="bold" className="size-6" />
            </ToolbarButton>
          </Toolbar>
        )}
      </div>
    </div>
  )
}

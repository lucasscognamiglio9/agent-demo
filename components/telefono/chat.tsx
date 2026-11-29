"use client"

import { useChat } from "@ai-sdk/react"
import {
  ArrowUp,
  CalendarPlus,
  CreditCard,
  Gift,
  Headset,
  Phone,
} from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { cn } from "cn"
import { useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import { CHAT_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { Marca } from "@/components/marca"
import { NEGOCIO } from "@/negocio/config"
import {
  accionesDe,
  autorDe,
  textoDe,
  type MensajeUI,
} from "@/negocio/mensajes"
import { useDelNegocio } from "@/negocio/store"

const EJEMPLOS = [
  {
    Icono: CalendarPlus,
    titulo: "Reservar un turno",
    pregunta: "¿Tienen lugar mañana a la tarde?",
  },
  {
    Icono: Gift,
    titulo: "Hacer un pedido",
    pregunta: "Quiero 2 gift cards para regalar",
  },
  {
    Icono: CreditCard,
    titulo: "Precios y pagos",
    pregunta: "¿Cuánto sale y cómo se paga?",
  },
  {
    Icono: Headset,
    titulo: "Hablar con alguien",
    pregunta: "Quiero hablar con una persona",
  },
]

function Escribiendo() {
  return (
    <li
      aria-label="Escribiendo"
      className="flex w-fit gap-1 rounded-[20px] rounded-bl-md bg-subtle px-4 py-3"
    >
      {[0, 150, 300].map((retraso) => (
        <span
          key={retraso}
          className="size-1.5 rounded-full bg-ink-2 motion-safe:animate-[punto_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${retraso}ms` }}
        />
      ))}
    </li>
  )
}

function Burbuja({ mensaje }: { mensaje: MensajeUI }) {
  const autor = autorDe(mensaje)
  const texto = textoDe(mensaje)
  const propio = autor === "cliente"
  return (
    <li
      className={cn(
        "flex flex-col gap-1.5 motion-safe:animate-[subir_250ms_cubic-bezier(.2,.8,.2,1)]",
        propio ? "items-end" : "items-start"
      )}
    >
      {accionesDe(mensaje).map((a) => (
        <TarjetaAccion
          key={a.id}
          herramienta={a.herramienta}
          salida={a.salida}
          corriendo={a.estado === "corriendo"}
          className="w-[82%] rounded-2xl"
        />
      ))}
      {texto && autor === "equipo" && (
        <span className="px-3 text-[11px] text-ink-2">
          {NEGOCIO.nombre} · Equipo
        </span>
      )}
      {texto && (
        <p
          className={cn(
            "max-w-[80%] rounded-[20px] px-3.5 py-2 text-[15px] leading-snug whitespace-pre-wrap",
            propio ? "rounded-br-md bg-ink text-bg" : "rounded-bl-md bg-subtle",
            autor === "equipo" && "ring-1 ring-ink"
          )}
        >
          {texto}
        </p>
      )}
    </li>
  )
}

function Bienvenida({ onElegir }: { onElegir: (texto: string) => void }) {
  return (
    <div className="flex min-h-full flex-col justify-end gap-6 px-4 pt-28 pb-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <Marca className="size-16 rounded-full text-2xl" />
        <h2 className="text-lg font-semibold">{NEGOCIO.nombre}</h2>
        <p className="text-sm text-ink-2">
          Responde al instante, por chat o por llamada.
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {EJEMPLOS.map(({ Icono, titulo, pregunta }, i) => (
          <li
            key={titulo}
            className="motion-safe:animate-[subir_400ms_cubic-bezier(.2,.8,.2,1)_both]"
            style={{ animationDelay: `${80 + i * 60}ms` }}
          >
            <Button data-variant="ejemplo" onClick={() => onElegir(pregunta)}>
              <Icono aria-hidden="true" className="size-5" />
              <span className="font-medium">{titulo}</span>{" "}
              <span className="text-[13px] text-ink-2">{pregunta}</span>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ChatDelCelular({
  enLlamada,
  onLlamar,
  onVolverALlamada,
}: {
  enLlamada: boolean
  onLlamar: () => void
  onVolverALlamada: () => void
}) {
  const { chat } = useDemo()
  const { messages, sendMessage, setMessages, status, error, regenerate } =
    useChat({ chat })
  const atiendeEquipo = useDelNegocio(
    (e) =>
      e.conversaciones.find((c) => c.id === CHAT_EN_VIVO)?.control === "equipo"
  )
  const [borrador, setBorrador] = useState("")

  const ocupado = status === "submitted" || status === "streaming"
  const ultimo = messages.at(-1)
  const escribiendo =
    !atiendeEquipo &&
    (status === "submitted" ||
      (status === "streaming" &&
        ultimo?.role === "assistant" &&
        !textoDe(ultimo) &&
        !accionesDe(ultimo).length))

  function enviar(texto: string) {
    const limpio = texto.trim()
    if (!limpio || (ocupado && !atiendeEquipo)) return
    setBorrador("")
    if (atiendeEquipo) {
      setMessages([
        ...messages,
        {
          id: crypto.randomUUID(),
          role: "user",
          parts: [{ type: "text", text: limpio }],
        },
      ])
      return
    }
    void sendMessage({ text: limpio })
  }

  return (
    <div className="relative h-full">
      <Desplazable nombre="Conversación del chat" alFinal className="h-full">
        {messages.length === 0 ? (
          <Bienvenida onElegir={enviar} />
        ) : (
          <ol
            aria-live="polite"
            className="flex flex-col gap-2 px-3 pt-28 pb-24 lg:pt-32"
          >
            {messages.map((m) => (
              <Burbuja key={m.id} mensaje={m} />
            ))}
            {escribiendo && <Escribiendo />}
            {error && (
              <li className="flex items-center gap-2 px-1 text-xs text-red">
                No se pudo conectar con el agente.
                <Button onClick={() => void regenerate()} data-variant="ghost">
                  Reintentar
                </Button>
              </li>
            )}
          </ol>
        )}
      </Desplazable>

      <header className="absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 vidrio-barra lg:pt-12">
        <Marca className="size-9 rounded-full text-sm" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[15px] font-semibold">{NEGOCIO.nombre}</p>
          <p className="truncate text-xs text-ink-2">
            {atiendeEquipo ? "Te atiende el equipo" : "Asistente · en línea"}
          </p>
        </div>
        {enLlamada ? (
          <Button
            onClick={onVolverALlamada}
            data-variant="en-llamada"
            className="motion-safe:animate-pulse"
          >
            <Phone weight="fill" aria-hidden="true" className="size-4" />
            En llamada
          </Button>
        ) : (
          <Button onClick={onLlamar} aria-label="Llamar" data-variant="vidrio">
            <Phone weight="fill" className="size-5" />
          </Button>
        )}
      </header>

      <form
        className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-2 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-6"
        onSubmit={(e) => {
          e.preventDefault()
          enviar(borrador)
        }}
      >
        <Input
          value={borrador}
          onValueChange={setBorrador}
          placeholder="Mensaje"
          aria-label="Mensaje"
          autoComplete="off"
          enterKeyHint="send"
          data-variant="vidrio"
          className="flex-1"
        />
        <Button
          type="submit"
          aria-label="Enviar mensaje"
          disabled={!borrador.trim()}
          data-variant="solid"
        >
          <ArrowUp weight="bold" className="size-4" />
        </Button>
      </form>
    </div>
  )
}

"use client"

import { useChat } from "@ai-sdk/react"
import { ArrowUp, CaretLeft, Phone } from "@phosphor-icons/react"
import { cn } from "cn"
import { useState } from "react"
import { StickToBottom } from "use-stick-to-bottom"

import { TarjetaAccion } from "@/components/accion"
import { CHAT_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { NEGOCIO } from "@/negocio/config"
import { accionesDe, autorDe, textoDe, type MensajeUI } from "@/negocio/mensajes"
import { useNegocio } from "@/negocio/store"
import { AvatarAgente } from "./avatar"

const SUGERENCIAS = [
  "¿Tienen turno para mañana?",
  "¿Qué medios de pago aceptan?",
  "Quiero pedir 2 gift cards",
  "Quiero hablar con una persona",
]

function Escribiendo() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-subtle px-3.5 py-3">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className="latido size-1.5 rounded-full bg-ink-3"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </div>
  )
}

function Burbuja({ mensaje }: { mensaje: MensajeUI }) {
  const autor = autorDe(mensaje)
  const texto = textoDe(mensaje)
  const acciones = accionesDe(mensaje)
  return (
    <div className={cn("entra flex flex-col gap-1.5", autor === "cliente" ? "items-end" : "items-start")}>
      {acciones.map((a) => (
        <TarjetaAccion
          key={a.id}
          herramienta={a.herramienta}
          salida={a.salida}
          corriendo={a.estado === "corriendo"}
          className="w-[82%]"
        />
      ))}
      {texto && (
        <>
          {autor === "equipo" && (
            <span className="px-1 text-[11px] font-medium text-ink-2">
              {NEGOCIO.nombre} · Equipo
            </span>
          )}
          <p
            className={cn(
              "max-w-[82%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug whitespace-pre-wrap",
              autor === "cliente" && "rounded-br-md bg-ink text-bg",
              autor === "agente" && "rounded-bl-md bg-subtle text-ink",
              autor === "equipo" && "rounded-bl-md border border-blue/30 bg-blue/5 text-ink"
            )}
          >
            {texto}
          </p>
        </>
      )}
    </div>
  )
}

export function ChatDelCelular({ onLlamar }: { onLlamar: () => void }) {
  const { chat } = useDemo()
  const { messages, sendMessage, setMessages, status, error, regenerate } = useChat({ chat })
  const estado = useNegocio()
  const [borrador, setBorrador] = useState("")

  const conversacion = estado?.conversaciones.find((c) => c.id === CHAT_EN_VIVO)
  const atiendeEquipo = conversacion?.control === "equipo"
  const ocupado = status === "submitted" || status === "streaming"
  const ultimo = messages.at(-1)
  const esperando =
    !atiendeEquipo &&
    (status === "submitted" ||
      (status === "streaming" && ultimo?.role === "assistant" && !textoDe(ultimo) && !accionesDe(ultimo).length))

  function enviar(texto: string) {
    const limpio = texto.trim()
    if (!limpio || (ocupado && !atiendeEquipo)) return
    setBorrador("")
    if (atiendeEquipo) {
      // Con el equipo al mando, el mensaje queda en la conversación y no despierta al agente.
      setMessages([
        ...messages,
        { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: limpio }] },
      ])
      return
    }
    void sendMessage({ text: limpio })
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2.5 border-b px-3 pt-1 pb-2.5">
        <CaretLeft className="size-5 text-blue" weight="bold" />
        <AvatarAgente className="size-9" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[15px] font-semibold">{NEGOCIO.nombre}</p>
          <p className="truncate text-xs text-ink-2">
            {atiendeEquipo ? "Te atiende una persona del equipo" : `${NEGOCIO.agente} · responde al instante`}
          </p>
        </div>
        <button
          type="button"
          onClick={onLlamar}
          aria-label="Llamar"
          className="grid size-9 place-items-center rounded-full text-blue transition-colors hover:bg-subtle active:scale-95"
        >
          <Phone weight="fill" className="size-5" />
        </button>
      </header>

      <StickToBottom className="scroll-fino relative min-h-0 flex-1 overflow-y-auto" resize="smooth" initial="instant">
        <StickToBottom.Content className="flex flex-col gap-3 px-3 py-4">
          {messages.length === 0 ? (
            <div className="entra flex flex-col items-center px-4 pt-10 text-center">
              <AvatarAgente className="size-16" />
              <p className="mt-4 text-lg font-semibold tracking-tight">{NEGOCIO.nombre}</p>
              <p className="mt-1 text-sm text-balance text-ink-2">
                Un agente de IA te atiende al instante: agenda, responde y toma pedidos.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGERENCIAS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => enviar(s)}
                    className="rounded-full border bg-surface px-3 py-1.5 text-[13px] text-ink transition-colors hover:bg-subtle active:scale-[0.98]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <span className="mx-auto rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-2">
                Hoy
              </span>
              {messages.map((m) => (
                <Burbuja key={m.id} mensaje={m} />
              ))}
              {esperando && <Escribiendo />}
              {error && (
                <div className="flex items-center gap-2 text-xs text-red">
                  No se pudo conectar con el agente.
                  <button type="button" className="font-medium underline" onClick={() => void regenerate()}>
                    Reintentar
                  </button>
                </div>
              )}
            </>
          )}
        </StickToBottom.Content>
      </StickToBottom>

      <form
        className="flex items-end gap-2 px-3 pt-2 pb-7"
        onSubmit={(e) => {
          e.preventDefault()
          enviar(borrador)
        }}
      >
        <input
          value={borrador}
          onChange={(e) => setBorrador(e.target.value)}
          placeholder="Mensaje"
          aria-label="Mensaje"
          className="h-10 min-w-0 flex-1 rounded-full border bg-surface px-4 text-[15px] outline-none placeholder:text-ink-3 focus:border-ink-3"
        />
        <button
          type="submit"
          aria-label="Enviar"
          disabled={!borrador.trim()}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-bg transition-[opacity,transform] active:scale-95 disabled:opacity-30"
        >
          <ArrowUp weight="bold" className="size-4" />
        </button>
      </form>
    </div>
  )
}

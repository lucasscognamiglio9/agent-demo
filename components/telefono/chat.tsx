"use client"

import { useChat } from "@ai-sdk/react"
import { ArrowUp, Phone } from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { cn } from "cn"
import { useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import { useAlFondo } from "@/components/al-fondo"
import { CHAT_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { Marca } from "@/components/marca"
import { NEGOCIO } from "@/negocio/config"
import { accionesDe, autorDe, textoDe, type MensajeUI } from "@/negocio/mensajes"
import { useNegocio } from "@/negocio/store"

const SUGERENCIAS = [
  "¿Tienen turno para mañana?",
  "¿Qué medios de pago aceptan?",
  "Quiero pedir 2 gift cards",
  "Quiero hablar con una persona",
]

function Burbuja({ mensaje }: { mensaje: MensajeUI }) {
  const autor = autorDe(mensaje)
  const texto = textoDe(mensaje)
  return (
    <div className={cn("flex flex-col gap-1.5", autor === "cliente" ? "items-end" : "items-start")}>
      {accionesDe(mensaje).map((a) => (
        <TarjetaAccion
          key={a.id}
          herramienta={a.herramienta}
          salida={a.salida}
          corriendo={a.estado === "corriendo"}
          className="w-[82%] rounded-lg"
        />
      ))}
      {texto && autor === "equipo" && <span className="px-1 text-[11px] text-ink-2">Equipo de {NEGOCIO.nombre}</span>}
      {texto && (
        <p
          className={cn(
            "max-w-[82%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug whitespace-pre-wrap",
            autor === "cliente" ? "rounded-br-sm bg-ink text-bg" : "rounded-bl-sm bg-subtle",
            autor === "equipo" && "border border-ink"
          )}
        >
          {texto}
        </p>
      )}
    </div>
  )
}

export function ChatDelCelular({ onLlamar }: { onLlamar: () => void }) {
  const { chat } = useDemo()
  const { messages, sendMessage, setMessages, status, error, regenerate } = useChat({ chat })
  const estado = useNegocio()
  const [borrador, setBorrador] = useState("")
  const lista = useAlFondo<HTMLDivElement>(messages)

  const atiendeEquipo = estado?.conversaciones.find((c) => c.id === CHAT_EN_VIVO)?.control === "equipo"
  const ocupado = status === "submitted" || status === "streaming"
  const ultimo = messages.at(-1)
  const escribiendo =
    !atiendeEquipo &&
    (status === "submitted" ||
      (status === "streaming" && ultimo?.role === "assistant" && !textoDe(ultimo) && !accionesDe(ultimo).length))

  function enviar(texto: string) {
    const limpio = texto.trim()
    if (!limpio || (ocupado && !atiendeEquipo)) return
    setBorrador("")
    if (atiendeEquipo) {
      setMessages([...messages, { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: limpio }] }])
      return
    }
    void sendMessage({ text: limpio })
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b px-4 pb-3">
        <Marca className="size-8 rounded-full text-sm" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[15px] font-semibold">{NEGOCIO.nombre}</p>
          <p className="truncate text-xs text-ink-2">{atiendeEquipo ? "Te atiende el equipo" : "En línea"}</p>
        </div>
        <Button onClick={onLlamar} aria-label="Llamar" className="rounded-full border-0">
          <Phone weight="fill" className="size-5" />
        </Button>
      </header>

      <div ref={lista} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-3 px-3 py-4">
          {messages.length === 0 ? (
            <div className="flex flex-col gap-2 px-2 pt-6">
              <p className="pb-2 text-center text-sm text-ink-2">Escribí o elegí una pregunta.</p>
              {SUGERENCIAS.map((s) => (
                <Button key={s} onClick={() => enviar(s)} className="h-auto justify-start rounded-xl py-2.5 text-[14px]">
                  {s}
                </Button>
              ))}
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <Burbuja key={m.id} mensaje={m} />
              ))}
              {escribiendo && <p className="latido px-1 text-xs text-ink-2">Escribiendo…</p>}
              {error && (
                <p className="flex items-center gap-2 px-1 text-xs text-red">
                  No se pudo conectar con el agente.
                  <Button onClick={() => void regenerate()} className="h-auto border-0 p-0 text-xs underline">
                    Reintentar
                  </Button>
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <form
        className="flex items-center gap-2 px-3 pt-2 pb-7"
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
          className="h-10 flex-1 rounded-full px-4 text-[15px]"
        />
        <Button
          type="submit"
          aria-label="Enviar mensaje"
          disabled={!borrador.trim()}
          data-variant="solid"
          className="size-10 rounded-full"
        >
          <ArrowUp weight="bold" className="size-4" />
        </Button>
      </form>
    </div>
  )
}

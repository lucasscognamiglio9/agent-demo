"use client"

import { useChat } from "@ai-sdk/react"
import {
  ArrowClockwise,
  ArrowUp,
  CalendarBlank,
  ChatCircleDots,
  FileText,
  Headset,
  Phone,
  ShoppingBag,
} from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { cn } from "@/lib/cn"
import { useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import { CHAT_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { BotonDeVidrio, Tarjeta } from "@/components/vidrio"
import { Marca } from "@/components/marca"
import type { Ejemplo } from "@/negocio/config"
import {
  accionesDe,
  autorDe,
  textoDe,
  type MensajeUI,
} from "@/negocio/mensajes"
import { ejemplos, NEGOCIO } from "@/negocio/negocio"
import { useDelNegocio } from "@/negocio/store"

const ICONOS: Record<Ejemplo["icono"], { Icono: typeof Phone; color: string }> =
  {
    agenda: { Icono: CalendarBlank, color: "text-blue" },
    pedido: { Icono: ShoppingBag, color: "text-amber" },
    presupuesto: { Icono: FileText, color: "text-green" },
    consulta: { Icono: ChatCircleDots, color: "text-ink-2" },
    persona: { Icono: Headset, color: "text-red" },
  }

const POR_VEZ = 4

/** Ideas de qué escribir, como en Grok: una fila que se desliza y un botón que trae otras. */
function Sugerencias({ onElegir }: { onElegir: (texto: string) => void }) {
  const lista = ejemplos(NEGOCIO)
  const [tanda, setTanda] = useState(0)
  const tandas = Math.max(1, Math.ceil(lista.length / POR_VEZ))
  const visibles = lista.slice(
    (tanda % tandas) * POR_VEZ,
    (tanda % tandas) * POR_VEZ + POR_VEZ
  )
  return (
    <div className="-mx-3 flex [scrollbar-width:none] items-center gap-2 overflow-x-auto px-3">
      {tandas > 1 && (
        <Button
          data-variant="sugerencia-otra"
          aria-label="Otras ideas"
          onClick={() => setTanda((t) => t + 1)}
        >
          <ArrowClockwise
            key={tanda}
            weight="bold"
            className="size-4 motion-safe:animate-[girar_400ms_cubic-bezier(.2,.8,.2,1)]"
          />
        </Button>
      )}
      {visibles.map(({ icono, titulo, pregunta }, i) => {
        const { Icono, color } = ICONOS[icono]
        return (
          <Button
            key={`${tanda}-${titulo}`}
            data-variant="sugerencia"
            onClick={() => onElegir(pregunta)}
            className="motion-safe:animate-[subir_300ms_cubic-bezier(.2,.8,.2,1)_both]"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <Icono
              weight="bold"
              aria-hidden="true"
              className={cn("size-4", color)}
            />
            {titulo}
          </Button>
        )
      })}
    </div>
  )
}

function Escribiendo() {
  return (
    <li
      aria-label="Escribiendo"
      className="flex w-fit gap-1 rounded-burbuja rounded-bl-md bg-subtle px-4 py-3"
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
        <span className="px-3 text-micro text-ink-2">Equipo</span>
      )}
      {texto && (
        <p
          className={cn(
            "max-w-[80%] rounded-burbuja px-3.5 py-2 text-cuerpo leading-snug whitespace-pre-wrap",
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

function Bienvenida() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-2 px-8 pt-32 pb-40 text-center">
      <Marca className="size-16 rounded-full text-2xl" />
      <h2 className="mt-2 text-lg font-semibold">{NEGOCIO.nombre}</h2>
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
  const [escribiendoAca, setEscribiendoAca] = useState(false)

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
          <Bienvenida />
        ) : (
          <ol
            aria-live="polite"
            className="flex flex-col gap-2 px-3 pt-24 pb-24 lg:pt-28"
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

      {/* Sin barra: solo la llamada, en vidrio sobre la conversación. */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-end gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] lg:pt-12">
        {enLlamada ? (
          <BotonDeVidrio
            material="tinted"
            size="lg"
            onClick={onVolverALlamada}
            icon={<Phone weight="fill" aria-hidden="true" />}
            iconPosition="start"
            className="pointer-events-auto bg-green text-white"
          >
            En llamada
          </BotonDeVidrio>
        ) : (
          <BotonDeVidrio
            size="lg"
            onClick={onLlamar}
            aria-label="Llamar"
            className="pointer-events-auto w-12 !px-0"
          >
            <Phone weight="fill" />
          </BotonDeVidrio>
        )}
      </header>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-6">
        {messages.length === 0 && (
          <div className="pointer-events-auto">
            <Sugerencias onElegir={enviar} />
          </div>
        )}
        <form
          className="flex items-center"
          onSubmit={(e) => {
            e.preventDefault()
            enviar(borrador)
          }}
        >
          <Tarjeta className="pointer-events-auto flex h-12 min-w-0 flex-1 items-center rounded-full px-2">
            <Input
              value={borrador}
              onValueChange={setBorrador}
              onFocus={() => setEscribiendoAca(true)}
              onBlur={() => setEscribiendoAca(false)}
              placeholder="Mensaje"
              aria-label="Mensaje"
              autoComplete="off"
              enterKeyHint="send"
              data-variant="en-vidrio"
              className="flex-1"
            />
          </Tarjeta>
          {/* Aparece al escribir: antes no hay nada que mandar. */}
          <div
            className={cn(
              "flex justify-end transition-[width,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
              escribiendoAca || borrador
                ? "w-14 opacity-100"
                : "pointer-events-none w-0 overflow-hidden opacity-0"
            )}
          >
            {/* Se monta al escribir: el vidrio no se dibuja mientras no se ve. */}
            {(escribiendoAca || borrador) && (
              <BotonDeVidrio
                type="submit"
                material="tinted"
                size="lg"
                aria-label="Enviar mensaje"
                disabled={!borrador.trim()}
                // Tocar el botón no saca el foco del campo antes del click.
                onPointerDown={(e) => e.preventDefault()}
                className="pointer-events-auto w-12 bg-ink !px-0 text-bg"
              >
                <ArrowUp weight="bold" />
              </BotonDeVidrio>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

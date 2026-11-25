"use client"

import { useChat } from "@ai-sdk/react"
import { ArrowUp, CheckCircle, HandGrabbing, Robot } from "@phosphor-icons/react"
import { cn } from "cn"
import { useState } from "react"
import { StickToBottom } from "use-stick-to-bottom"

import { TarjetaAccion } from "@/components/accion"
import { CHAT_EN_VIVO, LLAMADA_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { Button } from "@/components/ui/button"
import { duracionCorta, horaCorta, iniciales } from "@/lib/formato"
import { primeraRespuesta } from "@/negocio/metricas"
import type { Accion, Conversacion, Mensaje } from "@/negocio/modelo"
import { negocio } from "@/negocio/store"
import { Estado } from "./bandeja"
import { CANALES } from "./canal"

type Item = { tipo: "mensaje"; m: Mensaje } | { tipo: "accion"; a: Accion }

const EN = (i: Item) => (i.tipo === "mensaje" ? i.m.at : i.a.at)

function Linea({ item }: { item: Item }) {
  if (item.tipo === "accion") {
    const { a } = item
    return (
      <div className="entra flex items-start gap-3 pl-9">
        <div className="min-w-0 flex-1">
          <p className="mb-1 font-mono text-[11px] text-ink-3">
            {a.herramienta}() · {horaCorta(a.at)}
          </p>
          <TarjetaAccion herramienta={a.herramienta} salida={a.salida} className="max-w-sm" />
        </div>
      </div>
    )
  }
  const { m } = item
  const deNegocio = m.autor !== "cliente"
  return (
    <div className="entra flex items-start gap-3">
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold",
          m.autor === "cliente" && "bg-subtle text-ink-2",
          m.autor === "agente" && "bg-ink text-bg",
          m.autor === "equipo" && "bg-blue text-white"
        )}
      >
        {m.autor === "agente" ? <Robot weight="bold" className="size-3.5" /> : m.autor === "equipo" ? "EQ" : "CL"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs">
          <span className="font-medium">
            {m.autor === "cliente" ? "Cliente" : m.autor === "agente" ? "Agente" : "Equipo"}
          </span>
          <span className="tabular ml-2 text-ink-3">{horaCorta(m.at)}</span>
        </p>
        <p className={cn("mt-0.5 text-sm leading-relaxed", deNegocio ? "text-ink" : "text-ink-2")}>{m.texto}</p>
      </div>
    </div>
  )
}

export function DetalleConversacion({
  conversacion: c,
  acciones,
}: {
  conversacion: Conversacion
  acciones: Accion[]
}) {
  const { chat } = useDemo()
  const { messages, setMessages } = useChat({ chat })
  const [borrador, setBorrador] = useState("")
  const esLlamada = c.id === LLAMADA_EN_VIVO || c.canal === "voz"
  const alMando = c.control === "equipo"
  const { nombre: canal, Icono } = CANALES[c.canal]

  const items: Item[] = [
    ...c.mensajes.map((m) => ({ tipo: "mensaje" as const, m })),
    ...acciones.map((a) => ({ tipo: "accion" as const, a })),
  ].sort((x, y) => EN(x) - EN(y))

  const exitosas = acciones.filter((a) => a.ok).length
  const respuesta = primeraRespuesta(c)

  function responder() {
    const texto = borrador.trim()
    if (!texto) return
    setBorrador("")
    if (c.id === CHAT_EN_VIVO) {
      // Llega al celular como mensaje del equipo y queda en el historial del agente.
      setMessages([
        ...messages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          metadata: { autor: "equipo" },
          parts: [{ type: "text", text: texto }],
        },
      ])
    } else {
      negocio.agregarMensaje(c.id, { id: crypto.randomUUID(), autor: "equipo", texto, at: Date.now() })
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-subtle text-xs font-semibold text-ink-2">
          {iniciales(c.cliente.nombre)}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="flex items-center gap-2 text-sm font-medium">
            <span className="truncate">{c.cliente.nombre}</span>
            <Estado c={c} />
          </p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-2">
            <Icono className="size-3.5" />
            {canal} · {c.cliente.contacto}
          </p>
        </div>
        <div className="hidden text-right text-xs text-ink-2 xl:block">
          <p className="tabular">Respuesta {duracionCorta(respuesta)}</p>
          <p className="tabular text-ink-3">
            {exitosas}/{acciones.length} acciones ok
          </p>
        </div>
        {!esLlamada &&
          (alMando ? (
            <Button size="sm" variant="outline" onClick={() => negocio.devolverControl(c.id)}>
              <Robot className="size-4" />
              Devolver al agente
            </Button>
          ) : (
            <Button size="sm" className="bg-ink text-bg hover:bg-ink/90" onClick={() => negocio.tomarControl(c.id)}>
              <HandGrabbing className="size-4" />
              Tomar control
            </Button>
          ))}
      </div>

      {c.atencion && !c.resuelta && !alMando && (
        <div className="flex items-center gap-3 border-b bg-amber/5 px-4 py-2 text-xs">
          <span className="font-medium text-amber">El agente la derivó:</span>
          <span className="min-w-0 flex-1 truncate text-ink-2">{c.atencion}</span>
          <button
            type="button"
            className="flex items-center gap-1 font-medium text-ink hover:underline"
            onClick={() => negocio.cambiar(c.id, { resuelta: true })}
          >
            <CheckCircle className="size-3.5" />
            Marcar resuelta
          </button>
        </div>
      )}

      <StickToBottom className="scroll-fino relative min-h-0 flex-1 overflow-y-auto" resize="smooth" initial="instant">
        <StickToBottom.Content className="flex flex-col gap-4 px-4 py-4">
          {items.map((i) => (
            <Linea key={i.tipo === "mensaje" ? i.m.id : i.a.id} item={i} />
          ))}
          {!items.length && (
            <p className="py-10 text-center text-sm text-ink-3">
              {esLlamada ? "La transcripción aparece acá mientras se habla." : "Sin mensajes todavía."}
            </p>
          )}
        </StickToBottom.Content>
      </StickToBottom>

      {alMando ? (
        <form
          className="border-t p-3"
          onSubmit={(e) => {
            e.preventDefault()
            responder()
          }}
        >
          <p className="mb-2 text-xs text-blue">
            Estás respondiendo vos. El agente está en pausa en esta conversación.
          </p>
          <div className="flex gap-2">
            <input
              value={borrador}
              onChange={(e) => setBorrador(e.target.value)}
              placeholder={`Responder a ${c.cliente.nombre}`}
              className="h-9 min-w-0 flex-1 rounded-md border bg-surface px-3 text-sm outline-none placeholder:text-ink-3 focus:border-ink-3"
            />
            <Button type="submit" size="icon" className="rounded-md bg-ink text-bg hover:bg-ink/90" disabled={!borrador.trim()}>
              <ArrowUp weight="bold" className="size-4" />
            </Button>
          </div>
        </form>
      ) : (
        !esLlamada && (
          <div className="border-t px-4 py-2.5 text-xs text-ink-3">
            El agente responde esta conversación. Tomá el control para escribir vos.
          </div>
        )
      )}
    </div>
  )
}

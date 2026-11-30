"use client"

import { useChat } from "@ai-sdk/react"
import { ArrowUp, Robot, WarningCircle } from "@phosphor-icons/react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { Input } from "@ui-sdk/react/input"
import { cn } from "cn"
import { useState } from "react"

import { ICONOS, TONOS } from "@/components/accion"
import {
  CHAT_EN_VIVO,
  LLAMADA_EN_VIVO,
  useDemo,
} from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { GlassButton, GlassCard } from "@/components/liquid-glass"
import { horaCorta } from "@/lib/formato"
import type { Accion, Conversacion, Mensaje } from "@/negocio/modelo"
import { resumir } from "@/negocio/resumen"
import { negocio } from "@/negocio/store"
import { CANALES } from "./canal"
import { AvatarCliente, EstadoConversacion } from "./cliente"

type Item = { tipo: "mensaje"; m: Mensaje } | { tipo: "accion"; a: Accion }

const PAUSA = 5 * 60_000

const instante = (i: Item) => (i.tipo === "mensaje" ? i.m.at : i.a.at)

function ChipAccion({ a }: { a: Accion }) {
  const r = resumir(a.herramienta, a.salida)
  const Icono = r.tono === "error" ? WarningCircle : ICONOS[a.herramienta]
  return (
    <li className="flex justify-center motion-safe:animate-[subir_250ms_cubic-bezier(.2,.8,.2,1)]">
      <Collapsible className="w-full max-w-sm rounded-xl border bg-bg text-[13px]">
        <CollapsibleTrigger className="h-auto w-full justify-start gap-2 border-0 px-3 py-2 font-normal">
          <Icono
            weight="fill"
            aria-hidden="true"
            className={cn("size-4 shrink-0", TONOS[r.tono])}
          />
          <span className="font-medium">{r.titulo}</span>
          {r.codigo && (
            <span className="font-mono text-xs text-ink-2">{r.codigo}</span>
          )}
          <span className="ml-auto font-mono text-[11px] text-ink-2">
            {a.herramienta}
          </span>
        </CollapsibleTrigger>
        <CollapsiblePanel className="border-t px-3 py-2 text-ink-2">
          {r.detalle.map((linea) => (
            <p key={linea}>{linea}</p>
          ))}
          {!!r.opciones?.length && (
            <p className="mt-1 font-mono text-xs tabular-nums">
              {r.opciones.join(" · ")}
            </p>
          )}
          <p className="mt-1 text-xs">{horaCorta(a.at)}</p>
        </CollapsiblePanel>
      </Collapsible>
    </li>
  )
}

function Burbuja({ m, conHora }: { m: Mensaje; conHora: boolean }) {
  const entrante = m.autor === "cliente"
  return (
    <li
      className={cn(
        "flex flex-col gap-1 motion-safe:animate-[subir_250ms_cubic-bezier(.2,.8,.2,1)]",
        entrante ? "items-start" : "items-end"
      )}
    >
      {conHora && (
        <span className="self-center py-2 text-[11px] text-ink-2 tabular-nums">
          {horaCorta(m.at)}
        </span>
      )}
      <p
        className={cn(
          "max-w-[75%] rounded-[18px] px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap",
          entrante
            ? "rounded-bl-md bg-subtle"
            : m.autor === "equipo"
              ? "rounded-br-md bg-blue text-white"
              : "rounded-br-md bg-ink text-bg"
        )}
      >
        {m.texto}
      </p>
      {m.autor === "equipo" && (
        <span className="px-1 text-[11px] text-ink-2">Equipo</span>
      )}
    </li>
  )
}

export function Hilo({
  conversacion: c,
  acciones,
  encabezado = true,
}: {
  conversacion: Conversacion
  acciones: Accion[]
  encabezado?: boolean
}) {
  const { chat } = useDemo()
  const { messages, setMessages } = useChat({ chat })
  const [borrador, setBorrador] = useState("")
  const esLlamada = c.id === LLAMADA_EN_VIVO || c.canal === "voz"
  const alMando = c.control === "equipo"
  const derivada = !!c.atencion && !c.resuelta && !alMando

  const items: Item[] = [
    ...c.mensajes.map((m) => ({ tipo: "mensaje" as const, m })),
    ...acciones.map((a) => ({ tipo: "accion" as const, a })),
  ].sort((x, y) => instante(x) - instante(y))

  function responder() {
    const texto = borrador.trim()
    if (!texto) return
    setBorrador("")
    if (!alMando) negocio.tomarControl(c.id)
    if (c.id === CHAT_EN_VIVO) {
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
      negocio.agregarMensaje(c.id, {
        id: crypto.randomUUID(),
        autor: "equipo",
        texto,
        at: Date.now(),
      })
    }
  }

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
      {encabezado && (
        <header className="flex items-center gap-3 border-b px-5 py-3">
          <AvatarCliente c={c} className="size-9" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="flex items-center gap-2">
              <span className="truncate font-medium">{c.cliente.nombre}</span>
              <EstadoConversacion c={c} />
            </p>
            <p className="mt-0.5 truncate text-xs text-ink-2">
              {CANALES[c.canal].nombre} · {c.cliente.contacto}
            </p>
          </div>
        </header>
      )}

      {derivada && (
        <div className="flex items-center gap-2 border-b bg-amber/8 px-5 py-2 text-[13px]">
          <WarningCircle
            weight="fill"
            aria-hidden="true"
            className="size-4 shrink-0 text-amber"
          />
          <span className="min-w-0 flex-1 truncate">{c.atencion}</span>
          <GlassButton
            size="sm"
            material="tinted"
            onClick={() => negocio.cambiar(c.id, { resuelta: true })}
            className="bg-ink text-bg"
          >
            Marcar resuelta
          </GlassButton>
        </div>
      )}

      <Desplazable nombre={`Mensajes con ${c.cliente.nombre}`} alFinal>
        <ol
          className={cn(
            "flex flex-col gap-2 px-5 pt-4",
            esLlamada ? "pb-4" : "pb-24"
          )}
        >
          {items.map((item, i) => {
            const previo = items[i - 1]
            if (item.tipo === "accion")
              return <ChipAccion key={item.a.id} a={item.a} />
            return (
              <Burbuja
                key={item.m.id}
                m={item.m}
                conHora={!previo || instante(item) - instante(previo) > PAUSA}
              />
            )
          })}
        </ol>
        {!items.length && (
          <p className="py-16 text-center text-ink-2">
            {esLlamada
              ? "La transcripción aparece mientras se habla."
              : "Sin mensajes todavía."}
          </p>
        )}
      </Desplazable>

      {esLlamada ? (
        <p className="border-t px-5 py-3 text-center text-xs text-ink-2">
          {c.enVivo
            ? "Llamada en curso: el agente atiende por voz."
            : "Llamada terminada."}
        </p>
      ) : (
        // Floats over the thread, so the messages bend through the glass as they scroll under it.
        <form
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            responder()
          }}
        >
          <GlassCard className="pointer-events-auto flex h-12 min-w-0 flex-1 items-center rounded-full px-2">
            <Input
              value={borrador}
              onValueChange={setBorrador}
              placeholder={
                alMando
                  ? `Responder a ${c.cliente.nombre}`
                  : "Escribí para tomar el control"
              }
              aria-label={`Responder a ${c.cliente.nombre}`}
              data-variant="en-vidrio"
              className="flex-1 text-sm"
            />
          </GlassCard>
          {alMando && (
            <GlassButton
              size="lg"
              onClick={() => negocio.devolverControl(c.id)}
              icon={<Robot aria-hidden="true" />}
              iconPosition="start"
              className="pointer-events-auto"
            >
              Devolver al agente
            </GlassButton>
          )}
          <GlassButton
            type="submit"
            material="tinted"
            size="lg"
            aria-label="Enviar respuesta"
            disabled={!borrador.trim()}
            className="pointer-events-auto w-12 bg-ink !px-0 text-bg"
          >
            <ArrowUp weight="bold" />
          </GlassButton>
        </form>
      )}
    </div>
  )
}

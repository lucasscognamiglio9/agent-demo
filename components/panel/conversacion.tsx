"use client"

import { useChat } from "@ai-sdk/react"
import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import { useState } from "react"

import { TarjetaAccion } from "@/components/accion"
import {
  CHAT_EN_VIVO,
  LLAMADA_EN_VIVO,
  useDemo,
} from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { duracionCorta, horaCorta, iniciales } from "@/lib/formato"
import { primeraRespuesta } from "@/negocio/metricas"
import type { Accion, Autor, Conversacion, Mensaje } from "@/negocio/modelo"
import { negocio } from "@/negocio/store"
import { Estado } from "./bandeja"
import { CANALES } from "./canal"

type Item = { tipo: "mensaje"; m: Mensaje } | { tipo: "accion"; a: Accion }

const AUTORES: Record<Autor, string> = {
  cliente: "Cliente",
  agente: "Agente",
  equipo: "Equipo",
}

function Linea({ item }: { item: Item }) {
  if (item.tipo === "accion")
    return (
      <li className="pl-20">
        <p className="mb-1 font-mono text-xs text-ink-2">
          {item.a.herramienta}()
        </p>
        <TarjetaAccion
          herramienta={item.a.herramienta}
          salida={item.a.salida}
          className="max-w-sm"
        />
      </li>
    )
  const { m } = item
  return (
    <li className="grid grid-cols-[64px_1fr] gap-4">
      <p className="text-xs">
        <span className={m.autor === "cliente" ? "text-ink-2" : "font-medium"}>
          {AUTORES[m.autor]}
        </span>
        <span className="block text-ink-2 tabular-nums">{horaCorta(m.at)}</span>
      </p>
      <p
        className={
          m.autor === "cliente"
            ? "text-sm leading-relaxed text-ink-2"
            : "text-sm leading-relaxed"
        }
      >
        {m.texto}
      </p>
    </li>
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
  ].sort(
    (x, y) =>
      (x.tipo === "mensaje" ? x.m.at : x.a.at) -
      (y.tipo === "mensaje" ? y.m.at : y.a.at)
  )

  function responder() {
    const texto = borrador.trim()
    if (!texto) return
    setBorrador("")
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
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center gap-3 border-b px-5 py-3">
        <Avatar
          role="img"
          aria-label={c.cliente.nombre}
          className="size-8 bg-subtle text-xs"
        >
          <AvatarFallback>{iniciales(c.cliente.nombre)}</AvatarFallback>
        </Avatar>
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
        <p className="text-right text-xs text-ink-2 tabular-nums">
          {duracionCorta(primeraRespuesta(c))} primera respuesta
          <br />
          {acciones.filter((a) => a.ok).length}/{acciones.length} acciones sin
          error
        </p>
        {!esLlamada &&
          (alMando ? (
            <Button onClick={() => negocio.devolverControl(c.id)}>
              Devolver al agente
            </Button>
          ) : (
            <Button
              data-variant="solid"
              onClick={() => negocio.tomarControl(c.id)}
            >
              Tomar control
            </Button>
          ))}
      </div>

      {c.atencion && !c.resuelta && !alMando && (
        <div className="flex items-center gap-3 border-b px-5 py-2 text-xs">
          <span className="text-amber">Derivada</span>
          <span className="min-w-0 flex-1 truncate text-ink-2">
            {c.atencion}
          </span>
          <Button onClick={() => negocio.cambiar(c.id, { resuelta: true })}>
            Marcar resuelta
          </Button>
        </div>
      )}

      <Desplazable nombre={`Conversación con ${c.cliente.nombre}`} alFinal>
        <ol className="flex flex-col gap-5 p-5">
          {items.map((i) => (
            <Linea key={i.tipo === "mensaje" ? i.m.id : i.a.id} item={i} />
          ))}
        </ol>
        {!items.length && (
          <p className="py-10 text-center text-ink-2">
            {esLlamada
              ? "La transcripción aparece mientras se habla."
              : "Sin mensajes."}
          </p>
        )}
      </Desplazable>

      {alMando ? (
        <form
          className="flex gap-2 border-t p-3"
          onSubmit={(e) => {
            e.preventDefault()
            responder()
          }}
        >
          <Input
            value={borrador}
            onValueChange={setBorrador}
            placeholder={`Responder a ${c.cliente.nombre}`}
            aria-label="Respuesta del equipo"
            className="flex-1"
          />
          <Button
            type="submit"
            data-variant="solid"
            disabled={!borrador.trim()}
          >
            Enviar respuesta
          </Button>
        </form>
      ) : (
        !esLlamada && (
          <p className="border-t px-5 py-3 text-xs text-ink-2">
            Responde el agente. Tomá el control para escribir vos.
          </p>
        )
      )}
    </div>
  )
}

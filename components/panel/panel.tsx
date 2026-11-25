"use client"

import { Moon, Sun } from "@phosphor-icons/react"
import { cn } from "cn"
import { useTheme } from "next-themes"
import { useState } from "react"

import { CHAT_EN_VIVO, LLAMADA_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { AvatarAgente } from "@/components/telefono/avatar"
import { NEGOCIO } from "@/negocio/config"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { Actividad } from "./actividad"
import { Agenda } from "./agenda"
import { Bandeja } from "./bandeja"
import { Capacidades } from "./capacidades"
import { DetalleConversacion } from "./conversacion"
import { Kpis } from "./kpis"

const PESTANAS = ["Conversaciones", "Actividad", "Agenda", "Capacidades"] as const
type Pestana = (typeof PESTANAS)[number]

function Tema() {
  const { resolvedTheme, setTheme } = useTheme()
  const oscuro = resolvedTheme === "dark"
  return (
    <button
      type="button"
      onClick={() => setTheme(oscuro ? "light" : "dark")}
      aria-label={oscuro ? "Tema claro" : "Tema oscuro"}
      className="grid size-8 place-items-center rounded-md text-ink-2 hover:bg-subtle hover:text-ink"
    >
      {oscuro ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  )
}

/** La conversación que conviene mirar si nadie eligió una. */
function porDefecto(estado: EstadoNegocio) {
  const conMensajes = estado.conversaciones.filter((c) => c.mensajes.length)
  return (
    conMensajes.find((c) => c.id === LLAMADA_EN_VIVO && c.enVivo) ??
    conMensajes.find((c) => c.id === CHAT_EN_VIVO) ??
    conMensajes.find((c) => c.atencion && !c.resuelta) ??
    conMensajes.at(-1)
  )
}

export function Panel({ estado }: { estado: EstadoNegocio }) {
  const { seleccion, seleccionar } = useDemo()
  const [pestana, setPestana] = useState<Pestana>("Conversaciones")
  const m = metricas(estado)
  const conversacion =
    estado.conversaciones.find((c) => c.id === seleccion && c.mensajes.length) ?? porDefecto(estado)

  function abrir(id: string) {
    seleccionar(id)
    setPestana("Conversaciones")
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-bg shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-surface px-4">
        <AvatarAgente className="size-6" />
        <span className="text-sm font-medium">{NEGOCIO.nombre}</span>
        <span className="text-line-strong">/</span>
        <span className="text-sm text-ink-2">{NEGOCIO.agente} de IA</span>
        <span className="ml-2 flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs">
          <span className="size-1.5 rounded-full bg-green" />
          Activo 24/7
        </span>
        <div className="ml-auto flex items-center gap-2">
          {m.enVivo > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-green/10 px-2 py-0.5 text-xs font-medium text-green">
              <span className="latido size-1.5 rounded-full bg-green" />
              {m.enVivo} en vivo
            </span>
          )}
          <span className="rounded-md border px-1.5 py-0.5 font-mono text-[11px] text-ink-2">Demo</span>
          <Tema />
        </div>
      </header>

      <div className="shrink-0 px-4 pt-4">
        <Kpis estado={estado} />
      </div>

      <nav className="flex shrink-0 gap-1 border-b px-4 pt-3">
        {PESTANAS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPestana(p)}
            className={cn(
              "relative px-2.5 pb-2.5 text-sm transition-colors",
              pestana === p
                ? "text-ink after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:rounded-full after:bg-ink"
                : "text-ink-2 hover:text-ink"
            )}
          >
            {p}
            {p === "Conversaciones" && m.requierenAtencion > 0 && (
              <span className="tabular ml-1.5 rounded-full bg-amber/15 px-1.5 text-[11px] font-medium text-amber">
                {m.requierenAtencion}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="flex min-h-0 flex-1">
        {pestana === "Conversaciones" && (
          <div className="grid min-h-0 flex-1 grid-cols-[280px_1fr]">
            <div className="flex min-h-0 flex-col border-r bg-surface">
              <Bandeja estado={estado} seleccion={conversacion?.id} onSeleccionar={seleccionar} />
            </div>
            <div className="flex min-h-0 flex-col bg-surface">
              {conversacion ? (
                <DetalleConversacion
                  key={conversacion.id}
                  conversacion={conversacion}
                  acciones={estado.acciones.filter((a) => a.conversacion === conversacion.id)}
                />
              ) : (
                <p className="m-auto text-sm text-ink-3">Elegí una conversación.</p>
              )}
            </div>
          </div>
        )}
        {pestana === "Actividad" && <Actividad estado={estado} onAbrir={abrir} />}
        {pestana === "Agenda" && <Agenda estado={estado} onAbrir={abrir} />}
        {pestana === "Capacidades" && <Capacidades estado={estado} />}
      </div>
    </div>
  )
}

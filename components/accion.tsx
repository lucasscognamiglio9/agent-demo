"use client"

import {
  BookOpenText,
  CalendarCheck,
  CalendarDots,
  CircleNotch,
  Headset,
  Receipt,
  WarningCircle,
  ArrowsClockwise,
  type Icon,
} from "@phosphor-icons/react"
import { cn } from "cn"

import type { NombreHerramienta } from "@/negocio/herramientas"
import { resumir } from "@/negocio/resumen"

export const ICONOS: Record<NombreHerramienta, Icon> = {
  check_availability: CalendarDots,
  book_appointment: CalendarCheck,
  manage_booking: ArrowsClockwise,
  search_knowledge: BookOpenText,
  create_request: Receipt,
  handoff_to_human: Headset,
}

const TONOS = {
  exito: "text-green",
  info: "text-blue",
  alerta: "text-amber",
  error: "text-red",
} as const

/** La tarjeta de una acción del agente, con lo que la herramienta devolvió de verdad. */
export function TarjetaAccion({
  herramienta,
  salida,
  corriendo,
  compacta,
  className,
}: {
  herramienta: NombreHerramienta
  salida?: unknown
  corriendo?: boolean
  compacta?: boolean
  className?: string
}) {
  const Icono = ICONOS[herramienta]
  if (corriendo)
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border bg-surface px-3 py-2 text-xs text-ink-2",
          className
        )}
      >
        <CircleNotch className="size-3.5 animate-spin" />
        <span className="font-mono">{herramienta}()</span>
      </div>
    )

  const r = resumir(herramienta, salida)
  const IconoTono = r.tono === "error" ? WarningCircle : Icono
  return (
    <div
      className={cn(
        "entra rounded-lg border bg-surface text-xs shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        compacta ? "px-3 py-2" : "px-3 py-2.5",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <IconoTono weight="bold" className={cn("size-3.5 shrink-0", TONOS[r.tono])} />
        <span className="font-medium text-ink">{r.titulo}</span>
        {r.codigo && (
          <span className="ml-auto rounded border bg-subtle px-1.5 py-px font-mono text-[11px] text-ink">
            {r.codigo}
          </span>
        )}
      </div>
      {!compacta && r.detalle.length > 0 && (
        <div className="mt-1 space-y-0.5 pl-5.5 text-ink-2">
          {r.detalle.map((linea) => (
            <p key={linea}>{linea}</p>
          ))}
        </div>
      )}
      {!compacta && r.opciones && r.opciones.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1 pl-5.5">
          {r.opciones.map((o) => (
            <span
              key={o}
              className="tabular rounded-full border px-2 py-0.5 font-mono text-[11px] text-ink"
            >
              {o}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

import {
  ArrowsClockwise,
  BookOpenText,
  CalendarCheck,
  CalendarDots,
  CircleNotch,
  Headset,
  Receipt,
  WarningCircle,
} from "@phosphor-icons/react/ssr"
import type { Icon } from "@phosphor-icons/react"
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
  info: "text-ink-2",
  alerta: "text-amber",
  error: "text-red",
} as const

export function TarjetaAccion({
  herramienta,
  salida,
  corriendo,
  className,
}: {
  herramienta: NombreHerramienta
  salida?: unknown
  corriendo?: boolean
  className?: string
}) {
  if (corriendo)
    return (
      <div
        className={cn(
          "flex items-center gap-2 border px-3 py-2 font-mono text-xs text-ink-2",
          className
        )}
      >
        <CircleNotch className="size-3.5 animate-spin" />
        {herramienta}()
      </div>
    )

  const r = resumir(herramienta, salida)
  const Icono = r.tono === "error" ? WarningCircle : ICONOS[herramienta]
  return (
    <div className={cn("border text-xs", className)}>
      <div className="flex items-center gap-2 px-3 py-2">
        <Icono className={cn("size-3.5 shrink-0", TONOS[r.tono])} />
        <span className="font-medium">{r.titulo}</span>
        {r.codigo && <span className="ml-auto font-mono">{r.codigo}</span>}
      </div>
      {(r.detalle.length > 0 || r.opciones?.length) && (
        <div className="space-y-1 border-t px-3 py-2 text-ink-2">
          {r.detalle.map((linea) => (
            <p key={linea}>{linea}</p>
          ))}
          {r.opciones && r.opciones.length > 0 && (
            <p className="font-mono text-ink tabular-nums">
              {r.opciones.join("  ")}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

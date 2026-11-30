import {
  ArrowsClockwise,
  BookOpenText,
  CalendarCheck,
  CalendarDots,
  CircleNotch,
  Headset,
  MagnifyingGlass,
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
  search_catalog: MagnifyingGlass,
  search_knowledge: BookOpenText,
  create_request: Receipt,
  handoff_to_human: Headset,
}

export const TONOS = {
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
          "flex items-center gap-2 bg-subtle px-3.5 py-2.5 text-[13px] text-ink-2",
          className
        )}
      >
        <CircleNotch className="size-4 motion-safe:animate-spin" />
        Trabajando en eso…
      </div>
    )

  const r = resumir(herramienta, salida)
  const Icono = r.tono === "error" ? WarningCircle : ICONOS[herramienta]
  return (
    <div className={cn("bg-subtle px-3.5 py-3 text-[13px]", className)}>
      <div className="flex items-center gap-2">
        <Icono weight="fill" className={cn("size-4 shrink-0", TONOS[r.tono])} />
        <span className="font-medium">{r.titulo}</span>
        {r.codigo && (
          <span className="ml-auto font-mono text-xs text-ink-2">
            {r.codigo}
          </span>
        )}
      </div>
      {(r.detalle.length > 0 || !!r.opciones?.length) && (
        <div className="mt-1 space-y-0.5 pl-6 text-ink-2">
          {r.detalle.map((linea) => (
            <p key={linea}>{linea}</p>
          ))}
          {!!r.opciones?.length && (
            <p className="flex flex-wrap gap-1 pt-1">
              {r.opciones.map((o) => (
                <span
                  key={o}
                  className="rounded-full bg-bg px-2 py-0.5 font-mono text-xs text-ink tabular-nums"
                >
                  {o}
                </span>
              ))}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

"use client"

import { cn } from "cn"

import { ICONOS } from "@/components/accion"
import { haceCuanto, horaCorta } from "@/lib/formato"
import { ETIQUETAS } from "@/negocio/herramientas"
import { porCanal, porHora } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { resumir } from "@/negocio/resumen"
import { CANALES } from "./canal"

function PorHora({ estado }: { estado: EstadoNegocio }) {
  const horas = porHora(estado, 12)
  const maximo = Math.max(1, ...horas.map((h) => h.cantidad))
  return (
    <div className="rounded-lg border bg-surface p-4">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-medium">Conversaciones por hora</p>
        <p className="text-xs text-ink-3">Últimas 12 horas</p>
      </div>
      <div className="mt-4 flex h-28 items-end gap-1.5">
        {horas.map((h, i) => (
          <div key={h.desde} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className={cn(
                "rounded-[3px] transition-[height] duration-500",
                i === horas.length - 1 ? "bg-blue" : "bg-ink/80 group-hover:bg-ink"
              )}
              style={{ height: `${Math.max(3, (h.cantidad / maximo) * 100)}%` }}
            />
            <span className="tabular pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] text-ink-2 opacity-0 group-hover:opacity-100">
              {h.cantidad}
            </span>
          </div>
        ))}
      </div>
      <div className="tabular mt-1.5 flex justify-between text-[10px] text-ink-3">
        <span>{horaCorta(horas[0]!.desde)}</span>
        <span>{horaCorta(horas[6]!.desde)}</span>
        <span>Ahora</span>
      </div>
    </div>
  )
}

function PorCanal({ estado }: { estado: EstadoNegocio }) {
  const canales = porCanal(estado)
  const total = canales.reduce((s, c) => s + c.cantidad, 0) || 1
  return (
    <div className="rounded-lg border bg-surface p-4">
      <p className="text-sm font-medium">Por canal</p>
      <ul className="mt-3 space-y-2.5">
        {canales.map(({ canal, cantidad }) => {
          const { nombre, Icono } = CANALES[canal as keyof typeof CANALES]
          return (
            <li key={canal} className="text-xs">
              <div className="flex items-center gap-1.5">
                <Icono className="size-3.5 text-ink-2" />
                <span>{nombre}</span>
                <span className="tabular ml-auto text-ink-2">{cantidad}</span>
              </div>
              <div className="mt-1 h-1 rounded-full bg-subtle">
                <div className="h-1 rounded-full bg-ink/70" style={{ width: `${(cantidad / total) * 100}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Actividad({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (conversacion: string) => void
}) {
  const acciones = [...estado.acciones].reverse().slice(0, 60)
  const nombreDe = (id: string) =>
    estado.conversaciones.find((c) => c.id === id)?.cliente.nombre ?? "—"
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_300px] gap-4 p-4">
      <div className="flex min-h-0 flex-col rounded-lg border bg-surface">
        <div className="flex items-baseline justify-between border-b px-4 py-3">
          <p className="text-sm font-medium">Lo que hizo el agente</p>
          <p className="tabular text-xs text-ink-3">
            {estado.acciones.filter((a) => a.ok).length} de {estado.acciones.length} sin error
          </p>
        </div>
        <ul className="scroll-fino min-h-0 flex-1 divide-y overflow-y-auto">
          {acciones.map((a) => {
            const Icono = ICONOS[a.herramienta]
            const r = resumir(a.herramienta, a.salida)
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => onAbrir(a.conversacion)}
                  className="entra flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-subtle/60"
                >
                  <Icono className={cn("size-4 shrink-0", a.ok ? "text-ink-2" : "text-red")} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px]">
                      <span className="font-medium">{ETIQUETAS[a.herramienta]}</span>
                      <span className="text-ink-2"> · {r.detalle.filter(Boolean)[0] ?? r.titulo}</span>
                    </p>
                    <p className="truncate font-mono text-[11px] text-ink-3">
                      {a.herramienta}() · {nombreDe(a.conversacion)}
                    </p>
                  </div>
                  {r.codigo && <span className="rounded border px-1.5 py-px font-mono text-[11px]">{r.codigo}</span>}
                  <span className="tabular w-16 shrink-0 text-right text-[11px] text-ink-3">
                    {haceCuanto(a.at, estado.ahora)}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="scroll-fino flex min-h-0 flex-col gap-4 overflow-y-auto">
        <PorHora estado={estado} />
        <PorCanal estado={estado} />
      </div>
    </div>
  )
}

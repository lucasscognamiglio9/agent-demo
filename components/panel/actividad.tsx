"use client"

import { Button } from "@ui-sdk/react/button"
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@ui-sdk/react/meter"

import { ICONOS } from "@/components/accion"
import { haceCuanto } from "@/lib/formato"
import { ETIQUETAS } from "@/negocio/herramientas"
import { porCanal } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { resumir } from "@/negocio/resumen"
import { CANALES } from "./canal"

function PorCanal({ estado }: { estado: EstadoNegocio }) {
  const canales = porCanal(estado)
  const total = canales.reduce((s, c) => s + c.cantidad, 0)
  return (
    <section className="space-y-3 p-5">
      <h3 className="text-sm font-medium">Por canal</h3>
      {canales.map(({ canal, cantidad }) => (
        <Meter key={canal} value={cantidad} max={total} format={{ style: "decimal" }} className="w-full min-w-0 text-xs">
          <span className="flex justify-between">
            <MeterLabel>{CANALES[canal as keyof typeof CANALES].nombre}</MeterLabel>
            <MeterValue />
          </span>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </section>
  )
}

export function Actividad({ estado, onAbrir }: { estado: EstadoNegocio; onAbrir: (conversacion: string) => void }) {
  const acciones = [...estado.acciones].reverse().slice(0, 60)
  const nombreDe = (id: string) => estado.conversaciones.find((c) => c.id === id)?.cliente.nombre ?? "—"
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_300px]">
      <section className="flex min-h-0 flex-col border-r">
        <div className="flex items-baseline justify-between border-b px-5 py-3">
          <h3 className="text-sm font-medium">Acciones del agente</h3>
          <p className="tabular text-xs text-ink-2">
            {estado.acciones.filter((a) => a.ok).length} de {estado.acciones.length} sin error
          </p>
        </div>
        <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
          {acciones.map((a) => {
            const Icono = ICONOS[a.herramienta]
            const r = resumir(a.herramienta, a.salida)
            return (
              <li key={a.id}>
                <Button
                  onClick={() => onAbrir(a.conversacion)}
                  className="h-auto w-full justify-start gap-3 border-0 px-5 py-2.5 text-left font-normal"
                >
                  <Icono className={a.ok ? "size-4 shrink-0 text-ink-2" : "size-4 shrink-0 text-red"} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">
                      <span className="font-medium">{ETIQUETAS[a.herramienta]}</span>
                      <span className="text-ink-2"> · {r.detalle.find(Boolean) ?? r.titulo}</span>
                    </span>
                    <span className="block truncate font-mono text-[11px] text-ink-2">
                      {a.herramienta}() · {nombreDe(a.conversacion)}
                    </span>
                  </span>
                  {r.codigo && <span className="font-mono text-xs">{r.codigo}</span>}
                  <span className="tabular w-20 shrink-0 text-right text-xs text-ink-2">{haceCuanto(a.at, estado.ahora)}</span>
                </Button>
              </li>
            )
          })}
        </ul>
      </section>
      <div className="min-h-0 overflow-y-auto">
        <PorCanal estado={estado} />
      </div>
    </div>
  )
}

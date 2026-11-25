"use client"

import { cn } from "cn"

import { haceCuanto } from "@/lib/formato"
import { fechaCorta, fechaEn } from "@/lib/tiempo"
import { servicioPorId } from "@/negocio/agenda"
import { NEGOCIO, precio } from "@/negocio/config"
import type { EstadoNegocio } from "@/negocio/modelo"
import { CANALES } from "./canal"

export function Agenda({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (conversacion: string) => void
}) {
  const hoy = fechaEn(estado.ahora, NEGOCIO.zona)
  const proximas = estado.reservas
    .filter((r) => r.fecha >= hoy)
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
  const dias = [...new Set(proximas.map((r) => r.fecha))]
  const canalDe = (id?: string) => estado.conversaciones.find((c) => c.id === id)?.canal

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_320px] gap-4 p-4">
      <div className="flex min-h-0 flex-col rounded-lg border bg-surface">
        <div className="flex items-baseline justify-between border-b px-4 py-3">
          <p className="text-sm font-medium">Próximas reservas</p>
          <p className="text-xs text-ink-3">Hechas por el agente en todos los canales</p>
        </div>
        <div className="scroll-fino min-h-0 flex-1 overflow-y-auto">
          {dias.map((dia) => (
            <section key={dia}>
              <p className="sticky top-0 z-10 border-b bg-subtle/90 px-4 py-1.5 text-xs font-medium text-ink-2 backdrop-blur">
                {dia === hoy ? "Hoy" : fechaCorta(dia)}
              </p>
              <ul className="divide-y">
                {proximas
                  .filter((r) => r.fecha === dia)
                  .map((r) => {
                    const canal = canalDe(r.conversacion)
                    const Icono = canal ? CANALES[canal].Icono : undefined
                    return (
                      <li key={r.codigo}>
                        <button
                          type="button"
                          disabled={!r.conversacion}
                          onClick={() => r.conversacion && onAbrir(r.conversacion)}
                          className={cn(
                            "entra grid w-full grid-cols-[56px_1fr_auto_auto] items-center gap-3 px-4 py-2 text-left text-[13px] hover:bg-subtle/60",
                            r.estado === "cancelada" && "opacity-50"
                          )}
                        >
                          <span className="tabular font-mono text-ink">{r.hora}</span>
                          <span className="min-w-0 truncate">
                            <span className={cn("font-medium", r.estado === "cancelada" && "line-through")}>
                              {r.nombre}
                            </span>
                            <span className="text-ink-2">
                              {" "}
                              · {servicioPorId(r.servicio)?.nombre}
                              {r.personas ? ` · ${r.personas} personas` : ""}
                            </span>
                          </span>
                          {Icono ? <Icono className="size-3.5 text-ink-3" /> : <span />}
                          <span className="rounded border px-1.5 py-px font-mono text-[11px]">{r.codigo}</span>
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </section>
          ))}
          {!dias.length && <p className="p-6 text-center text-xs text-ink-3">Sin reservas.</p>}
        </div>
      </div>

      <div className="flex min-h-0 flex-col rounded-lg border bg-surface">
        <div className="border-b px-4 py-3">
          <p className="text-sm font-medium">Pedidos y presupuestos</p>
        </div>
        <ul className="scroll-fino min-h-0 flex-1 divide-y overflow-y-auto">
          {[...estado.solicitudes].reverse().map((s) => (
            <li key={s.codigo}>
              <button
                type="button"
                onClick={() => s.conversacion && onAbrir(s.conversacion)}
                className="entra flex w-full flex-col gap-0.5 px-4 py-2.5 text-left hover:bg-subtle/60"
              >
                <span className="flex items-center gap-2 text-[13px]">
                  <span className="font-medium capitalize">{s.tipo}</span>
                  <span className="truncate text-ink-2">· {s.nombre}</span>
                  <span className="ml-auto rounded border px-1.5 py-px font-mono text-[11px]">{s.codigo}</span>
                </span>
                <span className="flex items-center gap-2 text-xs text-ink-2">
                  <span className="truncate">{s.detalle}</span>
                  {s.total !== undefined && <span className="tabular ml-auto shrink-0 text-ink">{precio(s.total)}</span>}
                </span>
                <span className="text-[11px] text-ink-3">{haceCuanto(s.creadaEn, estado.ahora)}</span>
              </button>
            </li>
          ))}
          {!estado.solicitudes.length && <li className="p-6 text-center text-xs text-ink-3">Sin pedidos.</li>}
        </ul>
      </div>
    </div>
  )
}

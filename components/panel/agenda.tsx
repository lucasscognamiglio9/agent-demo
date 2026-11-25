"use client"

import { Button } from "@ui-sdk/react/button"

import { Desplazable } from "@/components/desplazable"
import { haceCuanto } from "@/lib/formato"
import { fechaCorta, fechaEn } from "@/lib/tiempo"
import { servicioPorId } from "@/negocio/agenda"
import { NEGOCIO, precio } from "@/negocio/config"
import type { EstadoNegocio } from "@/negocio/modelo"
import { CANALES } from "./canal"
import { Tarjeta } from "./tarjeta"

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
  const canalDe = (id?: string) =>
    estado.conversaciones.find((c) => c.id === id)?.canal

  return (
    <Desplazable nombre="Agenda y pedidos">
      <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_340px] items-start gap-6 p-6">
        <Tarjeta
          titulo="Próximas reservas"
          extra={<span className="tabular-nums">{proximas.length}</span>}
        >
          {dias.map((dia) => (
            <div key={dia}>
              <p className="border-b bg-subtle px-4 py-1.5 text-xs font-medium text-ink-2">
                {dia === hoy ? "Hoy" : fechaCorta(dia)}
              </p>
              <ul className="divide-y">
                {proximas
                  .filter((r) => r.fecha === dia)
                  .map((r) => {
                    const canal = canalDe(r.conversacion)
                    const Icono = canal ? CANALES[canal].Icono : null
                    return (
                      <li key={r.codigo}>
                        <Button
                          disabled={!r.conversacion}
                          onClick={() =>
                            r.conversacion && onAbrir(r.conversacion)
                          }
                          data-variant="fila"
                          className="gap-3 px-4"
                        >
                          <span className="w-12 font-mono tabular-nums">
                            {r.hora}
                          </span>
                          <span
                            className={
                              r.estado === "cancelada"
                                ? "min-w-0 flex-1 truncate text-ink-2 line-through"
                                : "min-w-0 flex-1 truncate"
                            }
                          >
                            <span className="font-medium">{r.nombre}</span>
                            <span className="text-ink-2">
                              {" "}
                              · {servicioPorId(r.servicio)?.nombre}
                              {r.personas ? ` · ${r.personas} personas` : ""}
                            </span>
                          </span>
                          {Icono && <Icono className="size-3.5 text-ink-2" />}
                          <span className="font-mono text-xs">{r.codigo}</span>
                        </Button>
                      </li>
                    )
                  })}
              </ul>
            </div>
          ))}
          {!dias.length && (
            <p className="p-6 text-center text-ink-2">Sin reservas.</p>
          )}
        </Tarjeta>

        <Tarjeta
          titulo="Pedidos"
          extra={
            <span className="tabular-nums">{estado.solicitudes.length}</span>
          }
        >
          <ul className="divide-y">
            {[...estado.solicitudes].reverse().map((s) => (
              <li key={s.codigo}>
                <Button
                  onClick={() => s.conversacion && onAbrir(s.conversacion)}
                  data-variant="fila"
                  className="flex-col items-stretch gap-0.5 px-4"
                >
                  <span className="flex gap-2">
                    <span className="font-medium capitalize">{s.tipo}</span>
                    <span className="truncate text-ink-2">{s.nombre}</span>
                    <span className="ml-auto font-mono text-xs">
                      {s.codigo}
                    </span>
                  </span>
                  <span className="flex gap-2 text-xs text-ink-2">
                    <span className="truncate">{s.detalle}</span>
                    {s.total !== undefined && (
                      <span className="ml-auto shrink-0 text-ink tabular-nums">
                        {precio(s.total)}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-ink-2">
                    {haceCuanto(s.creadaEn, estado.ahora)}
                  </span>
                </Button>
              </li>
            ))}
            {!estado.solicitudes.length && (
              <li className="p-6 text-center text-ink-2">Sin pedidos.</li>
            )}
          </ul>
        </Tarjeta>
      </div>
    </Desplazable>
  )
}

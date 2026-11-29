"use client"

import { Button } from "@ui-sdk/react/button"

import { Desplazable } from "@/components/desplazable"
import { haceCuanto } from "@/lib/formato"
import { precio } from "@/negocio/config"
import type { EstadoNegocio, Solicitud } from "@/negocio/modelo"
import { Tarjeta } from "./tarjeta"

const TIPOS: Record<Solicitud["tipo"], string> = {
  pedido: "Pedido",
  presupuesto: "Presupuesto",
  consulta: "Consulta",
}

export function Pedidos({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (conversacion: string) => void
}) {
  const lista = [...estado.solicitudes].sort((a, b) => b.creadaEn - a.creadaEn)
  const total = lista.reduce((s, p) => s + (p.total ?? 0), 0)
  return (
    <Desplazable nombre="Pedidos">
      <div className="mx-auto max-w-4xl p-6">
        <Tarjeta
          titulo="Pedidos y presupuestos"
          extra={
            <span className="tabular-nums">
              {lista.length} · {precio(total)}
            </span>
          }
        >
          <ul className="divide-y">
            {lista.map((s) => (
              <li key={s.codigo}>
                <Button
                  disabled={!s.conversacion}
                  onClick={() => s.conversacion && onAbrir(s.conversacion)}
                  data-variant="fila"
                  className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3"
                >
                  <span className="font-mono text-xs text-ink-2">
                    {s.codigo}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{s.nombre}</span>
                      <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px] text-ink-2">
                        {TIPOS[s.tipo]}
                      </span>
                    </span>
                    <span className="block truncate text-[13px] text-ink-2">
                      {s.detalle}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block tabular-nums">
                      {s.total !== undefined ? precio(s.total) : "A cotizar"}
                    </span>
                    <span className="text-xs text-ink-2">
                      {haceCuanto(s.creadaEn, estado.ahora)}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
            {!lista.length && (
              <li className="px-4 py-12 text-center text-[13px] text-ink-2">
                Cuando alguien pida algo por chat o por voz, aparece acá.
              </li>
            )}
          </ul>
        </Tarjeta>
      </div>
    </Desplazable>
  )
}

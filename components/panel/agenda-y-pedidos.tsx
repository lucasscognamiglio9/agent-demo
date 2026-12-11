"use client"

import { Desplazable } from "@/components/desplazable"
import type { EstadoNegocio } from "@/negocio/modelo"
import { Agenda } from "./agenda"
import { Pedidos } from "./pedidos"

/** Lo que el agente dejó agendado y lo que dejó registrado, en una sola vista. */
export function AgendaYPedidos({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (conversacion: string) => void
}) {
  return (
    <Desplazable nombre="Schedule and work orders">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
        <Agenda estado={estado} onAbrir={onAbrir} />
        <Pedidos estado={estado} onAbrir={onAbrir} />
      </div>
    </Desplazable>
  )
}

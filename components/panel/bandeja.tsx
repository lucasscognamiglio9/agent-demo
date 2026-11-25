"use client"

import { MagnifyingGlass } from "@phosphor-icons/react"
import { cn } from "cn"
import { useState } from "react"

import { haceCuanto } from "@/lib/formato"
import type { Conversacion, EstadoNegocio } from "@/negocio/modelo"
import { CANALES } from "./canal"

const FILTROS = {
  todas: { nombre: "Todas", cumple: () => true },
  vivo: { nombre: "En vivo", cumple: (c: Conversacion) => !!c.enVivo },
  atencion: {
    nombre: "Atención",
    cumple: (c: Conversacion) => (!!c.atencion && !c.resuelta) || c.control === "equipo",
  },
} as const

type Filtro = keyof typeof FILTROS

export function Estado({ c }: { c: Conversacion }) {
  if (c.enVivo)
    return (
      <span className="flex items-center gap-1 text-[11px] font-medium text-green">
        <span className="latido size-1.5 rounded-full bg-green" />
        En vivo
      </span>
    )
  if (c.control === "equipo")
    return <span className="text-[11px] font-medium text-blue">Equipo</span>
  if (c.atencion && !c.resuelta)
    return <span className="text-[11px] font-medium text-amber">Atención</span>
  return null
}

export function Bandeja({
  estado,
  seleccion,
  onSeleccionar,
}: {
  estado: EstadoNegocio
  seleccion?: string
  onSeleccionar: (id: string) => void
}) {
  const [filtro, setFiltro] = useState<Filtro>("todas")
  const [busqueda, setBusqueda] = useState("")
  const q = busqueda.trim().toLowerCase()

  const lista = estado.conversaciones
    .filter((c) => c.mensajes.length)
    .filter(FILTROS[filtro].cumple)
    .filter(
      (c) =>
        !q ||
        c.cliente.nombre.toLowerCase().includes(q) ||
        c.mensajes.some((m) => m.texto.toLowerCase().includes(q))
    )
    .sort((a, b) => (b.mensajes.at(-1)?.at ?? b.inicio) - (a.mensajes.at(-1)?.at ?? a.inicio))

  return (
    <div className="flex min-h-0 flex-col">
      <div className="space-y-2 border-b p-3">
        <label className="flex h-8 items-center gap-2 rounded-md border bg-surface px-2.5 text-sm focus-within:border-ink-3">
          <MagnifyingGlass className="size-3.5 text-ink-3" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar conversaciones"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-3"
          />
        </label>
        <div className="flex gap-1">
          {(Object.keys(FILTROS) as Filtro[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFiltro(f)}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                filtro === f ? "bg-subtle text-ink" : "text-ink-2 hover:text-ink"
              )}
            >
              {FILTROS[f].nombre}
              <span className="tabular ml-1 text-ink-3">
                {estado.conversaciones.filter((c) => c.mensajes.length && FILTROS[f].cumple(c)).length}
              </span>
            </button>
          ))}
        </div>
      </div>
      <ul className="scroll-fino min-h-0 flex-1 overflow-y-auto">
        {lista.map((c) => {
          const { Icono } = CANALES[c.canal]
          const ultimo = c.mensajes.at(-1)
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSeleccionar(c.id)}
                className={cn(
                  "flex w-full flex-col gap-0.5 border-b px-3 py-2.5 text-left transition-colors",
                  seleccion === c.id ? "bg-subtle" : "hover:bg-subtle/60"
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Icono className="size-3.5 shrink-0 text-ink-2" />
                  <span className="truncate text-[13px] font-medium">{c.cliente.nombre}</span>
                  <span className="ml-auto shrink-0">
                    <Estado c={c} />
                  </span>
                  <span className="tabular shrink-0 text-[11px] text-ink-3">
                    {haceCuanto(ultimo?.at ?? c.inicio, estado.ahora)}
                  </span>
                </span>
                <span className="truncate text-xs text-ink-2">
                  {ultimo?.autor === "cliente" ? "" : ultimo?.autor === "equipo" ? "Equipo: " : "Agente: "}
                  {ultimo?.texto}
                </span>
              </button>
            </li>
          )
        })}
        {!lista.length && <li className="p-6 text-center text-xs text-ink-3">Nada por acá.</li>}
      </ul>
    </div>
  )
}

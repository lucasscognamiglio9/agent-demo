"use client"

import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { useState } from "react"

import { Desplazable } from "@/components/desplazable"
import { haceCuanto } from "@/lib/formato"
import type { Conversacion, EstadoNegocio } from "@/negocio/modelo"
import { CANALES } from "./canal"

const FILTROS = {
  todas: { nombre: "Todas", cumple: () => true },
  vivo: { nombre: "En vivo", cumple: (c: Conversacion) => !!c.enVivo },
  atencion: {
    nombre: "Atención",
    cumple: (c: Conversacion) =>
      (!!c.atencion && !c.resuelta) || c.control === "equipo",
  },
} as const

type Filtro = keyof typeof FILTROS

export function Estado({ c }: { c: Conversacion }) {
  if (c.enVivo) return <span className="text-xs text-green">En vivo</span>
  if (c.control === "equipo") return <span className="text-xs">Equipo</span>
  if (c.atencion && !c.resuelta)
    return <span className="text-xs text-amber">Atención</span>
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
  const conMensajes = estado.conversaciones.filter((c) => c.mensajes.length)

  const lista = conMensajes
    .filter(FILTROS[filtro].cumple)
    .filter(
      (c) =>
        !q ||
        c.cliente.nombre.toLowerCase().includes(q) ||
        c.mensajes.some((m) => m.texto.toLowerCase().includes(q))
    )
    .sort(
      (a, b) =>
        (b.mensajes.at(-1)?.at ?? b.inicio) -
        (a.mensajes.at(-1)?.at ?? a.inicio)
    )

  return (
    <div className="flex w-[300px] shrink-0 flex-col border-r">
      <div className="space-y-3 border-b p-3">
        <InputGroup className="w-full">
          <Input
            type="search"
            value={busqueda}
            onValueChange={setBusqueda}
            placeholder="Buscar"
            aria-label="Buscar conversaciones"
          />
          <InputClear aria-label="Borrar búsqueda" />
        </InputGroup>
        <SegmentedControl
          value={filtro}
          onValueChange={(v) => v && setFiltro(v as Filtro)}
          aria-label="Filtrar conversaciones"
          className="w-full"
        >
          <SegmentedControlIndicator />
          {(Object.keys(FILTROS) as Filtro[]).map((f) => (
            <SegmentedControlItem key={f} value={f} className="flex-1 gap-1.5">
              {FILTROS[f].nombre}
              <span className="text-ink-2 tabular-nums">
                {conMensajes.filter(FILTROS[f].cumple).length}
              </span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <Desplazable nombre="Lista de conversaciones">
        <Listbox
          value={seleccion ?? null}
          onValueChange={(v) => v && onSeleccionar(v)}
          aria-label="Conversaciones"
          data-variant="flush"
        >
          {lista.map((c) => {
            const { Icono } = CANALES[c.canal]
            const ultimo = c.mensajes.at(-1)
            return (
              <ListboxItem
                key={c.id}
                value={c.id}
                className="flex-col items-stretch gap-0.5 rounded-none border-b px-3 py-2.5"
              >
                <span className="flex items-center gap-1.5">
                  <Icono className="size-3.5 shrink-0 text-ink-2" />
                  <span className="truncate font-medium">
                    {c.cliente.nombre}
                  </span>
                  <span className="ml-auto shrink-0">
                    <Estado c={c} />
                  </span>
                  <span className="shrink-0 text-xs text-ink-2 tabular-nums">
                    {haceCuanto(ultimo?.at ?? c.inicio, estado.ahora)}
                  </span>
                </span>
                <span className="truncate text-xs text-ink-2">
                  {ultimo?.texto}
                </span>
              </ListboxItem>
            )
          })}
        </Listbox>
        {!lista.length && (
          <p className="p-6 text-center text-xs text-ink-2">Sin resultados.</p>
        )}
      </Desplazable>
    </div>
  )
}

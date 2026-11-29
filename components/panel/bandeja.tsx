"use client"

import { Input, InputClear, InputGroup } from "@ui-sdk/react/input"
import { Listbox, ListboxItem } from "@ui-sdk/react/listbox"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { cn } from "cn"
import { useState } from "react"

import { Desplazable } from "@/components/desplazable"
import { haceCuanto } from "@/lib/formato"
import type { Conversacion, EstadoNegocio } from "@/negocio/modelo"
import { AvatarCliente, estadoDe } from "./cliente"

const FILTROS = {
  todas: { nombre: "Todas", cumple: () => true },
  vivo: { nombre: "En vivo", cumple: (c: Conversacion) => !!c.enVivo },
  atencion: {
    nombre: "Equipo",
    cumple: (c: Conversacion) =>
      estadoDe(c) === "atencion" || estadoDe(c) === "equipo",
  },
} as const

type Filtro = keyof typeof FILTROS

const PUNTOS = {
  vivo: "bg-green motion-safe:animate-pulse",
  atencion: "bg-amber",
  equipo: "bg-blue",
} as const

export const ultimaActividad = (c: Conversacion) =>
  c.mensajes.at(-1)?.at ?? c.inicio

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
        Number(!!b.enVivo) - Number(!!a.enVivo) ||
        ultimaActividad(b) - ultimaActividad(a)
    )

  return (
    <div className="flex w-80 shrink-0 flex-col border-r">
      <div className="space-y-2 p-3">
        <InputGroup className="w-full">
          <Input
            type="search"
            value={busqueda}
            onValueChange={setBusqueda}
            placeholder="Buscar por nombre o mensaje"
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
          className="px-2 pb-2"
        >
          {lista.map((c) => {
            const ultimo = c.mensajes.at(-1)
            const punto = estadoDe(c)
            return (
              <ListboxItem
                key={c.id}
                value={c.id}
                className="h-auto items-start gap-3 rounded-lg px-2.5 py-2.5"
              >
                <AvatarCliente c={c} className="mt-0.5 size-9" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-medium">
                      {c.cliente.nombre}
                    </span>
                    {punto && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          PUNTOS[punto]
                        )}
                      />
                    )}
                    <span className="ml-auto shrink-0 text-xs text-ink-2 tabular-nums">
                      {haceCuanto(ultimaActividad(c), estado.ahora)}
                    </span>
                  </span>
                  <span className="line-clamp-2 text-[13px] leading-snug text-ink-2">
                    {ultimo?.autor === "agente" && "Agente: "}
                    {ultimo?.autor === "equipo" && "Equipo: "}
                    {ultimo?.texto}
                  </span>
                </span>
              </ListboxItem>
            )
          })}
        </Listbox>
        {!lista.length && (
          <p className="p-6 text-center text-[13px] text-ink-2">
            Nada por acá.
          </p>
        )}
      </Desplazable>
    </div>
  )
}

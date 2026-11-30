"use client"

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"

import { useDemo } from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { GlassTabs } from "@/components/liquid-glass"
import { Switch } from "@/components/liquid-glass/controls/Switch"
import { precio, precioDe } from "@/negocio/config"
import { NEGOCIO } from "@/negocio/negocio"
import { CAPACIDADES } from "@/negocio/herramientas"
import { instrucciones } from "@/negocio/instrucciones"
import type { EstadoNegocio } from "@/negocio/modelo"
import { negocio } from "@/negocio/store"
import { useState } from "react"
import { Tarjeta } from "./tarjeta"

export function Capacidades({ estado }: { estado: EstadoNegocio }) {
  const { modeloTexto, modeloVoz, voz } = useDemo()
  const [categoria, setCategoria] = useState(NEGOCIO.categorias[0]!.id)
  const c = NEGOCIO.categorias.find((x) => x.id === categoria)!
  const modelos = [
    ["Chat", modeloTexto],
    ["Voz", `${modeloVoz} · ${voz}`],
  ]
  return (
    <Desplazable nombre="Capacidades del agente">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
        <Tarjeta
          titulo="Qué puede hacer el agente"
          extra="Aplica desde el próximo mensaje"
        >
          <ul className="divide-y">
            {CAPACIDADES.map((c) => (
              <li key={c.id} className="px-4 py-3">
                <Switch
                  label={c.nombre}
                  description={c.detalle}
                  checked={estado.capacidades.includes(c.id)}
                  onChange={() => negocio.alternarCapacidad(c.id)}
                />
              </li>
            ))}
          </ul>
        </Tarjeta>

        <Tarjeta
          titulo="Catálogo"
          extra="El agente lo lee, sin importar el rubro"
        >
          <div className="border-b p-3">
            <GlassTabs
              aria-label="Categoría del catálogo"
              size="sm"
              value={categoria}
              onValueChange={setCategoria}
              highlightClassName="bg-bg"
              className="w-full [&>*]:flex-1"
              options={NEGOCIO.categorias.map((x) => ({
                value: x.id,
                label: x.nombre,
              }))}
            />
          </div>
          <ul className="divide-y">
            {c.servicios.map((s) => (
              <li
                key={s.id}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 px-4 py-3 text-[13px]"
              >
                <span className="font-medium">{s.nombre}</span>
                <span className="text-right tabular-nums">{precioDe(s)}</span>
                <span className="text-ink-2">{s.descripcion}</span>
                <span className="text-right text-ink-2 tabular-nums">
                  {s.minutos} min
                </span>
              </li>
            ))}
            {c.productos.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 px-4 py-3 text-[13px]"
              >
                <span className="font-medium">{p.nombre}</span>
                <span className="text-right tabular-nums">
                  {precio(p.precio)}
                </span>
                <span className="col-span-2 text-ink-2">{p.descripcion}</span>
              </li>
            ))}
            <li className="px-4 py-3 text-[13px]">
              <span className="font-medium">Se cotiza</span>
              <p className="text-ink-2">{c.presupuestos}</p>
            </li>
          </ul>
        </Tarjeta>
        <Tarjeta titulo="Modelos" extra="Vercel AI Gateway">
          <dl className="divide-y">
            {modelos.map(([titulo, valor]) => (
              <div
                key={titulo}
                className="flex justify-between gap-4 px-4 py-3 text-[13px]"
              >
                <dt className="text-ink-2">{titulo}</dt>
                <dd className="font-mono text-xs">{valor}</dd>
              </div>
            ))}
          </dl>
        </Tarjeta>

        <Collapsible className="rounded-xl border bg-bg">
          <CollapsibleTrigger className="h-12 w-full justify-between px-4">
            Instrucciones del agente
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <pre className="border-t px-4 py-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-ink-2">
              {instrucciones({
                ahora: new Date(estado.ahora),
                capacidades: estado.capacidades,
                canal: "chat",
              })}
            </pre>
          </CollapsiblePanel>
        </Collapsible>
      </div>
    </Desplazable>
  )
}

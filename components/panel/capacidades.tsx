"use client"

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"

import { useDemo } from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { CAPACIDADES } from "@/negocio/herramientas"
import { instrucciones } from "@/negocio/instrucciones"
import type { EstadoNegocio } from "@/negocio/modelo"
import { negocio } from "@/negocio/store"
import { Tarjeta } from "./tarjeta"

export function Capacidades({ estado }: { estado: EstadoNegocio }) {
  const { modeloTexto, modeloVoz, voz } = useDemo()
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
                <Field className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5">
                  <FieldLabel className="font-medium">{c.nombre}</FieldLabel>
                  <Switch
                    checked={estado.capacidades.includes(c.id)}
                    onCheckedChange={() => negocio.alternarCapacidad(c.id)}
                    className="row-span-2"
                  >
                    <SwitchThumb />
                  </Switch>
                  <FieldDescription>{c.detalle}</FieldDescription>
                </Field>
              </li>
            ))}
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

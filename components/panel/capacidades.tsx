"use client"

import { Field, FieldDescription, FieldLabel } from "@ui-sdk/react/field"
import { Switch, SwitchThumb } from "@ui-sdk/react/switch"

import { useDemo } from "@/components/demo/contexto"
import { Desplazable } from "@/components/desplazable"
import { NEGOCIO, precio } from "@/negocio/config"
import { CAPACIDADES } from "@/negocio/herramientas"
import { instrucciones } from "@/negocio/instrucciones"
import type { EstadoNegocio } from "@/negocio/modelo"
import { negocio } from "@/negocio/store"

function Fila({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-xs">
      <dt className="text-ink-2">{titulo}</dt>
      <dd className="truncate font-mono">{valor}</dd>
    </div>
  )
}

export function Capacidades({ estado }: { estado: EstadoNegocio }) {
  const { modeloTexto, modeloVoz, voz } = useDemo()
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-h-0 flex-col border-r">
        <section className="border-b">
          <h3 className="border-b px-5 py-3 text-sm font-medium">
            Qué puede hacer el agente
          </h3>
          <ul className="divide-y">
            {CAPACIDADES.map((c) => (
              <li key={c.id} className="px-5 py-3">
                <Field className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5">
                  <FieldLabel className="font-medium">{c.nombre}</FieldLabel>
                  <Switch
                    checked={estado.capacidades.includes(c.id)}
                    onCheckedChange={() => negocio.alternarCapacidad(c.id)}
                    className="row-span-2"
                  >
                    <SwitchThumb />
                  </Switch>
                  <FieldDescription>
                    {c.detalle}
                    <span className="block truncate font-mono text-[11px]">
                      {c.herramientas.join("  ")}
                    </span>
                  </FieldDescription>
                </Field>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex min-h-0 flex-1 flex-col">
          <h3 className="border-b px-5 py-3 text-sm font-medium">
            Instrucciones
          </h3>
          <Desplazable nombre="Instrucciones del agente">
            <pre className="px-5 py-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-ink-2">
              {instrucciones({
                ahora: new Date(estado.ahora),
                capacidades: estado.capacidades,
                canal: "chat",
              })}
            </pre>
          </Desplazable>
        </section>
      </div>

      <Desplazable nombre="Datos del negocio">
        <div className="divide-y">
          <section className="px-5 py-3">
            <h3 className="py-1 text-sm font-medium">Modelos</h3>
            <dl className="divide-y">
              <Fila titulo="Chat" valor={modeloTexto} />
              <Fila titulo="Voz" valor={modeloVoz} />
              <Fila titulo="Voz elegida" valor={voz} />
            </dl>
          </section>
          <section className="px-5 py-3">
            <h3 className="py-1 text-sm font-medium">Servicios</h3>
            <dl className="divide-y">
              {NEGOCIO.servicios.map((s) => (
                <Fila
                  key={s.id}
                  titulo={s.nombre}
                  valor={`${s.minutos} min · ${precio(s.precio)}`}
                />
              ))}
            </dl>
          </section>
          <section className="px-5 py-3">
            <h3 className="py-1 text-sm font-medium">Información</h3>
            {NEGOCIO.conocimiento.map((r) => (
              <p key={r.tema} className="py-2 text-xs text-ink-2">
                <span className="font-medium text-ink">{r.tema}.</span>{" "}
                {r.texto}
              </p>
            ))}
          </section>
        </div>
      </Desplazable>
    </div>
  )
}

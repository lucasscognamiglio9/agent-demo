"use client"

import { Switch, SwitchThumb } from "@ui-sdk/react/switch"

import { useDemo } from "@/components/demo/contexto"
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
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_340px]">
      <div className="flex min-h-0 flex-col border-r">
        <section className="border-b">
          <h3 className="border-b px-5 py-3 text-sm font-medium">Qué puede hacer el agente</h3>
          <ul className="divide-y">
            {CAPACIDADES.map((c) => (
              <li key={c.id}>
                <label className="flex cursor-pointer items-center gap-4 px-5 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{c.nombre}</span>
                    <span className="block text-xs text-ink-2">{c.detalle}</span>
                    <span className="block truncate font-mono text-[11px] text-ink-2">{c.herramientas.join("  ")}</span>
                  </span>
                  <Switch
                    aria-label={c.nombre}
                    checked={estado.capacidades.includes(c.id)}
                    onCheckedChange={() => negocio.alternarCapacidad(c.id)}
                  >
                    <SwitchThumb />
                  </Switch>
                </label>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex min-h-0 flex-1 flex-col">
          <h3 className="border-b px-5 py-3 text-sm font-medium">Instrucciones</h3>
          <pre className="min-h-0 flex-1 overflow-y-auto px-5 py-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-ink-2">
            {instrucciones({ ahora: new Date(estado.ahora), capacidades: estado.capacidades, canal: "chat" })}
          </pre>
        </section>
      </div>

      <div className="min-h-0 divide-y overflow-y-auto">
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
              <Fila key={s.id} titulo={s.nombre} valor={`${s.minutos} min · ${precio(s.precio)}`} />
            ))}
          </dl>
        </section>
        <section className="px-5 py-3">
          <h3 className="py-1 text-sm font-medium">Información</h3>
          {NEGOCIO.conocimiento.map((r) => (
            <p key={r.tema} className="py-2 text-xs text-ink-2">
              <span className="font-medium text-ink">{r.tema}.</span> {r.texto}
            </p>
          ))}
        </section>
      </div>
    </div>
  )
}

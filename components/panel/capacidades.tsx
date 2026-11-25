"use client"

import { cn } from "cn"
import { Switch } from "radix-ui"

import { useDemo } from "@/components/demo/contexto"
import { NEGOCIO, precio } from "@/negocio/config"
import { CAPACIDADES } from "@/negocio/herramientas"
import { instrucciones } from "@/negocio/instrucciones"
import type { EstadoNegocio } from "@/negocio/modelo"
import { negocio } from "@/negocio/store"

function Fila({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-[13px]">
      <span className="text-ink-2">{titulo}</span>
      <span className="truncate font-mono text-xs">{valor}</span>
    </div>
  )
}

export function Capacidades({ estado }: { estado: EstadoNegocio }) {
  const { modeloTexto, modeloVoz, voz } = useDemo()
  return (
    <div className="grid min-h-0 flex-1 grid-cols-[1fr_340px] gap-4 p-4">
      <div className="flex min-h-0 flex-col gap-4">
        <div className="rounded-lg border bg-surface">
          <div className="border-b px-4 py-3">
            <p className="text-sm font-medium">Qué puede hacer el agente</p>
            <p className="mt-0.5 text-xs text-ink-2">
              Apagá una capacidad y el agente deja de ofrecerla desde el próximo mensaje o la próxima llamada.
            </p>
          </div>
          <ul className="divide-y">
            {CAPACIDADES.map((c) => {
              const activa = estado.capacidades.includes(c.id)
              return (
                <li key={c.id} className="flex items-center gap-4 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">{c.nombre}</p>
                    <p className="text-xs text-ink-2">{c.detalle}</p>
                    <p className="mt-1 truncate font-mono text-[11px] text-ink-3">{c.herramientas.join(" · ")}</p>
                  </div>
                  <Switch.Root
                    checked={activa}
                    onCheckedChange={() => negocio.alternarCapacidad(c.id)}
                    aria-label={c.nombre}
                    className={cn(
                      "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                      activa ? "bg-ink" : "bg-line-strong"
                    )}
                  >
                    <Switch.Thumb className="block size-4 translate-x-0.5 rounded-full bg-surface shadow transition-transform data-[state=checked]:translate-x-[18px]" />
                  </Switch.Root>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="flex min-h-0 flex-1 flex-col rounded-lg border bg-surface">
          <div className="border-b px-4 py-3">
            <p className="text-sm font-medium">Instrucciones del agente</p>
            <p className="mt-0.5 text-xs text-ink-2">Se arman solas con la configuración del negocio y las capacidades activas.</p>
          </div>
          <pre className="scroll-fino min-h-0 flex-1 overflow-y-auto px-4 py-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-ink-2">
            {instrucciones({ ahora: new Date(estado.ahora), capacidades: estado.capacidades, canal: "chat" })}
          </pre>
        </div>
      </div>

      <div className="scroll-fino flex min-h-0 flex-col gap-4 overflow-y-auto">
        <div className="rounded-lg border bg-surface px-4 py-2">
          <p className="py-1.5 text-sm font-medium">Modelos</p>
          <div className="divide-y">
            <Fila titulo="Chat" valor={modeloTexto} />
            <Fila titulo="Voz" valor={modeloVoz} />
            <Fila titulo="Voz elegida" valor={voz} />
            <Fila titulo="Proveedor" valor="Vercel AI Gateway" />
          </div>
        </div>
        <div className="rounded-lg border bg-surface px-4 py-2">
          <p className="py-1.5 text-sm font-medium">Servicios</p>
          <div className="divide-y">
            {NEGOCIO.servicios.map((s) => (
              <Fila key={s.id} titulo={s.nombre} valor={`${s.minutos} min · ${precio(s.precio)}`} />
            ))}
          </div>
        </div>
        <div className="rounded-lg border bg-surface px-4 py-2">
          <p className="py-1.5 text-sm font-medium">Lo que sabe</p>
          <div className="divide-y">
            {NEGOCIO.conocimiento.map((r) => (
              <p key={r.tema} className="py-2 text-xs text-ink-2">
                <span className="font-medium text-ink">{r.tema}.</span> {r.texto}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

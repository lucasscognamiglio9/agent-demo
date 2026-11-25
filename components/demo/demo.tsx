"use client"

import { Panel } from "@/components/panel/panel"
import { Telefono } from "@/components/telefono/telefono"
import { useNegocio } from "@/negocio/store"
import { ProveedorDemo } from "./contexto"

function Escena() {
  const estado = useNegocio()
  // El estado nace en el navegador (depende de su hora); en el servidor solo va el marco.
  if (!estado) return <div className="h-full" />
  return (
    <div className="grid h-full grid-cols-[auto_minmax(0,1fr)] items-center gap-8">
      <div className="flex h-full items-center justify-center py-2">
        <Telefono />
      </div>
      <div className="h-full min-h-0 py-2">
        <Panel estado={estado} />
      </div>
    </div>
  )
}

export function Demo(props: { modeloTexto: string; modeloVoz: string; voz: string }) {
  return (
    <ProveedorDemo {...props}>
      <main className="relative h-dvh min-h-[640px] overflow-hidden p-6">
        <div aria-hidden className="escenario pointer-events-none absolute inset-0" />
        <div className="relative h-full">
          <Escena />
        </div>
      </main>
    </ProveedorDemo>
  )
}

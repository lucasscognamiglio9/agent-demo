"use client"

import { Panel } from "@/components/panel/panel"
import { Telefono } from "@/components/telefono/telefono"
import { useEsEscritorio } from "@/lib/pantalla"
import { useNegocio } from "@/negocio/store"
import { ProveedorDemo } from "./contexto"

function PanelDelNegocio() {
  const estado = useNegocio()
  return estado ? <Panel estado={estado} /> : null
}

export function Demo(props: {
  modeloTexto: string
  modeloVoz: string
  voz: string
}) {
  const escritorio = useEsEscritorio()
  return (
    <ProveedorDemo {...props}>
      <main className="grid h-dvh overflow-hidden lg:min-h-[640px] lg:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex h-full min-h-0 items-center justify-center bg-bg lg:border-r lg:bg-page lg:bg-[radial-gradient(var(--ui-border)_1px,transparent_1px)] lg:bg-size-[18px_18px] lg:px-12 lg:py-6">
          <Telefono />
        </div>
        {escritorio && <PanelDelNegocio />}
      </main>
    </ProveedorDemo>
  )
}

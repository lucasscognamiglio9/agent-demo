"use client"

import { Panel } from "@/components/panel/panel"
import { Telefono } from "@/components/telefono/telefono"
import { useNegocio } from "@/negocio/store"
import { ProveedorDemo } from "./contexto"

function Escena() {
  const estado = useNegocio()
  if (!estado) return null
  return (
    <>
      <div className="flex h-full min-h-0 items-center justify-center bg-page lg:border-r lg:px-10 lg:py-6">
        <Telefono />
      </div>
      <div className="hidden lg:contents">
        <Panel estado={estado} />
      </div>
    </>
  )
}

export function Demo(props: {
  modeloTexto: string
  modeloVoz: string
  voz: string
}) {
  return (
    <ProveedorDemo {...props}>
      <main className="grid h-dvh overflow-hidden lg:min-h-[640px] lg:grid-cols-[auto_minmax(0,1fr)]">
        <Escena />
      </main>
    </ProveedorDemo>
  )
}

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
      <div className="flex h-full items-center justify-center border-r bg-subtle px-10 py-6">
        <Telefono />
      </div>
      <Panel estado={estado} />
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
      <main className="grid h-dvh min-h-[640px] grid-cols-[auto_minmax(0,1fr)] overflow-hidden">
        <Escena />
      </main>
    </ProveedorDemo>
  )
}

"use client"

import dynamic from "next/dynamic"

import { EsqueletoPanel } from "@/components/panel/esqueletos"
import { Telefono } from "@/components/telefono/telefono"
import { PANTALLA_DE_ESCRITORIO, useEsEscritorio } from "@/lib/pantalla"
import { useNegocio } from "@/negocio/store"
import { ProveedorDemo } from "./contexto"

// El panel solo existe en escritorio: en un celular su código ni se descarga. En escritorio
// empieza a bajar apenas carga este módulo, en paralelo con el resto.
const cargarPanel = () => import("@/components/panel/panel")
if (
  typeof window !== "undefined" &&
  window.matchMedia(PANTALLA_DE_ESCRITORIO).matches
)
  void cargarPanel()
const Panel = dynamic(() => cargarPanel().then((m) => m.Panel), {
  loading: EsqueletoPanel,
})

function PanelDelNegocio() {
  const estado = useNegocio()
  // El estado se arma en el navegador: hasta entonces, el esqueleto del panel.
  return estado ? <Panel estado={estado} /> : <EsqueletoPanel />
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
        {/* Del servidor sale el esqueleto, que solo se ve en escritorio. En un celular el
            panel no se monta, y el historial de ejemplo no se siembra. */}
        {escritorio ? (
          <PanelDelNegocio />
        ) : (
          <div className="hidden min-h-0 lg:block">
            <EsqueletoPanel />
          </div>
        )}
      </main>
    </ProveedorDemo>
  )
}

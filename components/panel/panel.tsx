"use client"

import { Moon } from "@phosphor-icons/react"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { Toast, ToastDescription, ToastRegion, ToastTitle } from "@ui-sdk/react/toast"
import { Toggle } from "@ui-sdk/react/toggle"
import { useTheme } from "next-themes"
import { useState } from "react"

import { CHAT_EN_VIVO, LLAMADA_EN_VIVO, useDemo } from "@/components/demo/contexto"
import { Marca } from "@/components/marca"
import { NEGOCIO } from "@/negocio/config"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { Actividad } from "./actividad"
import { Agenda } from "./agenda"
import { Bandeja } from "./bandeja"
import { Capacidades } from "./capacidades"
import { DetalleConversacion } from "./conversacion"
import { Kpis } from "./kpis"
import { Resumen } from "./resumen"

const PESTANAS = ["Resumen", "Conversaciones", "Actividad", "Agenda", "Capacidades"] as const
type Pestana = (typeof PESTANAS)[number]

function porDefecto(estado: EstadoNegocio) {
  const conMensajes = estado.conversaciones.filter((c) => c.mensajes.length)
  return (
    conMensajes.find((c) => c.id === LLAMADA_EN_VIVO && c.enVivo) ??
    conMensajes.find((c) => c.id === CHAT_EN_VIVO) ??
    conMensajes.find((c) => c.atencion && !c.resuelta) ??
    conMensajes.at(-1)
  )
}

export function Panel({ estado }: { estado: EstadoNegocio }) {
  const { seleccion, seleccionar } = useDemo()
  const { resolvedTheme, setTheme } = useTheme()
  const [pestana, setPestana] = useState<Pestana>("Resumen")
  const m = metricas(estado)
  const conversacion =
    estado.conversaciones.find((c) => c.id === seleccion && c.mensajes.length) ?? porDefecto(estado)

  function abrir(id: string) {
    seleccionar(id)
    setPestana("Conversaciones")
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b px-5">
        <Marca className="size-6 text-xs" />
        <span className="text-sm font-medium">{NEGOCIO.nombre}</span>
        <span className="text-ink-2">/</span>
        <span className="text-sm text-ink-2">Agente</span>
        <span className="ml-auto flex items-center gap-2 text-xs text-ink-2">
          <span className={m.enVivo ? "latido size-2 rounded-full bg-green" : "size-2 rounded-full bg-green"} />
          {m.enVivo ? `${m.enVivo} en vivo` : "Atendiendo"}
        </span>
        <Toggle
          pressed={resolvedTheme === "dark"}
          onPressedChange={(oscuro) => setTheme(oscuro ? "dark" : "light")}
          aria-label="Tema oscuro"
          className="border-0"
        >
          <Moon className="size-4" />
        </Toggle>
      </header>

      <Kpis estado={estado} />

      <Tabs value={pestana} onValueChange={(v) => v && setPestana(v as Pestana)} className="min-h-0 flex-1">
        <TabsList aria-label="Secciones del panel" className="shrink-0 px-3">
          {PESTANAS.map((p) => (
            <TabsTab key={p} value={p} className="h-10">
              {p}
              {p === "Conversaciones" && m.requierenAtencion > 0 && (
                <span className="tabular text-amber">{m.requierenAtencion}</span>
              )}
            </TabsTab>
          ))}
        </TabsList>
        <TabsPanel value="Resumen" className="min-h-0 flex-1 pt-0! [&:not([hidden])]:flex">
          <Resumen estado={estado} onAbrir={abrir} />
        </TabsPanel>
        <TabsPanel value="Conversaciones" className="min-h-0 flex-1 grid-cols-[300px_1fr] pt-0! [&:not([hidden])]:grid">
          <Bandeja estado={estado} seleccion={conversacion?.id} onSeleccionar={seleccionar} />
          {conversacion ? (
            <DetalleConversacion
              key={conversacion.id}
              conversacion={conversacion}
              acciones={estado.acciones.filter((a) => a.conversacion === conversacion.id)}
            />
          ) : (
            <p className="m-auto text-ink-2">Elegí una conversación.</p>
          )}
        </TabsPanel>
        <TabsPanel value="Actividad" className="min-h-0 flex-1 pt-0! [&:not([hidden])]:flex">
          <Actividad estado={estado} onAbrir={abrir} />
        </TabsPanel>
        <TabsPanel value="Agenda" className="min-h-0 flex-1 pt-0! [&:not([hidden])]:flex">
          <Agenda estado={estado} onAbrir={abrir} />
        </TabsPanel>
        <TabsPanel value="Capacidades" className="min-h-0 flex-1 pt-0! [&:not([hidden])]:flex">
          <Capacidades estado={estado} />
        </TabsPanel>
      </Tabs>

      <ToastRegion className="fixed right-5 bottom-5 z-50 flex w-80 flex-col gap-2">
        {() => (
          <Toast className="border bg-bg px-4 py-3 text-sm shadow-sm">
            <ToastTitle className="font-medium" />
            <ToastDescription className="mt-0.5 text-ink-2" />
          </Toast>
        )}
      </ToastRegion>
    </div>
  )
}

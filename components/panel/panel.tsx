"use client"

import { Moon } from "@phosphor-icons/react"
import { usePreference } from "@ui-sdk/react/preferences"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import {
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast"
import { Toggle } from "@ui-sdk/react/toggle"
import { cn } from "cn"
import { useState } from "react"

import {
  CHAT_EN_VIVO,
  LLAMADA_EN_VIVO,
  useDemo,
} from "@/components/demo/contexto"
import { Marca } from "@/components/marca"
import { esquema } from "@/lib/esquema"
import { NEGOCIO } from "@/negocio/config"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { Agenda } from "./agenda"
import { Bandeja } from "./bandeja"
import { Capacidades } from "./capacidades"
import { DetalleConversacion } from "./conversacion"
import { Resumen } from "./resumen"
import { Tarjeta } from "./tarjeta"

const PESTANAS = ["Resumen", "Conversaciones", "Agenda", "Capacidades"] as const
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
  const { resolved } = usePreference(esquema)
  const [pestana, setPestana] = useState<Pestana>("Resumen")
  const m = metricas(estado)
  const conversacion =
    estado.conversaciones.find(
      (c) => c.id === seleccion && c.mensajes.length
    ) ?? porDefecto(estado)

  function abrir(id: string) {
    seleccionar(id)
    setPestana("Conversaciones")
  }

  return (
    <Tabs
      value={pestana}
      onValueChange={(v) => v && setPestana(v as Pestana)}
      className="flex h-full min-h-0 flex-col bg-page"
    >
      <header className="shrink-0 border-b bg-bg">
        <div className="flex h-14 items-center gap-3 px-6">
          <Marca className="size-6 rounded-full text-xs" />
          <span className="text-sm font-medium">{NEGOCIO.nombre}</span>
          <span aria-hidden="true" className="text-line-strong">
            /
          </span>
          <span className="text-sm font-medium">Agente</span>
          <span className="flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs text-ink-2">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full bg-green",
                m.enVivo && "motion-safe:animate-pulse"
              )}
            />
            {m.enVivo ? `${m.enVivo} en vivo` : "Atendiendo"}
          </span>
          <Toggle
            pressed={resolved === "dark"}
            onPressedChange={(oscuro, { reason, event }) =>
              esquema.set(oscuro ? "dark" : "light", { reason, event })
            }
            aria-label="Tema oscuro"
            data-variant="ghost"
            className="ml-auto"
          >
            <Moon className="size-4" />
          </Toggle>
        </div>
        <TabsList aria-label="Secciones del panel" className="px-4">
          {PESTANAS.map((p) => (
            <TabsTab key={p} value={p}>
              {p}
              {p === "Conversaciones" && m.requierenAtencion > 0 && (
                <span className="text-ink-2 tabular-nums">
                  {m.requierenAtencion}
                </span>
              )}
            </TabsTab>
          ))}
        </TabsList>
      </header>

      <TabsPanel value="Resumen">
        <Resumen estado={estado} onAbrir={abrir} />
      </TabsPanel>
      <TabsPanel value="Conversaciones">
        <div className="flex min-h-0 flex-1 p-6">
          <Tarjeta className="flex-1 flex-row overflow-hidden">
            <Bandeja
              estado={estado}
              seleccion={conversacion?.id}
              onSeleccionar={seleccionar}
            />
            {conversacion ? (
              <DetalleConversacion
                key={conversacion.id}
                conversacion={conversacion}
                acciones={estado.acciones.filter(
                  (a) => a.conversacion === conversacion.id
                )}
              />
            ) : (
              <p className="m-auto text-ink-2">Elegí una conversación.</p>
            )}
          </Tarjeta>
        </div>
      </TabsPanel>
      <TabsPanel value="Agenda">
        <Agenda estado={estado} onAbrir={abrir} />
      </TabsPanel>
      <TabsPanel value="Capacidades">
        <Capacidades estado={estado} />
      </TabsPanel>

      <ToastRegion className="fixed right-6 bottom-6 z-50 flex w-80 flex-col gap-2">
        {() => (
          <Toast className="rounded-xl border bg-bg px-4 py-3 text-sm shadow-lg">
            <ToastTitle className="font-medium" />
            <ToastDescription className="mt-0.5 text-ink-2" />
          </Toast>
        )}
      </ToastRegion>
    </Tabs>
  )
}

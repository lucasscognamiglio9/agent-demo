"use client"

import { Moon, Sun, X } from "@phosphor-icons/react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@ui-sdk/react/drawer"
import { usePreference } from "@ui-sdk/react/preferences"
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs"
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
import { CANALES } from "./canal"
import { AvatarCliente, EstadoConversacion } from "./cliente"
import { Hilo } from "./hilo"
import { Pedidos } from "./pedidos"
import { Resumen } from "./resumen"

const PESTANAS = [
  "Resumen",
  "Conversaciones",
  "Agenda",
  "Pedidos",
  "Capacidades",
] as const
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
  const [hoja, setHoja] = useState<string>()
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const m = metricas(estado)
  const conversacion =
    estado.conversaciones.find(
      (c) => c.id === seleccion && c.mensajes.length
    ) ?? porDefecto(estado)
  const enHoja = estado.conversaciones.find((c) => c.id === hoja)

  function abrir(id: string) {
    setHoja(id)
    setHojaAbierta(true)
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
            {resolved === "dark" ? (
              <Sun aria-hidden="true" className="size-4" />
            ) : (
              <Moon aria-hidden="true" className="size-4" />
            )}
          </Toggle>
        </div>
        <TabsList
          aria-label="Secciones del panel"
          data-variant="navegacion"
          className="px-3"
        >
          {PESTANAS.map((p) => (
            <TabsTab key={p} value={p}>
              {p}
              {p === "Conversaciones" && m.requierenAtencion > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className="grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-[10px] font-semibold text-white tabular-nums"
                  >
                    {m.requierenAtencion}
                  </span>
                  <span className="sr-only">
                    , {m.requierenAtencion} esperan al equipo
                  </span>
                </>
              )}
            </TabsTab>
          ))}
          <TabsIndicator />
        </TabsList>
      </header>

      <TabsPanel value="Resumen">
        <Resumen
          estado={estado}
          onAbrir={abrir}
          onVerTodas={() => setPestana("Conversaciones")}
        />
      </TabsPanel>
      <TabsPanel value="Conversaciones">
        <div className="flex min-h-0 flex-1 p-6">
          <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border bg-bg">
            <Bandeja
              estado={estado}
              seleccion={conversacion?.id}
              onSeleccionar={seleccionar}
            />
            {conversacion ? (
              <Hilo
                key={conversacion.id}
                conversacion={conversacion}
                acciones={estado.acciones.filter(
                  (a) => a.conversacion === conversacion.id
                )}
              />
            ) : (
              <p className="m-auto text-ink-2">Elegí una conversación.</p>
            )}
          </div>
        </div>
      </TabsPanel>
      <TabsPanel value="Agenda">
        <Agenda estado={estado} onAbrir={abrir} />
      </TabsPanel>
      <TabsPanel value="Pedidos">
        <Pedidos estado={estado} onAbrir={abrir} />
      </TabsPanel>
      <TabsPanel value="Capacidades">
        <Capacidades estado={estado} />
      </TabsPanel>

      <Drawer
        side="right"
        open={hojaAbierta}
        onOpenChange={setHojaAbierta}
        modal={false}
      >
        <DrawerBackdrop className="bg-transparent" />
        <DrawerContent
          data-variant="panel"
          initialFocus="content"
          className="flex flex-col shadow-[-20px_0_60px_-30px_rgb(0_0_0/0.35)]"
        >
          {enHoja && (
            <>
              <header className="flex items-center gap-3 border-b px-5 py-3">
                <AvatarCliente c={enHoja} className="size-9" />
                <div className="min-w-0 flex-1 leading-tight">
                  <DrawerTitle className="flex items-center gap-2 text-sm font-medium">
                    <span className="truncate">{enHoja.cliente.nombre}</span>
                    <EstadoConversacion c={enHoja} />
                  </DrawerTitle>
                  <DrawerDescription className="mt-0.5 truncate text-xs text-ink-2">
                    {CANALES[enHoja.canal].nombre} · {enHoja.cliente.contacto}
                  </DrawerDescription>
                </div>
                <DrawerClose data-variant="ghost" aria-label="Cerrar">
                  <X aria-hidden="true" className="size-4" />
                </DrawerClose>
              </header>
              <Hilo
                key={enHoja.id}
                conversacion={enHoja}
                acciones={estado.acciones.filter(
                  (a) => a.conversacion === enHoja.id
                )}
                encabezado={false}
              />
            </>
          )}
        </DrawerContent>
      </Drawer>

      <ToastRegion className="fixed right-6 bottom-6 z-50 flex w-80 flex-col gap-2">
        {() => (
          <Toast className="rounded-2xl px-4 py-3 text-sm vidrio motion-safe:animate-[subir_300ms_cubic-bezier(.2,.8,.2,1)]">
            <ToastTitle className="font-medium" />
            <ToastDescription className="mt-0.5 text-ink-2" />
          </Toast>
        )}
      </ToastRegion>
    </Tabs>
  )
}

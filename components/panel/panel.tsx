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
import { Toggle } from "@ui-sdk/react/toggle"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import {
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast"
import dynamic from "next/dynamic"
import { useId, useRef, useState } from "react"

import {
  CHAT_EN_VIVO,
  LLAMADA_EN_VIVO,
  useDemo,
} from "@/components/demo/contexto"
import { Lente, Tarjeta } from "@/components/vidrio"
import { esquema } from "@/lib/esquema"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { Bandeja } from "./bandeja"
import { CANALES } from "./canal"
import { AvatarCliente, EstadoConversacion } from "./cliente"
import { Hilo } from "./hilo"
import { EsqueletoAgenda, EsqueletoCapacidades } from "./esqueletos"
import { Resumen } from "./resumen"

// Las pestañas que no se ven al abrir llegan en su propio chunk, cuando se eligen.
const cargarAgenda = () => import("./agenda-y-pedidos")
const cargarCapacidades = () => import("./capacidades")
const AgendaYPedidos = dynamic(
  () => cargarAgenda().then((m) => m.AgendaYPedidos),
  { loading: EsqueletoAgenda }
)
const Capacidades = dynamic(
  () => cargarCapacidades().then((m) => m.Capacidades),
  { loading: EsqueletoCapacidades }
)
/** Al pasar por la pestaña, su código ya empieza a bajar. */
const PRECARGA: Partial<Record<string, () => Promise<unknown>>> = {
  "Schedule & work orders": cargarAgenda,
  Capabilities: cargarCapacidades,
}

const PESTANAS = ["Overview", "Schedule & work orders", "Capabilities"] as const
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
  const [pestana, setPestana] = useState<Pestana>("Overview")
  const [hoja, setHoja] = useState<string>()
  const [hojaAbierta, setHojaAbierta] = useState(false)
  const conversaciones = useRef<HTMLElement>(null)
  const idDescripcion = useId()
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
      <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-bg px-6">
        {/* Liquid Glass's lens on UI SDK's tabs, set up as its docs say for your own markup. */}
        <TabsList
          aria-label="Dashboard sections"
          data-variant="navegacion"
          data-glass-host=""
          className="relative isolate w-fit"
        >
          <Lente value={pestana} />
          {PESTANAS.map((p) => (
            <TabsTab
              key={p}
              value={p}
              // El número se lee con la pestaña; qué significa, como descripción.
              aria-describedby={
                p === "Overview" && m.requierenAtencion > 0
                  ? idDescripcion
                  : undefined
              }
              onPointerEnter={() => void PRECARGA[p]?.()}
              onFocus={() => void PRECARGA[p]?.()}
              className="gap-1.5 [[data-glass-traveling]_&[data-selected]]:text-ink-2"
            >
              {p === pestana && (
                <span
                  aria-hidden="true"
                  data-glass-highlight=""
                  className="absolute inset-0 rounded-full bg-bg shadow-sm [[data-glass-moving]_&]:opacity-0"
                />
              )}
              <span className="relative z-20">{p}</span>
              {p === "Overview" && m.requierenAtencion > 0 && (
                <span className="relative z-20 grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-micro font-semibold text-white tabular-nums">
                  {m.requierenAtencion}
                </span>
              )}
            </TabsTab>
          ))}
        </TabsList>
        {/* Fuera de la lista: el lente de vidrio no lo pinta. */}
        <span id={idDescripcion} hidden>
          waiting for the team
        </span>
        <Toggle
          pressed={resolved === "dark"}
          onPressedChange={(oscuro) => esquema.set(oscuro ? "dark" : "light")}
          aria-label="Dark mode"
          data-variant="ghost"
          className="ml-auto"
        >
          {resolved === "dark" ? (
            <Sun aria-hidden="true" className="size-4" />
          ) : (
            <Moon aria-hidden="true" className="size-4" />
          )}
        </Toggle>
      </header>

      <TabsPanel value="Overview">
        <Resumen
          estado={estado}
          onAbrir={(id) => {
            seleccionar(id)
            conversaciones.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }}
        >
          {/* Las conversaciones, al pie del resumen: lista a la izquierda, hilo a la derecha. */}
          <section
            ref={conversaciones}
            aria-label="Conversations"
            className="flex h-[calc(100dvh-7rem)] min-h-[32rem] scroll-mt-6 overflow-hidden rounded-xl border bg-bg"
          >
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
              <p className="m-auto text-ink-2">Select a conversation.</p>
            )}
          </section>
        </Resumen>
      </TabsPanel>
      {/* Solo se monta la pestaña elegida: las otras no cargan su código ni su vidrio. */}
      <TabsPanel value="Schedule & work orders">
        {pestana === "Schedule & work orders" && (
          <AgendaYPedidos estado={estado} onAbrir={abrir} />
        )}
      </TabsPanel>
      <TabsPanel value="Capabilities">
        {pestana === "Capabilities" && <Capacidades estado={estado} />}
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
                <DrawerClose data-variant="ghost" aria-label="Close">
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
          <Toast className="border-0 bg-transparent p-0 shadow-none motion-safe:animate-[subir_300ms_cubic-bezier(.2,.8,.2,1)]">
            <Tarjeta className="rounded-2xl px-4 py-3 text-sm">
              <ToastTitle className="font-medium" />
              <ToastDescription className="mt-0.5 opacity-70" />
            </Tarjeta>
          </Toast>
        )}
      </ToastRegion>
    </Tabs>
  )
}

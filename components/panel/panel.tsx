"use client"

import { Moon, Sun, X } from "@phosphor-icons/react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@ui-sdk/react/drawer"
import { usePreference } from "@ui-sdk/react/preferences"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import {
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast"
import { cn } from "cn"
import { useState } from "react"

import {
  CHAT_EN_VIVO,
  LLAMADA_EN_VIVO,
  useDemo,
} from "@/components/demo/contexto"
import { GlassButton, GlassCard, GlassLens } from "@/components/liquid-glass"
import { Desplazable } from "@/components/desplazable"
import { Marca } from "@/components/marca"
import { esquema } from "@/lib/esquema"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"
import { rubroDe } from "@/negocio/rubros"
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
  "Agenda y pedidos",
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
      <header className="shrink-0 border-b bg-bg px-6 pb-3">
        <div className="flex h-14 min-w-0 items-center gap-3">
          <Marca className="size-6 rounded-full text-xs" />
          <span className="truncate text-sm font-medium">
            {rubroDe(estado.rubro).nombre}
          </span>
          <span aria-hidden="true" className="text-line-strong">
            /
          </span>
          <span className="text-sm font-medium">Agente</span>
          <span className="flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-xs whitespace-nowrap text-ink-2">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full bg-green",
                m.enVivo && "motion-safe:animate-pulse"
              )}
            />
            {m.enVivo ? `${m.enVivo} en vivo` : "Atendiendo"}
          </span>
          <GlassButton
            size="md"
            aria-label="Tema oscuro"
            aria-pressed={resolved === "dark"}
            onClick={() => esquema.set(resolved === "dark" ? "light" : "dark")}
            className="ml-auto w-10 !px-0"
          >
            {resolved === "dark" ? (
              <Sun aria-hidden="true" />
            ) : (
              <Moon aria-hidden="true" />
            )}
          </GlassButton>
        </div>

        {/* Liquid Glass's lens on UI SDK's tabs, set up as its docs say for your own markup. */}
        <TabsList
          aria-label="Secciones del panel"
          data-variant="navegacion"
          data-glass-host=""
          className="relative isolate w-fit"
        >
          <GlassLens value={pestana} />
          {PESTANAS.map((p) => (
            <TabsTab
              key={p}
              value={p}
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
              {p === "Conversaciones" && m.requierenAtencion > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className="relative z-20 grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-[10px] font-semibold text-white tabular-nums"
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
      {/* Lo que el agente dejó agendado y lo que dejó registrado, en una sola vista. */}
      <TabsPanel value="Agenda y pedidos">
        <Desplazable nombre="Agenda y pedidos">
          <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
            <Agenda estado={estado} onAbrir={abrir} />
            <Pedidos estado={estado} onAbrir={abrir} />
          </div>
        </Desplazable>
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
                <GlassButton
                  size="sm"
                  aria-label="Cerrar"
                  onClick={() => setHojaAbierta(false)}
                  className="w-8 !px-0"
                >
                  <X aria-hidden="true" />
                </GlassButton>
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
            <GlassCard className="rounded-2xl px-4 py-3 text-sm">
              <ToastTitle className="font-medium" />
              <ToastDescription className="mt-0.5 opacity-70" />
            </GlassCard>
          </Toast>
        )}
      </ToastRegion>
    </Tabs>
  )
}

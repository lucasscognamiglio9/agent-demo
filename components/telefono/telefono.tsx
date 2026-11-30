"use client"

import { useEffect, useState } from "react"

import { cn } from "@/lib/cn"

import { ChatDelCelular } from "./chat"
import { PantallaLlamada, useLlamada } from "./llamada"

function BarraDeEstado() {
  const [hora, setHora] = useState<string>()
  useEffect(() => {
    const poner = () =>
      setHora(
        new Intl.DateTimeFormat("es-UY", {
          hour: "numeric",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date())
      )
    poner()
    const id = setInterval(poner, 15_000)
    return () => clearInterval(id)
  }, [])
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-12 items-center justify-between px-8 text-sm font-semibold lg:flex"
    >
      <span className="tabular-nums">{hora}</span>
      <span className="absolute top-2.5 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-black" />
      <span className="text-xs">5G</span>
    </div>
  )
}

export function Telefono() {
  const [modo, setModo] = useState<"chat" | "llamada">("chat")
  // El chat aparece con un fundido al volver de la llamada; al cargar ya está ahí.
  const [volvio, setVolvio] = useState(false)
  const llamada = useLlamada({ onTerminar: () => setModo("chat") })

  return (
    <div
      data-region="telefono"
      className="h-full w-full lg:aspect-[390/844] lg:max-h-[844px] lg:min-h-[560px] lg:w-auto lg:rounded-telefono lg:bg-black lg:p-[11px] lg:shadow-[0_0_0_1px_var(--ui-border),0_30px_80px_-20px_rgb(0_0_0/0.35)]"
    >
      <div className="relative h-full w-full overflow-hidden bg-bg lg:rounded-pantalla">
        <BarraDeEstado />
        <div
          hidden={modo !== "chat"}
          className={cn(
            "h-full",
            volvio && "motion-safe:animate-[aparecer_250ms_ease-out]"
          )}
        >
          <ChatDelCelular
            enLlamada={llamada.enLlamada}
            onLlamar={() => {
              setModo("llamada")
              setVolvio(true)
              void llamada.iniciar()
            }}
            onVolverALlamada={() => setModo("llamada")}
          />
        </div>
        {/* La llamada vive en useLlamada: la pantalla se monta solo cuando se ve. */}
        {modo === "llamada" && (
          <div className="h-full motion-safe:animate-[aparecer_250ms_ease-out]">
            <PantallaLlamada llamada={llamada} onChat={() => setModo("chat")} />
          </div>
        )}
      </div>
    </div>
  )
}

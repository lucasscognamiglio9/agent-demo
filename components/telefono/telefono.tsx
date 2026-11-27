"use client"

import { useEffect, useState } from "react"

import { ChatDelCelular } from "./chat"
import { Llamada } from "./llamada"

function Hora() {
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
  return <span className="tabular-nums">{hora}</span>
}

export function Telefono() {
  const [modo, setModo] = useState<"chat" | "llamada">("chat")

  return (
    <div
      data-region="telefono"
      className="h-full w-full lg:aspect-[390/844] lg:max-h-[844px] lg:min-h-[560px] lg:w-auto lg:rounded-[52px] lg:bg-neutral-900 lg:p-2.5 lg:ring-1 lg:ring-line"
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-bg pt-[env(safe-area-inset-top)] lg:rounded-[42px] lg:pt-0">
        <div className="relative hidden h-12 shrink-0 items-center justify-between px-8 text-sm font-semibold lg:flex">
          <Hora />
          <div
            aria-hidden="true"
            className="absolute top-2.5 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-neutral-900"
          />
          <span className="font-mono text-xs font-normal text-ink-2">5G</span>
        </div>
        <div hidden={modo !== "chat"} className="flex min-h-0 flex-1 flex-col">
          <ChatDelCelular onLlamar={() => setModo("llamada")} />
        </div>
        <div
          hidden={modo !== "llamada"}
          className="flex min-h-0 flex-1 flex-col"
        >
          <Llamada
            visible={modo === "llamada"}
            onVolver={() => setModo("chat")}
          />
        </div>
      </div>
    </div>
  )
}

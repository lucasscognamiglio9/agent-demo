"use client"

import { useEffect, useState } from "react"

import { ChatDelCelular } from "./chat"
import { Llamada } from "./llamada"

function Hora() {
  const [hora, setHora] = useState<string>()
  useEffect(() => {
    const poner = () =>
      setHora(new Intl.DateTimeFormat("es-UY", { hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(new Date()))
    poner()
    const id = setInterval(poner, 15_000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabular">{hora}</span>
}

export function Telefono() {
  const [modo, setModo] = useState<"chat" | "llamada">("chat")

  return (
    <div className="aspect-[390/844] h-full max-h-[844px] min-h-[560px] rounded-[52px] bg-[#111] p-2.5">
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[42px] bg-bg">
        <div className="relative flex h-12 shrink-0 items-center justify-between px-8 text-sm font-semibold">
          <Hora />
          <div className="absolute top-2.5 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-[#111]" />
          <span className="font-mono text-xs font-normal text-ink-2">5G</span>
        </div>
        <div className="relative min-h-0 flex-1">
          <div className={modo === "chat" ? "contents" : "hidden"}>
            <ChatDelCelular onLlamar={() => setModo("llamada")} />
          </div>
          <div className={modo === "llamada" ? "contents" : "hidden"}>
            <Llamada visible={modo === "llamada"} onVolver={() => setModo("chat")} />
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { BatteryHigh, CellSignalFull, WifiHigh } from "@phosphor-icons/react"
import { useEffect, useState } from "react"

import { ChatDelCelular } from "./chat"
import { Llamada } from "./llamada"

function Hora() {
  const [hora, setHora] = useState<string>()
  useEffect(() => {
    const poner = () =>
      setHora(
        new Intl.DateTimeFormat("es-UY", { hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(new Date())
      )
    poner()
    const id = setInterval(poner, 15_000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabular">{hora}</span>
}

/** Un celular de 390 × 844 puntos, escalado para entrar en la pantalla. */
export function Telefono() {
  const [modo, setModo] = useState<"chat" | "llamada">("chat")

  return (
    <div className="relative aspect-[390/844] h-full max-h-[844px] min-h-[560px]">
      {/* Carcasa: aluminio grafito con un filo de luz, sin sombras de diapositiva. */}
      <div className="absolute inset-0 rounded-[56px] bg-gradient-to-b from-[#2b2b2b] via-[#1a1a1a] to-[#2b2b2b] p-[3px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)]">
        <div className="h-full w-full rounded-[53px] bg-black p-[9px]">
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[45px] bg-surface">
            <div className="relative z-20 flex h-[54px] shrink-0 items-center justify-between px-8 pt-1 text-[15px] font-semibold text-ink">
              <Hora />
              <div className="absolute top-[11px] left-1/2 h-[34px] w-[118px] -translate-x-1/2 rounded-full bg-black" />
              <div className="flex items-center gap-1.5">
                <CellSignalFull weight="fill" className="size-4" />
                <WifiHigh weight="bold" className="size-4" />
                <BatteryHigh weight="fill" className="size-5" />
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              {/* Los dos quedan montados: volver al chat no corta la llamada. */}
              <div className={modo === "chat" ? "contents" : "hidden"}>
                <ChatDelCelular onLlamar={() => setModo("llamada")} />
              </div>
              <div className={modo === "llamada" ? "contents" : "hidden"}>
                <Llamada visible={modo === "llamada"} onVolver={() => setModo("chat")} />
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-20 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-ink/80" />
          </div>
        </div>
      </div>
    </div>
  )
}

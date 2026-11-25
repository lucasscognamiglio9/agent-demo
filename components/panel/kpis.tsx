"use client"

import { cn } from "cn"

import { duracionCorta, porcentaje } from "@/lib/formato"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"

function Kpi({
  titulo,
  valor,
  detalle,
  tono,
}: {
  titulo: string
  valor: string
  detalle: string
  tono?: "alerta"
}) {
  return (
    <div className="min-w-0 rounded-lg border bg-surface px-4 py-3">
      <p className="truncate text-[13px] text-ink-2">{titulo}</p>
      <p
        className={cn(
          "tabular mt-1 text-[26px] leading-none font-semibold tracking-tight",
          tono === "alerta" && "text-amber"
        )}
      >
        {valor}
      </p>
      <p className="mt-1.5 truncate text-xs text-ink-3">{detalle}</p>
    </div>
  )
}

export function Kpis({ estado }: { estado: EstadoNegocio }) {
  const m = metricas(estado)
  return (
    <div className="grid grid-cols-5 gap-3">
      <Kpi
        titulo="Conversaciones"
        valor={String(m.conversaciones)}
        detalle={m.enVivo ? `${m.enVivo} en vivo ahora` : "Últimas 12 horas"}
      />
      <Kpi
        titulo="Resueltas por el agente"
        valor={porcentaje(m.resueltasPorAgente)}
        detalle="Sin que entre nadie del equipo"
      />
      <Kpi
        titulo="Primera respuesta"
        valor={duracionCorta(m.respuestaMediana)}
        detalle="Mediana, todos los canales"
      />
      <Kpi
        titulo="Acciones completadas"
        valor={String(m.accionesFinales)}
        detalle={`${m.reservas} reservas · ${m.pedidos} pedidos`}
      />
      <Kpi
        titulo="Requieren atención"
        valor={String(m.requierenAtencion)}
        detalle={m.requierenAtencion ? "Derivadas por el agente" : "Todo al día"}
        tono={m.requierenAtencion ? "alerta" : undefined}
      />
    </div>
  )
}

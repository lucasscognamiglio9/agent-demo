import { dolares, duracionCorta, entero, minutosYSegundos } from "@/lib/formato"
import { vozPorMinuto } from "@/lib/precios"
import { metricas } from "@/negocio/metricas"
import type { EstadoNegocio } from "@/negocio/modelo"

export function Kpis({ estado }: { estado: EstadoNegocio }) {
  const m = metricas(estado)
  const kpis = [
    {
      titulo: "Conversaciones atendidas",
      valor: entero(m.conversaciones),
      detalle: m.requierenAtencion
        ? `${m.requierenAtencion} requieren atención`
        : "Ninguna en espera",
    },
    {
      titulo: "Minutos en llamada",
      valor: entero(m.minutosDeVoz),
      detalle: m.llamadaMedia
        ? `Media de ${minutosYSegundos(m.llamadaMedia)} por llamada`
        : "Sin llamadas",
    },
    {
      titulo: "Costo de voz hoy",
      valor: dolares(m.costeDeVoz),
      detalle: `${dolares(vozPorMinuto)} por minuto`,
    },
    {
      titulo: "Tiempo de respuesta",
      valor: duracionCorta(m.respuestaMedia),
      detalle: "Media del día",
    },
    {
      titulo: "Idiomas atendidos",
      valor: String(m.idiomas.length),
      detalle: m.idiomas.map((i) => i.toUpperCase()).join(" · "),
    },
  ]
  return (
    <dl className="grid shrink-0 grid-cols-5 divide-x border-b">
      {kpis.map((k) => (
        <div key={k.titulo} className="min-w-0 px-5 py-4">
          <dt className="truncate text-xs text-ink-2">{k.titulo}</dt>
          <dd className="mt-1.5 text-[28px] leading-none font-semibold tracking-tight tabular-nums">
            {k.valor}
          </dd>
          <dd className="mt-2 truncate text-xs text-ink-2">{k.detalle}</dd>
        </div>
      ))}
    </dl>
  )
}

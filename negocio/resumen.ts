import type { NombreHerramienta } from "./herramientas"
import { hora12 } from "@/lib/formato"

export type Resumen = {
  titulo: string
  detalle: string[]
  codigo?: string
  opciones?: string[]
  tono: "exito" | "info" | "alerta" | "error"
}

type Salida = Record<string, unknown> | undefined

const texto = (v: unknown) => (typeof v === "string" ? v : undefined)
const hora12De = (v: unknown) => {
  const h = texto(v)
  return h ? hora12(h) : ""
}

export function resumir(
  herramienta: NombreHerramienta,
  salida: unknown
): Resumen {
  const s = (
    salida && typeof salida === "object" ? salida : undefined
  ) as Salida
  const error = texto(s?.error)
  if (error)
    return { titulo: "Couldn't complete", detalle: [error], tono: "error" }

  switch (herramienta) {
    case "check_availability": {
      const libres = Array.isArray(s?.libres) ? (s.libres as string[]) : []
      return {
        titulo: "Checked the schedule",
        detalle: [
          [texto(s?.servicio), texto(s?.dia)].filter(Boolean).join(" · "),
          libres.length
            ? `${libres.length} open times`
            : "No openings that day",
        ],
        opciones: libres.slice(0, 6).map(hora12),
        tono: "info",
      }
    }
    case "book_appointment":
      return {
        titulo: "Visit booked",
        detalle: [
          texto(s?.servicio) ?? "",
          `${texto(s?.dia) ?? ""} · ${hora12De(s?.hora)}${s?.personas ? ` · ${s.personas} people` : ""}`,
          texto(s?.nombre) ?? "",
        ].filter(Boolean),
        codigo: texto(s?.codigo),
        tono: "exito",
      }
    case "manage_booking": {
      const titulo = s?.cancelada
        ? "Visit cancelled"
        : s?.reprogramada
          ? "Visit rescheduled"
          : "Visit found"
      return {
        titulo,
        detalle: [
          texto(s?.servicio) ?? "",
          `${texto(s?.dia) ?? ""} · ${hora12De(s?.hora)}`,
        ].filter((l) => l.trim() !== "·"),
        codigo: texto(s?.codigo),
        tono: s?.cancelada ? "alerta" : "exito",
      }
    }
    case "search_catalog": {
      const resultados = Array.isArray(s?.resultados)
        ? (s.resultados as { nombre: string }[])
        : []
      return {
        titulo: resultados.length
          ? "Found in the catalog"
          : "Not in the catalog",
        detalle: resultados.length
          ? [resultados.map((r) => r.nombre).join(" · ")]
          : ["Nothing like what they asked for"],
        tono: resultados.length ? "info" : "alerta",
      }
    }
    case "search_knowledge": {
      const resultados = Array.isArray(s?.resultados)
        ? (s.resultados as { tema: string }[])
        : []
      return {
        titulo: resultados.length ? "Business info" : "No information",
        detalle: resultados.length
          ? [resultados.map((r) => r.tema).join(" · ")]
          : ["Not in the business information"],
        tono: resultados.length ? "info" : "alerta",
      }
    }
    case "create_request":
      return {
        titulo: s?.tipo === "presupuesto" ? "Quote requested" : "Order logged",
        detalle: [
          texto(s?.total)
            ? `Total ${texto(s?.total)}`
            : "The team will follow up",
        ],
        codigo: texto(s?.codigo),
        tono: "exito",
      }
    case "handoff_to_human":
      return {
        titulo: "Handed off to the team",
        detalle: ["A person takes over the conversation"],
        tono: "alerta",
      }
  }
}

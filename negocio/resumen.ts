import type { NombreHerramienta } from "./herramientas"

export type Resumen = {
  titulo: string
  detalle: string[]
  codigo?: string
  opciones?: string[]
  tono: "exito" | "info" | "alerta" | "error"
}

type Salida = Record<string, unknown> | undefined

const texto = (v: unknown) => (typeof v === "string" ? v : undefined)

export function resumir(
  herramienta: NombreHerramienta,
  salida: unknown
): Resumen {
  const s = (
    salida && typeof salida === "object" ? salida : undefined
  ) as Salida
  const error = texto(s?.error)
  if (error)
    return { titulo: "No se pudo completar", detalle: [error], tono: "error" }

  switch (herramienta) {
    case "check_availability": {
      const libres = Array.isArray(s?.libres) ? (s.libres as string[]) : []
      return {
        titulo: "Agenda consultada",
        detalle: [
          [texto(s?.servicio), texto(s?.dia)].filter(Boolean).join(" · "),
          libres.length
            ? `${libres.length} horarios libres`
            : "Sin lugar ese día",
        ],
        opciones: libres.slice(0, 6),
        tono: "info",
      }
    }
    case "book_appointment":
      return {
        titulo: "Reserva confirmada",
        detalle: [
          texto(s?.servicio) ?? "",
          `${texto(s?.dia) ?? ""} · ${texto(s?.hora) ?? ""}${s?.personas ? ` · ${s.personas} personas` : ""}`,
          texto(s?.nombre) ?? "",
        ].filter(Boolean),
        codigo: texto(s?.codigo),
        tono: "exito",
      }
    case "manage_booking": {
      const titulo = s?.cancelada
        ? "Reserva cancelada"
        : s?.reprogramada
          ? "Reserva reprogramada"
          : "Reserva encontrada"
      return {
        titulo,
        detalle: [
          texto(s?.servicio) ?? "",
          `${texto(s?.dia) ?? ""} · ${texto(s?.hora) ?? ""}`,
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
          ? "Encontró en el catálogo"
          : "No está en el catálogo",
        detalle: resultados.length
          ? [resultados.map((r) => r.nombre).join(" · ")]
          : ["Nada parecido a lo que pidió"],
        tono: resultados.length ? "info" : "alerta",
      }
    }
    case "search_knowledge": {
      const resultados = Array.isArray(s?.resultados)
        ? (s.resultados as { tema: string }[])
        : []
      return {
        titulo: resultados.length ? "Respuesta del negocio" : "Sin información",
        detalle: resultados.length
          ? [resultados.map((r) => r.tema).join(" · ")]
          : ["No está en la información cargada"],
        tono: resultados.length ? "info" : "alerta",
      }
    }
    case "create_request":
      return {
        titulo:
          s?.tipo === "presupuesto"
            ? "Presupuesto pedido"
            : "Pedido registrado",
        detalle: [
          texto(s?.total) ? `Total ${texto(s?.total)}` : "El equipo lo sigue",
        ],
        codigo: texto(s?.codigo),
        tono: "exito",
      }
    case "handoff_to_human":
      return {
        titulo: "Derivado al equipo",
        detalle: ["Una persona sigue la conversación"],
        tono: "alerta",
      }
  }
}

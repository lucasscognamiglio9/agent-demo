import { isToolUIPart, getToolName, type UIMessage } from "ai"

import { esHerramienta, type NombreHerramienta } from "./herramientas"
import type { Autor, Mensaje } from "./modelo"

type Metadatos = { autor?: Autor }

export type MensajeUI = UIMessage<Metadatos>

export function autorDe(m: MensajeUI): Autor {
  if (m.role === "user") return "cliente"
  return m.metadata?.autor === "equipo" ? "equipo" : "agente"
}

// Cada paso del modelo trae su propio texto: separados, no pegados.
export const textoDe = (m: UIMessage) =>
  m.parts
    .flatMap((p) => (p.type === "text" && p.text.trim() ? [p.text.trim()] : []))
    .join(" ")

export type AccionEnCurso = {
  id: string
  herramienta: NombreHerramienta
  estado: "corriendo" | "lista" | "error"
  salida?: unknown
}

export function accionesDe(m: UIMessage): AccionEnCurso[] {
  return m.parts.flatMap((p) => {
    if (!isToolUIPart(p)) return []
    const nombre = getToolName(p)
    if (!esHerramienta(nombre)) return []
    return [
      {
        id: p.toolCallId,
        herramienta: nombre,
        estado:
          p.state === "output-available"
            ? "lista"
            : p.state === "output-error"
              ? "error"
              : "corriendo",
        salida: p.state === "output-available" ? p.output : undefined,
      },
    ]
  })
}

export function aMensajes(
  mensajes: ReadonlyArray<MensajeUI>,
  cuando: (id: string) => number
): Mensaje[] {
  return mensajes.flatMap((m) => {
    const texto = textoDe(m)
    if (!texto) return []
    return [{ id: m.id, autor: autorDe(m), texto, at: cuando(m.id) }]
  })
}

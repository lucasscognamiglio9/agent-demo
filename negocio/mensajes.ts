import { isToolUIPart, getToolName, type UIMessage } from "ai"

import { esHerramienta, type NombreHerramienta } from "./herramientas"
import type { Autor, Mensaje } from "./modelo"

/** Metadatos que viajan con un mensaje del chat: quién lo escribió de verdad. */
export type Metadatos = { autor?: Autor }

export type MensajeUI = UIMessage<Metadatos>

export function autorDe(m: MensajeUI): Autor {
  if (m.role === "user") return "cliente"
  return m.metadata?.autor === "equipo" ? "equipo" : "agente"
}

export const textoDe = (m: UIMessage) =>
  m.parts
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim()

export type AccionEnCurso = {
  id: string
  herramienta: NombreHerramienta
  estado: "corriendo" | "lista" | "error"
  salida?: unknown
}

/** Las herramientas que aparecen dentro de un mensaje del agente. */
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

/** Pasa los mensajes del chat o de la llamada al formato del panel. */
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

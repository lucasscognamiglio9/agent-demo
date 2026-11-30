import type { NombreHerramienta } from "./herramientas"
import type { Canal } from "./modelo"
import type { Fecha } from "@/lib/tiempo"

export type Datos = Record<string, unknown>

/** Con qué arranca cada guion: el cliente, una fecha abierta y lo que guardaron los pasos anteriores. */
export type Contexto = { nombre: string; fecha: Fecha; datos: Datos }

export type Paso =
  | { cliente: string | ((d: Datos) => string) }
  | { agente: string | ((d: Datos) => string) }
  | {
      accion: NombreHerramienta
      entrada: (c: Contexto) => unknown
      guardar?: string
    }

export type Guion = {
  canal?: Canal
  resuelta?: boolean
  /** Pasa una sola vez en el día: un reclamo no se repite igual con otro cliente. */
  unaVez?: true
  pasos: Paso[]
}

/** El horario libre número `i` que devolvió check_availability, o el último si hay menos. */
export function libre(d: Datos, i: number, clave = "agenda") {
  const libres = (d[clave] as { libres?: string[] } | undefined)?.libres
  return libres?.length ? libres[Math.min(i, libres.length - 1)]! : "10:00"
}

export const reserva = (d: Datos) =>
  (d.reserva ?? {}) as { codigo?: string; hora?: string; dia?: string }

export const solicitud = (d: Datos) =>
  (d.pedido ?? {}) as { codigo?: string; total?: string }

export const pila = (nombre: string) => nombre.split(" ")[0]

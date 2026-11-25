"use client"

import { useSyncExternalStore } from "react"

import { ejecutar } from "./ejecutar"
import { TODAS_LAS_CAPACIDADES, type Capacidad } from "./herramientas"
import { sembrar } from "./historial"
import type { Canal, Conversacion, EstadoNegocio, Mensaje } from "./modelo"

/**
 * El estado del negocio vive en el navegador: el celular y el panel lo comparten,
 * así una reserva hecha por voz aparece en el panel en el mismo instante.
 */

type Oyente = () => void

let estado: EstadoNegocio | null = null
const oyentes = new Set<Oyente>()

function emitir(siguiente: EstadoNegocio) {
  estado = siguiente
  for (const o of oyentes) o()
}

function actual(): EstadoNegocio {
  if (!estado) {
    estado = sembrar({
      ahora: Date.now(),
      reservas: [],
      solicitudes: [],
      acciones: [],
      conversaciones: [],
      capacidades: [...TODAS_LAS_CAPACIDADES],
      secuencia: 4820,
    })
  }
  return estado
}

const suscribir = (o: Oyente) => {
  oyentes.add(o)
  return () => oyentes.delete(o)
}

/** null en el servidor: el estado depende de la hora del navegador. */
export function useNegocio(): EstadoNegocio | null {
  return useSyncExternalStore(suscribir, actual, () => null)
}

export const negocio = {
  leer: actual,

  reloj() {
    emitir({ ...actual(), ahora: Date.now() })
  },

  /** Corre una herramienta y devuelve lo que vuelve al modelo. */
  ejecutar(conversacion: string, nombre: string, entrada: unknown, id: string) {
    const resultado = ejecutar(
      { ...actual(), ahora: Date.now() },
      conversacion,
      nombre,
      entrada,
      id
    )
    emitir(resultado.estado)
    return resultado.salida
  },

  /** Refleja una conversación en vivo (chat o llamada) en el panel. */
  reflejar(
    id: string,
    datos: { canal: Canal; cliente: Conversacion["cliente"]; mensajes: Mensaje[] }
  ) {
    const e = actual()
    const existente = e.conversaciones.find((c) => c.id === id)
    if (!existente && !datos.mensajes.length) return
    const conversacion: Conversacion = existente
      ? { ...existente, mensajes: datos.mensajes }
      : {
          id,
          canal: datos.canal,
          cliente: datos.cliente,
          inicio: datos.mensajes[0]?.at ?? Date.now(),
          mensajes: datos.mensajes,
          control: "agente",
          resuelta: false,
          enVivo: true,
        }
    emitir({
      ...e,
      ahora: Date.now(),
      conversaciones: existente
        ? e.conversaciones.map((c) => (c.id === id ? conversacion : c))
        : [...e.conversaciones, conversacion],
    })
  },

  cambiar(id: string, cambios: Partial<Pick<Conversacion, "control" | "atencion" | "resuelta" | "enVivo">>) {
    const e = actual()
    emitir({
      ...e,
      conversaciones: e.conversaciones.map((c) =>
        c.id === id ? { ...c, ...cambios } : c
      ),
    })
  },

  /** Mensaje escrito por el equipo en una conversación que no está en el celular. */
  agregarMensaje(id: string, mensaje: Mensaje) {
    const e = actual()
    emitir({
      ...e,
      ahora: Date.now(),
      conversaciones: e.conversaciones.map((c) =>
        c.id === id ? { ...c, mensajes: [...c.mensajes, mensaje] } : c
      ),
    })
  },

  tomarControl(id: string) {
    negocio.cambiar(id, { control: "equipo", atencion: undefined })
  },

  devolverControl(id: string) {
    negocio.cambiar(id, { control: "agente" })
  },

  alternarCapacidad(capacidad: Capacidad) {
    const e = actual()
    const activas = e.capacidades.includes(capacidad)
      ? e.capacidades.filter((c) => c !== capacidad)
      : [...e.capacidades, capacidad]
    emitir({ ...e, capacidades: activas })
  },
}

/** Recuerda cuándo se vio cada mensaje por primera vez, para ordenar y medir. */
const vistos = new Map<string, number>()
export function vistoEn(id: string) {
  let at = vistos.get(id)
  if (at === undefined) {
    at = Date.now()
    vistos.set(id, at)
  }
  return at
}

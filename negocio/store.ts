"use client"

import { useSyncExternalStore } from "react"

import { ejecutar } from "./ejecutar"
import { TODAS_LAS_CAPACIDADES, type Capacidad } from "./herramientas"
import { sembrar } from "./historial"
import type { Canal, Conversacion, EstadoNegocio, Mensaje } from "./modelo"
import { esRubro, RUBRO_INICIAL, rubroDe, type RubroId } from "./rubros"

type Oyente = () => void

let estado: EstadoNegocio | null = null
const oyentes = new Set<Oyente>()

function emitir(siguiente: EstadoNegocio) {
  estado = siguiente
  for (const o of oyentes) o()
}

/** Un día de trabajo del rubro, con sus conversaciones de ejemplo. */
function abrir(rubro: RubroId, capacidades: Capacidad[]): EstadoNegocio {
  return sembrar({
    rubro,
    ahora: Date.now(),
    reservas: [],
    solicitudes: [],
    acciones: [],
    conversaciones: [],
    capacidades,
    secuencia: 4820,
  })
}

/** `?rubro=taller` abre la demo en otro rubro. */
function rubroDeLaUrl(): RubroId {
  if (typeof window === "undefined") return RUBRO_INICIAL
  const valor = new URLSearchParams(window.location.search).get("rubro")
  return esRubro(valor) ? valor : RUBRO_INICIAL
}

function actual(): EstadoNegocio {
  estado ??= abrir(rubroDeLaUrl(), [...TODAS_LAS_CAPACIDADES])
  return estado
}

const suscribir = (o: Oyente) => {
  oyentes.add(o)
  return () => oyentes.delete(o)
}

export function useNegocio(): EstadoNegocio | null {
  return useSyncExternalStore(suscribir, actual, () => null)
}

/** El rubro en pantalla. En el servidor, el inicial. */
export function useRubro() {
  return rubroDe(useDelNegocio((e) => e.rubro) ?? RUBRO_INICIAL)
}

export function useDelNegocio<T>(
  elegir: (estado: EstadoNegocio) => T
): T | undefined {
  return useSyncExternalStore(
    suscribir,
    () => elegir(actual()),
    () => undefined
  )
}

export const negocio = {
  leer: actual,

  reloj() {
    emitir({ ...actual(), ahora: Date.now() })
  },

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

  reflejar(
    id: string,
    datos: {
      canal: Canal
      cliente: Conversacion["cliente"]
      mensajes: Mensaje[]
    }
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

  cambiar(
    id: string,
    cambios: Partial<
      Pick<Conversacion, "control" | "atencion" | "resuelta" | "enVivo">
    >
  ) {
    const e = actual()
    emitir({
      ...e,
      conversaciones: e.conversaciones.map((c) =>
        c.id === id ? { ...c, ...cambios } : c
      ),
    })
  },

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

  /** Empieza el día de otro rubro: agenda, pedidos y conversaciones nuevos. */
  cambiarRubro(rubro: RubroId) {
    const e = actual()
    if (e.rubro === rubro) return
    vistos.clear()
    emitir(abrir(rubro, e.capacidades))
    const url = new URL(window.location.href)
    url.searchParams.set("rubro", rubro)
    window.history.replaceState(null, "", url)
  },

  alternarCapacidad(capacidad: Capacidad) {
    const e = actual()
    const activas = e.capacidades.includes(capacidad)
      ? e.capacidades.filter((c) => c !== capacidad)
      : [...e.capacidades, capacidad]
    emitir({ ...e, capacidades: activas })
  },
}

const vistos = new Map<string, number>()
export function vistoEn(id: string) {
  let at = vistos.get(id)
  if (at === undefined) {
    at = Date.now()
    vistos.set(id, at)
  }
  return at
}

import { vozPorMinuto } from "@/lib/precios"
import { fechaEn, horaEn, sumarDias } from "@/lib/tiempo"
import { REGION } from "./config"
import type { Conversacion, EstadoNegocio } from "./modelo"

const duracion = (c: Conversacion) =>
  Math.max(0, (c.mensajes.at(-1)?.at ?? c.inicio) - c.inicio)

/** Las métricas de hoy. Lo que espera al equipo cuenta aunque venga de otro día. */
export function metricas(estado: EstadoNegocio) {
  const hoy = fechaEn(estado.ahora, REGION.zona)
  const todas = estado.conversaciones.filter((c) => c.mensajes.length)
  const conversaciones = todas.filter(
    (c) => fechaEn(c.inicio, REGION.zona) === hoy
  )
  const llamadas = conversaciones.filter((c) => c.canal === "voz")
  const minutosDeVoz = llamadas.reduce((s, c) => s + duracion(c), 0) / 60_000
  return {
    conversaciones: conversaciones.length,
    llamadas: llamadas.length,
    minutosDeVoz,
    llamadaMedia: llamadas.length
      ? (minutosDeVoz * 60_000) / llamadas.length
      : undefined,
    costeDeVoz: minutosDeVoz * vozPorMinuto,
    requierenAtencion: todas.filter(
      (c) => c.atencion && c.control === "agente" && !c.resuelta
    ).length,
  }
}

/** Conversaciones por hora desde el inicio de anteayer hasta la hora actual. */
export function actividad(estado: EstadoNegocio, dias = 3) {
  const HORA = 3_600_000
  const actual = Math.floor(estado.ahora / HORA) * HORA
  const primerDia = sumarDias(fechaEn(estado.ahora, REGION.zona), 1 - dias)
  const conMensajes = estado.conversaciones.filter((c) => c.mensajes.length)
  const horas = []
  for (
    let desde = actual;
    fechaEn(desde, REGION.zona) >= primerDia;
    desde -= HORA
  )
    horas.unshift({
      desde,
      hora: Number(horaEn(desde, REGION.zona).slice(0, 2)),
      fecha: fechaEn(desde, REGION.zona),
      cantidad: conMensajes.filter(
        (c) => c.inicio >= desde && c.inicio < desde + HORA
      ).length,
    })
  return horas
}

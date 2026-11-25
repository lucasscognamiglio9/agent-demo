import { NEGOCIO, type Servicio } from "./config"
import type { Reserva } from "./modelo"
import {
  aMinutos,
  deMinutos,
  diaDeSemana,
  esFecha,
  fechaEn,
  horaEn,
  sumarDias,
  type Fecha,
} from "@/lib/tiempo"

export const servicioPorId = (id: string): Servicio | undefined =>
  NEGOCIO.servicios.find(
    (s) => s.id === id || s.nombre.toLowerCase() === id.toLowerCase()
  )

/** Los servicios por personas usan su propio espacio; el resto comparte el equipo. */
const recursoDe = (s: Servicio) => (s.porPersonas ? "espacio" : "equipo")
const capacidadDe = (s: Servicio) => (s.porPersonas ? 1 : NEGOCIO.capacidad)

export type MotivoCerrado =
  | "fecha-invalida"
  | "pasada"
  | "muy-lejos"
  | "cerrado"
  | "servicio-desconocido"

/** Si el negocio toma reservas ese día, o por qué no. */
export function diaReservable(
  fecha: string,
  ahora: number
): { ok: true; desde: number; hasta: number } | { ok: false; motivo: MotivoCerrado } {
  if (!esFecha(fecha)) return { ok: false, motivo: "fecha-invalida" }
  const hoy = fechaEn(ahora, NEGOCIO.zona)
  if (fecha < hoy) return { ok: false, motivo: "pasada" }
  if (fecha > sumarDias(hoy, NEGOCIO.diasDeAgenda))
    return { ok: false, motivo: "muy-lejos" }
  const horario =
    NEGOCIO.horario[diaDeSemana(fecha) as keyof typeof NEGOCIO.horario]
  if (!horario) return { ok: false, motivo: "cerrado" }
  return { ok: true, desde: aMinutos(horario[0]), hasta: aMinutos(horario[1]) }
}

const seSolapan = (a0: number, a1: number, b0: number, b1: number) =>
  a0 < b1 && b0 < a1

/** Cuántas reservas del mismo recurso pisan ese tramo. */
function ocupacion(
  reservas: ReadonlyArray<Reserva>,
  servicio: Servicio,
  fecha: Fecha,
  inicio: number,
  ignorar?: string
) {
  const fin = inicio + servicio.minutos
  return reservas.filter((r) => {
    if (r.estado !== "confirmada" || r.fecha !== fecha || r.codigo === ignorar)
      return false
    const otro = servicioPorId(r.servicio)
    if (!otro || recursoDe(otro) !== recursoDe(servicio)) return false
    const r0 = aMinutos(r.hora)
    return seSolapan(inicio, fin, r0, r0 + r.minutos)
  }).length
}

/** Horarios libres de un servicio en una fecha, en orden. */
export function horariosLibres(
  reservas: ReadonlyArray<Reserva>,
  servicio: Servicio,
  fecha: string,
  ahora: number,
  ignorar?: string
): { ok: true; libres: string[] } | { ok: false; motivo: MotivoCerrado } {
  const dia = diaReservable(fecha, ahora)
  if (!dia.ok) return dia
  const esHoy = fecha === fechaEn(ahora, NEGOCIO.zona)
  // Hoy solo se ofrece desde la próxima hora en adelante.
  const minimo = esHoy ? aMinutos(horaEn(ahora, NEGOCIO.zona)) + 60 : 0
  const libres: string[] = []
  for (
    let inicio = dia.desde;
    inicio + servicio.minutos <= dia.hasta;
    inicio += NEGOCIO.paso
  ) {
    if (inicio < minimo) continue
    if (
      ocupacion(reservas, servicio, fecha as Fecha, inicio, ignorar) <
      capacidadDe(servicio)
    )
      libres.push(deMinutos(inicio))
  }
  return { ok: true, libres }
}

export const MOTIVOS: Record<MotivoCerrado, string> = {
  "fecha-invalida": "La fecha no es válida.",
  pasada: "Esa fecha ya pasó.",
  "muy-lejos": `La agenda está abierta para los próximos ${NEGOCIO.diasDeAgenda} días.`,
  cerrado: "Ese día el negocio está cerrado.",
  "servicio-desconocido": "Ese servicio no existe.",
}

import { REGION, type Servicio, type Tramo } from "./config"
import { NEGOCIO, servicios } from "./negocio"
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
  servicios(NEGOCIO).find(
    (s) => s.id === id || s.nombre.toLowerCase() === id.toLowerCase()
  )

/** Los tramos de atención de ese día: los del servicio si tiene horario propio, si no los del negocio. */
export const tramosDe = (fecha: Fecha, servicio?: Servicio): Tramo[] =>
  (servicio?.horario ?? NEGOCIO.horario)[
    diaDeSemana(fecha) as keyof typeof NEGOCIO.horario
  ] ?? []

export type MotivoCerrado =
  "fecha-invalida" | "pasada" | "muy-lejos" | "cerrado" | "servicio-desconocido"

export function diaReservable(
  fecha: string,
  ahora: number,
  servicio?: Servicio
): { ok: true; tramos: Tramo[] } | { ok: false; motivo: MotivoCerrado } {
  if (!esFecha(fecha)) return { ok: false, motivo: "fecha-invalida" }
  const hoy = fechaEn(ahora, REGION.zona)
  if (fecha < hoy) return { ok: false, motivo: "pasada" }
  if (fecha > sumarDias(hoy, REGION.diasDeAgenda))
    return { ok: false, motivo: "muy-lejos" }
  const tramos = tramosDe(fecha, servicio)
  if (!tramos.length) return { ok: false, motivo: "cerrado" }
  return { ok: true, tramos }
}

const seSolapan = (a0: number, a1: number, b0: number, b1: number) =>
  a0 < b1 && b0 < a1

/** Cuántas reservas usan el mismo recurso que `servicio` en ese rato. */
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
    if (!otro || otro.recurso !== servicio.recurso) return false
    const r0 = aMinutos(r.hora)
    return seSolapan(inicio, fin, r0, r0 + r.minutos)
  }).length
}

export function horariosLibres(
  reservas: ReadonlyArray<Reserva>,
  servicio: Servicio,
  fecha: string,
  ahora: number,
  ignorar?: string
): { ok: true; libres: string[] } | { ok: false; motivo: MotivoCerrado } {
  const dia = diaReservable(fecha, ahora, servicio)
  if (!dia.ok) return dia
  const esHoy = fecha === fechaEn(ahora, REGION.zona)
  const minimo = esHoy ? aMinutos(horaEn(ahora, REGION.zona)) + 60 : 0
  const capacidad = NEGOCIO.recursos[servicio.recurso] ?? 1
  const libres: string[] = []
  for (const [desde, hasta] of dia.tramos) {
    for (
      let inicio = aMinutos(desde);
      inicio + servicio.minutos <= aMinutos(hasta);
      inicio += NEGOCIO.paso
    ) {
      if (inicio < minimo) continue
      if (
        ocupacion(reservas, servicio, fecha as Fecha, inicio, ignorar) <
        capacidad
      )
        libres.push(deMinutos(inicio))
    }
  }
  return { ok: true, libres }
}

export const MOTIVOS: Record<MotivoCerrado, string> = {
  "fecha-invalida": "La fecha no es válida.",
  pasada: "Esa fecha ya pasó.",
  "muy-lejos": `La agenda está abierta para los próximos ${REGION.diasDeAgenda} días.`,
  cerrado:
    "Ese día no se atiende ese servicio. Ofrecé el siguiente día que abre.",
  "servicio-desconocido":
    "Ese servicio no existe. Usá el id de un servicio de la lista.",
}

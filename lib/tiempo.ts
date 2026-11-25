/** Fechas y horas en la zona del negocio, sin librerías: Intl alcanza. */

export type Fecha = `${number}-${number}-${number}`

const partes = (instante: Date | number, zona: string) => {
  const formato = new Intl.DateTimeFormat("en-CA", {
    timeZone: zona,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  })
  const valores = Object.fromEntries(
    formato.formatToParts(instante).map((p) => [p.type, p.value])
  )
  return valores as Record<
    "year" | "month" | "day" | "hour" | "minute" | "weekday",
    string
  >
}

/** "2026-11-25" en la zona dada. */
export function fechaEn(instante: Date | number, zona: string): Fecha {
  const p = partes(instante, zona)
  return `${p.year}-${p.month}-${p.day}` as Fecha
}

/** "14:30" en la zona dada. */
export function horaEn(instante: Date | number, zona: string): string {
  const p = partes(instante, zona)
  return `${p.hour}:${p.minute}`
}

/** 0 = domingo … 6 = sábado, en la zona dada. */
export function diaDeSemanaEn(instante: Date | number, zona: string): number {
  const dias = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  return dias.indexOf(partes(instante, zona).weekday)
}

/** Suma días a una fecha de calendario. Opera en UTC para no cruzar cambios de hora. */
export function sumarDias(fecha: Fecha, dias: number): Fecha {
  const d = new Date(`${fecha}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10) as Fecha
}

/** Día de la semana de una fecha de calendario (0 = domingo). */
export function diaDeSemana(fecha: Fecha): number {
  return new Date(`${fecha}T12:00:00Z`).getUTCDay()
}

export const aMinutos = (hora: string) => {
  const [h = 0, m = 0] = hora.split(":").map(Number)
  return h * 60 + m
}

export const deMinutos = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`

/** "vie 28 nov" para mostrar. */
export function fechaCorta(fecha: Fecha, idioma = "es-UY"): string {
  return new Intl.DateTimeFormat(idioma, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(`${fecha}T12:00:00Z`))
    .replaceAll(".", "")
}

export const esFecha = (texto: string): texto is Fecha =>
  /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto))

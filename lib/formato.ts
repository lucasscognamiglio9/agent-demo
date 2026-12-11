const relativo = new Intl.RelativeTimeFormat("en-US", {
  numeric: "auto",
  style: "short",
})

export function haceCuanto(at: number, ahora: number) {
  const segundos = Math.round((at - ahora) / 1000)
  if (Math.abs(segundos) < 45) return "now"
  const minutos = Math.round(segundos / 60)
  if (Math.abs(minutos) < 60) return relativo.format(minutos, "minute")
  const horas = Math.round(minutos / 60)
  if (Math.abs(horas) < 24) return relativo.format(horas, "hour")
  return relativo.format(Math.round(horas / 24), "day")
}

export const horaCorta = (at: number) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(at)

const reloj = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
})

/** "14:30" → "2:30 PM". Para las horas que el negocio guarda como texto. */
export function hora12(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number)
  return reloj.format(Date.UTC(2000, 0, 1, h, m))
}

/** 14 → "2 PM". */
export const horaDelDia = (hora: number) =>
  reloj.format(Date.UTC(2000, 0, 1, hora)).replace(":00", "")

export const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()

export const dolares = (monto: number, decimales = 2) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  }).format(monto)

export const minutosYSegundos = (ms: number) => {
  const s = Math.round(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export const entero = (n: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n)

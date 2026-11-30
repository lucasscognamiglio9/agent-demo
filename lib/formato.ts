const relativo = new Intl.RelativeTimeFormat("es-UY", {
  numeric: "auto",
  style: "short",
})

export function haceCuanto(at: number, ahora: number) {
  const segundos = Math.round((at - ahora) / 1000)
  if (Math.abs(segundos) < 45) return "ahora"
  const minutos = Math.round(segundos / 60)
  if (Math.abs(minutos) < 60) return relativo.format(minutos, "minute")
  const horas = Math.round(minutos / 60)
  if (Math.abs(horas) < 24) return relativo.format(horas, "hour")
  return relativo.format(Math.round(horas / 24), "day")
}

export function duracionCorta(ms: number | undefined) {
  if (ms === undefined) return "—"
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 }).format(ms / 1000)} s`
}

export const porcentaje = (valor: number) =>
  new Intl.NumberFormat("es-UY", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(valor)

export const horaCorta = (at: number) =>
  new Intl.DateTimeFormat("es-UY", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(at)

export const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()

export const dolares = (monto: number, decimales = 2) =>
  new Intl.NumberFormat("es-UY", {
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
  new Intl.NumberFormat("es-UY", { maximumFractionDigits: 0 }).format(n)

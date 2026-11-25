const relativo = new Intl.RelativeTimeFormat("es-UY", { numeric: "auto", style: "short" })

/** "hace 3 min", "ahora". */
export function haceCuanto(at: number, ahora: number) {
  const segundos = Math.round((at - ahora) / 1000)
  if (Math.abs(segundos) < 45) return "ahora"
  const minutos = Math.round(segundos / 60)
  if (Math.abs(minutos) < 60) return relativo.format(minutos, "minute")
  return relativo.format(Math.round(minutos / 60), "hour")
}

/** "1,4 s" o "320 ms". */
export function duracionCorta(ms: number | undefined) {
  if (ms === undefined) return "—"
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 }).format(ms / 1000)} s`
}

export const porcentaje = (valor: number) =>
  new Intl.NumberFormat("es-UY", { style: "percent", maximumFractionDigits: 0 }).format(valor)

export const horaCorta = (at: number) =>
  new Intl.DateTimeFormat("es-UY", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at)

export const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase()

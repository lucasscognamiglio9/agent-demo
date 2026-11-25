import type { NombreHerramienta } from "./herramientas"
import type { Conversacion, EstadoNegocio } from "./modelo"

/** Todo lo que muestra el panel sale de acá: nada se escribe a mano en la interfaz. */

const ACCIONES_FINALES: NombreHerramienta[] = [
  "book_appointment",
  "manage_booking",
  "create_request",
]

/** Milisegundos entre el primer mensaje del cliente y la primera respuesta. */
export function primeraRespuesta(c: Conversacion): number | undefined {
  const pregunta = c.mensajes.find((m) => m.autor === "cliente")
  if (!pregunta) return undefined
  const respuesta = c.mensajes.find(
    (m) => m.autor !== "cliente" && m.at >= pregunta.at
  )
  return respuesta ? respuesta.at - pregunta.at : undefined
}

const mediana = (valores: number[]) => {
  if (!valores.length) return undefined
  const orden = [...valores].sort((a, b) => a - b)
  const medio = Math.floor(orden.length / 2)
  return orden.length % 2 ? orden[medio]! : (orden[medio - 1]! + orden[medio]!) / 2
}

export function metricas(estado: EstadoNegocio) {
  const conversaciones = estado.conversaciones.filter((c) => c.mensajes.length)
  const conEquipo = conversaciones.filter(
    (c) => c.control === "equipo" || c.atencion || c.mensajes.some((m) => m.autor === "equipo")
  )
  const tiempos = conversaciones
    .map(primeraRespuesta)
    .filter((t): t is number => t !== undefined)
  const acciones = estado.acciones.filter(
    (a) => a.ok && ACCIONES_FINALES.includes(a.herramienta)
  )
  return {
    conversaciones: conversaciones.length,
    enVivo: conversaciones.filter((c) => c.enVivo).length,
    /** Las que el agente cerró sin que nadie del equipo tuviera que entrar. */
    resueltasPorAgente: conversaciones.length
      ? (conversaciones.length - conEquipo.length) / conversaciones.length
      : 0,
    respuestaMediana: mediana(tiempos),
    accionesFinales: acciones.length,
    reservas: estado.reservas.filter((r) => r.estado === "confirmada").length,
    pedidos: estado.solicitudes.length,
    requierenAtencion: conversaciones.filter(
      (c) => c.atencion && c.control === "agente" && !c.resuelta
    ).length,
  }
}

/** Conversaciones que arrancaron en cada una de las últimas `horas` horas. */
export function porHora(estado: EstadoNegocio, horas = 12) {
  const fin = estado.ahora
  const hora = 3_600_000
  const inicioDeHora = fin - (fin % hora) - (horas - 1) * hora
  return Array.from({ length: horas }, (_, i) => {
    const desde = inicioDeHora + i * hora
    return {
      desde,
      cantidad: estado.conversaciones.filter(
        (c) => c.inicio >= desde && c.inicio < desde + hora
      ).length,
    }
  })
}

export function porCanal(estado: EstadoNegocio) {
  const cuenta = new Map<string, number>()
  for (const c of estado.conversaciones)
    cuenta.set(c.canal, (cuenta.get(c.canal) ?? 0) + 1)
  return [...cuenta.entries()]
    .map(([canal, cantidad]) => ({ canal, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad)
}

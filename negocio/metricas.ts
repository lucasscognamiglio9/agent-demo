import { vozPorMinuto } from "@/lib/precios"
import { fechaEn, horaEn } from "@/lib/tiempo"
import { NEGOCIO } from "./config"
import type { NombreHerramienta } from "./herramientas"
import type { Conversacion, EstadoNegocio } from "./modelo"

const ACCIONES_FINALES: NombreHerramienta[] = ["book_appointment", "manage_booking", "create_request"]

export type Idioma = "es" | "en" | "pt"

const PALABRAS: Record<Idioma, string[]> = {
  es: ["hola", "quiero", "tienen", "necesito", "gracias", "turno", "para", "dónde", "cómo", "qué", "mañana", "buenas"],
  en: ["hi", "hello", "i'd", "i", "my", "the", "to", "you", "thanks", "please", "would", "appointment"],
  pt: ["olá", "oi", "queria", "fazer", "um", "uma", "obrigado", "você", "não", "pedido", "dois", "amanhã"],
}

export function detectarIdioma(texto: string): Idioma {
  const palabras = texto.toLowerCase().split(/[^\p{L}']+/u)
  const puntos = (Object.keys(PALABRAS) as Idioma[]).map((idioma) => ({
    idioma,
    puntos: palabras.filter((p) => PALABRAS[idioma].includes(p)).length,
  }))
  return puntos.reduce((a, b) => (b.puntos > a.puntos ? b : a)).idioma
}

export const idiomaDe = (c: Conversacion) =>
  detectarIdioma(c.mensajes.filter((m) => m.autor === "cliente").map((m) => m.texto).join(" "))

export const duracion = (c: Conversacion) => Math.max(0, (c.mensajes.at(-1)?.at ?? c.inicio) - c.inicio)

export function tiemposDeRespuesta(c: Conversacion) {
  const tiempos = new Map<string, number>()
  let pregunta: number | undefined
  for (const m of c.mensajes) {
    if (m.autor === "cliente") pregunta ??= m.at
    else if (pregunta !== undefined) {
      tiempos.set(m.id, m.at - pregunta)
      pregunta = undefined
    }
  }
  return tiempos
}

export function primeraRespuesta(c: Conversacion): number | undefined {
  return tiemposDeRespuesta(c).values().next().value
}

const media = (valores: number[]) =>
  valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : undefined

export function metricas(estado: EstadoNegocio) {
  const conversaciones = estado.conversaciones.filter((c) => c.mensajes.length)
  const llamadas = conversaciones.filter((c) => c.canal === "voz")
  const conEquipo = conversaciones.filter(
    (c) => c.control === "equipo" || c.atencion || c.mensajes.some((m) => m.autor === "equipo")
  )
  const minutosDeVoz = llamadas.reduce((s, c) => s + duracion(c), 0) / 60_000
  const respuestas = conversaciones.flatMap((c) => [...tiemposDeRespuesta(c).values()])
  return {
    conversaciones: conversaciones.length,
    enVivo: conversaciones.filter((c) => c.enVivo).length,
    resueltasPorAgente: conversaciones.length ? (conversaciones.length - conEquipo.length) / conversaciones.length : 0,
    respuestaMedia: media(respuestas),
    accionesFinales: estado.acciones.filter((a) => a.ok && ACCIONES_FINALES.includes(a.herramienta)).length,
    reservas: estado.reservas.filter((r) => r.estado === "confirmada").length,
    pedidos: estado.solicitudes.length,
    requierenAtencion: conversaciones.filter((c) => c.atencion && c.control === "agente" && !c.resuelta).length,
    llamadas: llamadas.length,
    minutosDeVoz,
    llamadaMedia: llamadas.length ? (minutosDeVoz * 60_000) / llamadas.length : undefined,
    costeDeVoz: minutosDeVoz * vozPorMinuto,
    idiomas: [...new Set(conversaciones.map(idiomaDe))],
  }
}

export function porHoraDeHoy(estado: EstadoNegocio) {
  const hoy = fechaEn(estado.ahora, NEGOCIO.zona)
  const ahora = Number(horaEn(estado.ahora, NEGOCIO.zona).slice(0, 2))
  return Array.from({ length: 24 }, (_, hora) => ({
    hora,
    futura: hora > ahora,
    cantidad: estado.conversaciones.filter(
      (c) =>
        c.mensajes.length &&
        fechaEn(c.inicio, NEGOCIO.zona) === hoy &&
        Number(horaEn(c.inicio, NEGOCIO.zona).slice(0, 2)) === hora
    ).length,
  }))
}

export function porCanal(estado: EstadoNegocio) {
  const cuenta = new Map<string, number>()
  for (const c of estado.conversaciones) cuenta.set(c.canal, (cuenta.get(c.canal) ?? 0) + 1)
  return [...cuenta.entries()].map(([canal, cantidad]) => ({ canal, cantidad })).sort((a, b) => b.cantidad - a.cantidad)
}

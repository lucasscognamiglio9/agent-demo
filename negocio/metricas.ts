import { vozPorMinuto } from "@/lib/precios"
import { fechaEn, horaEn, sumarDias } from "@/lib/tiempo"
import { REGION } from "./config"
import type { NombreHerramienta } from "./herramientas"
import type { Conversacion, EstadoNegocio } from "./modelo"

const ACCIONES_FINALES: NombreHerramienta[] = [
  "book_appointment",
  "manage_booking",
  "create_request",
]

export type Idioma = "es" | "en" | "pt"

const PALABRAS: Record<Idioma, string[]> = {
  es: [
    "hola",
    "quiero",
    "tienen",
    "necesito",
    "gracias",
    "turno",
    "para",
    "dónde",
    "cómo",
    "qué",
    "mañana",
    "buenas",
  ],
  en: [
    "hi",
    "hello",
    "i'd",
    "i",
    "my",
    "the",
    "to",
    "you",
    "thanks",
    "please",
    "would",
    "appointment",
  ],
  pt: [
    "olá",
    "oi",
    "queria",
    "fazer",
    "um",
    "uma",
    "obrigado",
    "você",
    "não",
    "pedido",
    "dois",
    "amanhã",
  ],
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
  detectarIdioma(
    c.mensajes
      .filter((m) => m.autor === "cliente")
      .map((m) => m.texto)
      .join(" ")
  )

export const duracion = (c: Conversacion) =>
  Math.max(0, (c.mensajes.at(-1)?.at ?? c.inicio) - c.inicio)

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
  valores.length
    ? valores.reduce((a, b) => a + b, 0) / valores.length
    : undefined

/** Las métricas de hoy. Lo que espera al equipo cuenta aunque venga de otro día. */
export function metricas(estado: EstadoNegocio) {
  const hoy = fechaEn(estado.ahora, REGION.zona)
  const todas = estado.conversaciones.filter((c) => c.mensajes.length)
  const conversaciones = todas.filter(
    (c) => fechaEn(c.inicio, REGION.zona) === hoy
  )
  const llamadas = conversaciones.filter((c) => c.canal === "voz")
  const conEquipo = conversaciones.filter(
    (c) =>
      c.control === "equipo" ||
      c.atencion ||
      c.mensajes.some((m) => m.autor === "equipo")
  )
  const minutosDeVoz = llamadas.reduce((s, c) => s + duracion(c), 0) / 60_000
  const respuestas = conversaciones.flatMap((c) => [
    ...tiemposDeRespuesta(c).values(),
  ])
  return {
    conversaciones: conversaciones.length,
    enVivo: todas.filter((c) => c.enVivo).length,
    resueltasPorAgente: conversaciones.length
      ? (conversaciones.length - conEquipo.length) / conversaciones.length
      : 0,
    respuestaMedia: media(respuestas),
    accionesFinales: estado.acciones.filter(
      (a) => a.ok && ACCIONES_FINALES.includes(a.herramienta)
    ).length,
    reservas: estado.reservas.filter((r) => r.estado === "confirmada").length,
    pedidos: estado.solicitudes.length,
    requierenAtencion: todas.filter(
      (c) => c.atencion && c.control === "agente" && !c.resuelta
    ).length,
    llamadas: llamadas.length,
    minutosDeVoz,
    llamadaMedia: llamadas.length
      ? (minutosDeVoz * 60_000) / llamadas.length
      : undefined,
    costeDeVoz: minutosDeVoz * vozPorMinuto,
    idiomas: [...new Set(conversaciones.map(idiomaDe))],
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

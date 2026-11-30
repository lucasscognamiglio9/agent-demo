import { gateway } from "@ai-sdk/gateway"
import { google } from "@ai-sdk/google"

export const MODELOS = {
  // El chat va directo a la API de Gemini con su clave gratis; la voz, por AI Gateway.
  texto: process.env.MODELO_TEXTO || "google/gemini-3.5-flash",
  voz: process.env.MODELO_VOZ || "spacexai/grok-voice-3.0",
  vozNombre: process.env.VOZ || "carina",
} as const

/** Lo que el plan gratis de AI Gateway sí sirve, para cuando falta la clave de Gemini. */
const RESPALDO = "google/gemini-2.5-flash"

/**
 * El modelo del chat. Un modelo de Google con GOOGLE_GENERATIVE_AI_API_KEY va directo a la
 * API de Gemini. Sin esa clave, el de Google por defecto pasa a RESPALDO por AI Gateway; un
 * modelo elegido con MODELO_TEXTO va por AI Gateway tal cual.
 */
/** El id del modelo que de verdad atiende el chat, para mostrarlo en el panel. */
export const textoEnUso = () =>
  MODELOS.texto.startsWith("google/") &&
  process.env.GOOGLE_GENERATIVE_AI_API_KEY
    ? MODELOS.texto
    : process.env.MODELO_TEXTO || RESPALDO

export function modeloDeTexto() {
  const [proveedor, ...resto] = MODELOS.texto.split("/")
  if (proveedor === "google" && process.env.GOOGLE_GENERATIVE_AI_API_KEY)
    return google(resto.join("/"))
  return gateway(process.env.MODELO_TEXTO || RESPALDO)
}

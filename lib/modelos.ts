/**
 * Modelos de Grok servidos por Vercel AI Gateway.
 * Los ids vienen de la lista tipada de @ai-sdk/gateway; se pueden cambiar por entorno sin tocar código.
 */
export const MODELOS = {
  texto: process.env.MODELO_TEXTO || "spacexai/grok-4.7",
  voz: process.env.MODELO_VOZ || "spacexai/grok-voice-3.0",
  /** Voz de Grok para la llamada. Las de xAI: eve, ara, rex, sal, leo. */
  vozNombre: process.env.VOZ || "eve",
} as const

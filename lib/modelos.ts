export const MODELOS = {
  // Grok de texto no está en el plan gratis del AI Gateway. Con créditos: MODELO_TEXTO=spacexai/grok-4.7.
  texto: process.env.MODELO_TEXTO || "google/gemini-2.5-flash",
  voz: process.env.MODELO_VOZ || "spacexai/grok-voice-3.0",
  vozNombre: process.env.VOZ || "carina",
} as const

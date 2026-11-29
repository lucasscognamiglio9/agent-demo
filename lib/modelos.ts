export const MODELOS = {
  texto: process.env.MODELO_TEXTO || "spacexai/grok-4.7",
  voz: process.env.MODELO_VOZ || "spacexai/grok-voice-3.0",
  vozNombre: process.env.VOZ || "carina",
} as const

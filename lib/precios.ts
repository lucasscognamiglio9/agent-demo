// Precios de Grok Voice 3.0 en AI Gateway: https://vercel.com/ai-gateway/models/grok-voice-3.0
export const PRECIOS = {
  vozPorHora: 4.8,
  porMensajeDeTexto: 0.004,
  creditosGratisCada30Dias: 5,
} as const

export const vozPorMinuto = PRECIOS.vozPorHora / 60

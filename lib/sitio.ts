/** La URL pública del deploy: la de producción en Vercel, o la local en desarrollo. */
export const URL_DEL_SITIO = new URL(
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000"
)

export const SITIO = {
  nombre: "Agente · Demo",
  descripcion:
    "Un agente de IA que atiende a los clientes de cualquier negocio por chat y por voz, y el panel donde el negocio lo ve en vivo.",
} as const

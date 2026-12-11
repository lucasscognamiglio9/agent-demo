/** La URL pública del deploy: la de producción en Vercel, o la local en desarrollo. */
export const URL_DEL_SITIO = new URL(
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000"
)

export const SITIO = {
  nombre: "AI Agent · Demo",
  descripcion:
    "An AI agent that answers a business's customers over chat and phone, and the dashboard where the business watches it live.",
} as const

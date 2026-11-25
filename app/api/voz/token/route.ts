import { gateway } from "@ai-sdk/gateway"
import { experimental_getRealtimeToolDefinitions as definiciones } from "ai"

import { MODELOS } from "@/lib/modelos"
import { esCapacidad, herramientasDe } from "@/negocio/herramientas"

/**
 * Cambia la clave del Gateway por un secreto de un solo uso para el navegador,
 * y le pasa a la sesión las herramientas de las capacidades activas.
 */
export async function POST(request: Request) {
  const capacidades = (new URL(request.url).searchParams.get("capacidades") ?? "")
    .split(",")
    .filter(esCapacidad)

  try {
    const { token, url } = await gateway.experimental_realtime.getToken({
      model: MODELOS.voz,
    })
    const tools = await definiciones({ tools: herramientasDe(capacidades) })
    return Response.json({ token, url, tools })
  } catch (error) {
    console.error("No se pudo crear la sesión de voz", error)
    return Response.json({ error: "No se pudo crear la sesión de voz" }, { status: 503 })
  }
}

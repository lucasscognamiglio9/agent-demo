import { gateway } from "@ai-sdk/gateway"
import { convertToModelMessages, streamText, type UIMessage } from "ai"

import { MODELOS } from "@/lib/modelos"
import { esCapacidad, herramientasDe } from "@/negocio/herramientas"
import { instrucciones } from "@/negocio/instrucciones"
import { esRubro, RUBRO_INICIAL } from "@/negocio/rubros"

const MAX_MENSAJES = 40
const MAX_CARACTERES = 2_000

export const maxDuration = 30

export async function POST(request: Request) {
  const cuerpo = (await request.json().catch(() => null)) as {
    messages?: UIMessage[]
    capacidades?: unknown[]
    rubro?: unknown
  } | null
  const mensajes = Array.isArray(cuerpo?.messages)
    ? cuerpo.messages.slice(-MAX_MENSAJES)
    : []
  const largo = JSON.stringify(mensajes.at(-1) ?? "").length
  if (!mensajes.length || largo > MAX_CARACTERES * 4)
    return Response.json({ error: "Mensaje inválido" }, { status: 400 })

  const capacidades = (cuerpo?.capacidades ?? []).filter(esCapacidad)

  const resultado = streamText({
    model: gateway(MODELOS.texto),
    instructions: instrucciones({
      rubro: esRubro(cuerpo?.rubro) ? cuerpo.rubro : RUBRO_INICIAL,
      ahora: new Date(),
      capacidades,
      canal: "chat",
    }),
    messages: await convertToModelMessages(mensajes, {
      ignoreIncompleteToolCalls: true,
    }),
    tools: herramientasDe(capacidades),
    maxOutputTokens: 600,
  })

  return resultado.toUIMessageStreamResponse()
}

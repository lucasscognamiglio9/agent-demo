import { CAPACIDADES, herramientas } from "@/negocio/herramientas"
import { NEGOCIO } from "@/negocio/negocio"
import { SITIO, URL_DEL_SITIO } from "@/lib/sitio"

export const dynamic = "force-static"

/** llms.txt (https://llmstxt.org): qué es el sitio y qué puede hacer un agente en él. */
export function GET() {
  const texto = `# ${SITIO.nombre}

> ${SITIO.descripcion}

Es una demo. A la izquierda, el celular de un cliente que escribe o llama al agente. A la derecha, el panel del negocio: conversaciones, agenda, pedidos y qué puede hacer el agente.

## Qué hace el agente

${CAPACIDADES.map((c) => `- ${c.nombre}: ${c.detalle}`).join("\n")}

## Herramientas del agente

${Object.entries(herramientas)
  .map(([nombre, h]) => `- \`${nombre}\`: ${h.description}`)
  .join("\n")}

## Catálogo de ejemplo

${NEGOCIO.categorias.map((c) => `- ${c.nombre}: ${c.servicios.map((s) => s.nombre).join(", ")}`).join("\n")}

## Para agentes en el navegador

Los controles de la página están expuestos con WebMCP (\`navigator.modelContext\`): un agente puede leer el estado y usar los mismos controles que una persona.

## Enlaces

- [La demo](${URL_DEL_SITIO.href})
`
  return new Response(texto, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}

import { CAPACIDADES, herramientas } from "@/negocio/herramientas"
import { NEGOCIO } from "@/negocio/negocio"
import { SITIO, URL_DEL_SITIO } from "@/lib/sitio"

export const dynamic = "force-static"

/** llms.txt (https://llmstxt.org): qué es el sitio y qué puede hacer un agente en él. */
export function GET() {
  const texto = `# ${SITIO.nombre}

> ${SITIO.descripcion}

This is a demo. On the left, a customer's phone that texts or calls the agent. On the right, the business dashboard: conversations, schedule, work orders, and what the agent can do.

## What the agent does

${CAPACIDADES.map((c) => `- ${c.nombre}: ${c.detalle}`).join("\n")}

## Agent tools

${Object.entries(herramientas)
  .map(([nombre, h]) => `- \`${nombre}\`: ${h.description}`)
  .join("\n")}

## Services

${NEGOCIO.categorias.map((c) => `- ${c.nombre}: ${c.servicios.map((s) => s.nombre).join(", ")}`).join("\n")}

## For browser agents

The page's controls are exposed through WebMCP (\`navigator.modelContext\`), so an agent can read the state and use the same controls a person does.

## Links

- [The demo](${URL_DEL_SITIO.href})
`
  return new Response(texto, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}

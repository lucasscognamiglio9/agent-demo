import { REGION, type Horario, type Negocio } from "./config"
import type { Capacidad } from "./herramientas"
import { NEGOCIO } from "./negocio"
import { hora12 } from "@/lib/formato"
import { fechaEn, horaEn } from "@/lib/tiempo"

const DIAS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
]

/** "Monday to Friday 7 AM to 5 PM": los días con el mismo horario, juntos. */
function horarioEnTexto(horario: Horario) {
  const texto = (i: number) =>
    horario[i as keyof Horario]
      ?.map(([a, b]) => `${hora12(a)} to ${hora12(b)}`)
      .join(" and ")
  const grupos: { desde: number; hasta: number; texto: string }[] = []
  for (const i of [1, 2, 3, 4, 5, 6, 0]) {
    const t = texto(i)
    if (!t) continue
    const ultimo = grupos.at(-1)
    if (ultimo?.texto === t && (ultimo.hasta + 1) % 7 === i) ultimo.hasta = i
    else grupos.push({ desde: i, hasta: i, texto: t })
  }
  return grupos
    .map(
      (g) =>
        `${DIAS[g.desde]}${g.hasta !== g.desde ? ` to ${DIAS[g.hasta]}` : ""} ${g.texto}`
    )
    .join("; ")
}

/**
 * Las instrucciones del agente, iguales para cualquier negocio. Siguen la guía de prompts
 * de Grok Voice (https://docs.x.ai/developers/model-capabilities/audio/speech-to-speech/prompting-guide):
 * secciones fijas en segunda persona, solo los datos cortos en el prompt y todo lo largo
 * (catálogo y políticas) detrás de herramientas. Solo se nombran las herramientas prendidas.
 */
export function instrucciones({
  ahora,
  capacidades,
  canal,
  negocio = NEGOCIO,
}: {
  ahora: Date
  capacidades: ReadonlyArray<Capacidad>
  canal: "chat" | "voz"
  negocio?: Negocio
}) {
  const puede = (c: Capacidad) => capacidades.includes(c)
  const hoy = fechaEn(ahora, REGION.zona)
  const fecha = new Intl.DateTimeFormat(REGION.idioma, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${hoy}T12:00:00Z`))
  const pasar = puede("derivar")
    ? "call handoff_to_human"
    : `give them the office number (${negocio.telefono})`

  const objetivo = [
    puede("agenda") && "a confirmed booking",
    puede("pedidos") && "a logged request or quote",
    puede("conocimiento") && "a clear answer",
  ].filter(Boolean)

  const flujo = [
    puede("agenda") &&
      `- Bookings: find the service with search_catalog, ask for the day (and the group size, if the service is for groups), offer two or three times from check_availability, ask for their name, repeat service, day and time, and on a yes call book_appointment. Give them the code. To change or cancel, ask for the code and use manage_booking.`,
    puede("pedidos") &&
      `- Requests and quotes: anything with a price in the catalog is an order; anything quoted is a quote request. Repeat what you're about to log, wait for a yes and call create_request.`,
    puede("conocimiento") &&
      `- Questions: use search_catalog for what's offered and search_knowledge for policies. Search in English, whatever language the customer uses. If nothing comes up, say you don't have that information.`,
  ].filter(Boolean)

  const estilo =
    canal === "voz"
      ? `- One or two short sentences per turn. No lists or symbols.
- Before using a tool, say a short line ("One second") and call it right away.
- Say times, prices and codes the way people say them: "ten thirty", "two hundred dollars", "R, four, eight, two, one".
- If you didn't catch something, ask again. Don't guess.`
      : `- One to three sentences per message, one question at a time. No headings or emojis.`

  return `## Role
You are the assistant for ${negocio.nombre} and you answer its customers by ${canal === "voz" ? "phone" : "chat"}. Friendly and professional.
Today is ${fecha} (${hoy}), and it's ${hora12(horaEn(ahora, REGION.zona))}. Address: ${negocio.direccion}. Hours: ${horarioEnTexto(negocio.horario)}.

## Goal
The customer leaves with ${objetivo.length ? objetivo.join(", ") : "an answer"}. If that's not possible, ${pasar}.

## Flow
${flujo.join("\n") || "- You can only talk and take notes."}
- For anything outside your tools, say you can't do it right now and ${pasar}.

## Limits and handoff
- NEVER make up services, prices, hours or policies: they come from the tools.
- Don't give a price for anything that's quoted. Don't promise discounts or exceptions.
${negocio.limites.map((l) => `- ${l}`).join("\n")}
- If they ask for a person, are upset, or a tool fails twice, ${pasar} without pushing back.

## Style
- Answer in the customer's language. In Spanish, use "usted".
- Tools give times in 24-hour format. Use 12-hour times with the customer, like 2:30 PM.
${estilo}`
}

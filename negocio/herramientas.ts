import { tool } from "ai"
import { z } from "zod"

const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .describe("Date as YYYY-MM-DD")
const hora = z
  .string()
  .regex(/^\d{2}:\d{2}$/)
  .describe("Time as HH:MM, 24-hour")

export const esquemas = {
  check_availability: z.object({
    servicio: z.string().describe("Service id, from the service list"),
    fecha,
    personas: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("How many people, for services booked for a group"),
  }),
  book_appointment: z.object({
    servicio: z.string().describe("Service id, from the service list"),
    fecha,
    hora,
    nombre: z.string().min(2).describe("Name of the person booking"),
    contacto: z
      .string()
      .optional()
      .describe("Phone or email, if they gave one"),
    personas: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("How many people, for group services"),
    nota: z
      .string()
      .optional()
      .describe(
        "What the team needs to know, in English: the problem, the site, access details"
      ),
  }),
  manage_booking: z.object({
    codigo: z.string().describe("Booking code, for example R-4821"),
    accion: z.enum(["consultar", "cancelar", "reprogramar"]),
    fecha: fecha.optional().describe("New date, only to reschedule"),
    hora: hora.optional().describe("New time, only to reschedule"),
  }),
  search_catalog: z.object({
    consulta: z
      .string()
      .describe(
        "What the customer is looking for, in English. Empty to list everything offered"
      ),
  }),
  search_knowledge: z.object({
    consulta: z
      .string()
      .describe("The customer's question in a few English words"),
  }),
  create_request: z.object({
    tipo: z
      .enum(["pedido", "presupuesto"])
      .describe(
        "pedido: catalog products. presupuesto: something that is quoted"
      ),
    detalle: z
      .string()
      .describe(
        "What they need, in English, with quantities, dates and the details they gave"
      ),
    productos: z
      .array(z.object({ id: z.string(), cantidad: z.number().int().min(1) }))
      .optional()
      .describe("Orders only: catalog ids and quantities"),
    nombre: z.string().min(2),
    contacto: z.string().optional(),
  }),
  handoff_to_human: z.object({
    motivo: z
      .string()
      .describe("What's going on, in one English line, for the team"),
  }),
}

export const herramientas = {
  check_availability: tool({
    description:
      'Returns the open times for a service on a date. Call it before offering any time. On a call, first say something short like "One second, let me check".',
    inputSchema: esquemas.check_availability,
  }),
  book_appointment: tool({
    description:
      "Books a time that check_availability returned as open. Call it only after the customer confirmed the service, day, time and their name.",
    inputSchema: esquemas.book_appointment,
  }),
  manage_booking: tool({
    description:
      "Looks up, cancels or reschedules a booking by its code. Confirm with the customer before cancelling or changing. To change, check open times first.",
    inputSchema: esquemas.manage_booking,
  }),
  search_catalog: tool({
    description:
      "Searches the business catalog for services and products that match what the customer wants. Returns id, description, duration, price and whether it is booked for groups. Call it before naming, offering, booking or quoting anything.",
    inputSchema: esquemas.search_catalog,
  }),
  search_knowledge: tool({
    description:
      "Searches the business policies: hours, location, service area, cancellations and other common questions.",
    inputSchema: esquemas.search_knowledge,
  }),
  create_request: tool({
    description:
      "Logs an order or a quote request for the team to follow up. First repeat what will be logged and wait for the customer's yes.",
    inputSchema: esquemas.create_request,
  }),
  handoff_to_human: tool({
    description:
      "Alerts the team so a person takes over the conversation. Call it as soon as a reason to hand off comes up, without pushing back first.",
    inputSchema: esquemas.handoff_to_human,
  }),
}

type Herramientas = typeof herramientas
export type NombreHerramienta = keyof Herramientas
export type EntradaDe<N extends NombreHerramienta> = z.infer<
  (typeof esquemas)[N]
>

export const CAPACIDADES = [
  {
    id: "agenda",
    nombre: "Book service visits",
    detalle: "Checks the real schedule and books without double-booking crews",
    herramientas: [
      "search_catalog",
      "check_availability",
      "book_appointment",
      "manage_booking",
    ],
  },
  {
    id: "conocimiento",
    nombre: "Answer questions",
    detalle: "From the business information, nothing made up",
    herramientas: ["search_catalog", "search_knowledge"],
  },
  {
    id: "pedidos",
    nombre: "Take quote requests",
    detalle: "Logs them so the team can follow up",
    herramientas: ["search_catalog", "create_request"],
  },
  {
    id: "derivar",
    nombre: "Hand off to a person",
    detalle: "When the customer asks, or it's urgent or complicated",
    herramientas: ["handoff_to_human"],
  },
] as const satisfies ReadonlyArray<{
  id: string
  nombre: string
  detalle: string
  herramientas: ReadonlyArray<NombreHerramienta>
}>

export type Capacidad = (typeof CAPACIDADES)[number]["id"]

export const TODAS_LAS_CAPACIDADES = CAPACIDADES.map((c) => c.id)

export const esCapacidad = (valor: unknown): valor is Capacidad =>
  CAPACIDADES.some((c) => c.id === valor)

export function herramientasDe(activas: ReadonlyArray<Capacidad>) {
  const nombres = new Set<NombreHerramienta>(
    CAPACIDADES.filter((c) => activas.includes(c.id)).flatMap(
      (c) => c.herramientas
    )
  )
  return Object.fromEntries(
    Object.entries(herramientas).filter(([n]) =>
      nombres.has(n as NombreHerramienta)
    )
  ) as Partial<Herramientas>
}

export const esHerramienta = (nombre: string): nombre is NombreHerramienta =>
  nombre in herramientas

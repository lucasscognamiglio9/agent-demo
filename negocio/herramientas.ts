import { tool } from "ai"
import { z } from "zod"

const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .describe("Fecha en formato AAAA-MM-DD")
const hora = z
  .string()
  .regex(/^\d{2}:\d{2}$/)
  .describe("Hora en formato HH:MM, 24 horas")

export const esquemas = {
  check_availability: z.object({
    servicio: z.string().describe("Id del servicio, de la lista de servicios"),
    fecha,
    personas: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe(
        "Cuántas personas, en los servicios que se reservan para un grupo"
      ),
  }),
  book_appointment: z.object({
    servicio: z.string().describe("Id del servicio, de la lista de servicios"),
    fecha,
    hora,
    nombre: z.string().min(2).describe("Nombre de quien reserva"),
    contacto: z.string().optional().describe("Teléfono o email, si lo dio"),
    personas: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("Cuántas personas, en los servicios para un grupo"),
    nota: z
      .string()
      .optional()
      .describe(
        "Lo que el equipo tiene que saber: el modelo del auto, una alergia, un síntoma"
      ),
  }),
  manage_booking: z.object({
    codigo: z.string().describe("Código de la reserva, por ejemplo R-4821"),
    accion: z.enum(["consultar", "cancelar", "reprogramar"]),
    fecha: fecha.optional().describe("Nueva fecha, solo para reprogramar"),
    hora: hora.optional().describe("Nueva hora, solo para reprogramar"),
  }),
  search_catalog: z.object({
    consulta: z
      .string()
      .describe(
        "Lo que busca el cliente, en sus palabras. Vacío para ver todo lo que se ofrece"
      ),
  }),
  search_knowledge: z.object({
    consulta: z.string().describe("La pregunta del cliente, en pocas palabras"),
  }),
  create_request: z.object({
    tipo: z
      .enum(["pedido", "presupuesto"])
      .describe(
        "pedido: productos del catálogo. presupuesto: algo que se cotiza"
      ),
    detalle: z
      .string()
      .describe("Qué pide, con cantidades, fechas y los datos que dio"),
    productos: z
      .array(z.object({ id: z.string(), cantidad: z.number().int().min(1) }))
      .optional()
      .describe("Solo en pedidos: ids del catálogo y cantidades"),
    nombre: z.string().min(2),
    contacto: z.string().optional(),
  }),
  handoff_to_human: z.object({
    motivo: z.string().describe("Qué pasa, en una línea, para el equipo"),
  }),
}

export const herramientas = {
  check_availability: tool({
    description:
      'Devuelve los horarios libres de un servicio en una fecha. Llamala antes de ofrecer cualquier horario. En una llamada, antes decí algo corto como "Dame un segundo que me fijo".',
    inputSchema: esquemas.check_availability,
  }),
  book_appointment: tool({
    description:
      "Reserva un horario que check_availability devolvió libre. Llamala solo después de que el cliente confirmó el servicio, el día, la hora y su nombre.",
    inputSchema: esquemas.book_appointment,
  }),
  manage_booking: tool({
    description:
      "Consulta, cancela o cambia una reserva por su código. Para cancelar o cambiar, confirmá con el cliente antes. Para cambiar, primero consultá horarios libres.",
    inputSchema: esquemas.manage_booking,
  }),
  search_catalog: tool({
    description:
      "Busca en el catálogo del negocio los servicios y productos que coinciden con lo que pide el cliente. Devuelve id, descripción, duración, precio y si se reserva para grupos. Llamala antes de nombrar, ofrecer, reservar o cotizar cualquier cosa.",
    inputSchema: esquemas.search_catalog,
  }),
  search_knowledge: tool({
    description:
      "Busca en las políticas del negocio: horarios, pagos, cancelaciones, envíos, garantías y otras preguntas frecuentes.",
    inputSchema: esquemas.search_knowledge,
  }),
  create_request: tool({
    description:
      "Registra un pedido de productos o un pedido de presupuesto para que el equipo lo siga. Antes, repetí lo que se va a registrar y esperá el sí del cliente.",
    inputSchema: esquemas.create_request,
  }),
  handoff_to_human: tool({
    description:
      "Avisa al equipo para que una persona siga la conversación. Llamala en cuanto se cumpla un motivo para derivar, sin insistir antes.",
    inputSchema: esquemas.handoff_to_human,
  }),
}

export type Herramientas = typeof herramientas
export type NombreHerramienta = keyof Herramientas
export type EntradaDe<N extends NombreHerramienta> = z.infer<
  (typeof esquemas)[N]
>

export const CAPACIDADES = [
  {
    id: "agenda",
    nombre: "Agendar turnos y reservas",
    detalle: "Consulta la agenda real y reserva sin superponer horarios",
    herramientas: [
      "search_catalog",
      "check_availability",
      "book_appointment",
      "manage_booking",
    ],
  },
  {
    id: "conocimiento",
    nombre: "Responder preguntas",
    detalle: "Con la información del negocio, sin inventar",
    herramientas: ["search_catalog", "search_knowledge"],
  },
  {
    id: "pedidos",
    nombre: "Tomar pedidos y presupuestos",
    detalle: "Los deja registrados para que el equipo los siga",
    herramientas: ["search_catalog", "create_request"],
  },
  {
    id: "derivar",
    nombre: "Derivar a una persona",
    detalle: "Cuando el cliente lo pide o algo se complica",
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

export const ETIQUETAS: Record<NombreHerramienta, string> = {
  check_availability: "Consultó la agenda",
  book_appointment: "Confirmó una reserva",
  manage_booking: "Gestionó una reserva",
  search_catalog: "Buscó en el catálogo",
  search_knowledge: "Buscó en la información",
  create_request: "Registró un pedido",
  handoff_to_human: "Derivó al equipo",
}

export const esHerramienta = (nombre: string): nombre is NombreHerramienta =>
  nombre in herramientas

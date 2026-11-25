import { tool } from "ai"
import { z } from "zod"

/**
 * Las acciones que el agente puede tomar. Se definen una sola vez y las usan el chat
 * (AI SDK) y la llamada (realtime). No tienen `execute`: corren en el navegador contra
 * el estado del negocio, así el celular y el panel ven el mismo resultado al instante.
 */
const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .describe("Fecha en formato AAAA-MM-DD")
const hora = z
  .string()
  .regex(/^\d{2}:\d{2}$/)
  .describe("Hora en formato HH:MM, 24 horas")

/** Esquemas de entrada: los ve el modelo y con ellos se valida antes de ejecutar. */
export const esquemas = {
  check_availability: z.object({
    servicio: z.string().describe("Id del servicio"),
    fecha,
    personas: z
      .number()
      .int()
      .min(1)
      .optional()
      .describe("Solo para servicios por personas"),
  }),
  book_appointment: z.object({
    servicio: z.string().describe("Id del servicio"),
    fecha,
    hora,
    nombre: z.string().min(2).describe("Nombre de quien reserva"),
    contacto: z.string().optional().describe("Teléfono o email, si lo dio"),
    personas: z.number().int().min(1).optional(),
    nota: z.string().optional(),
  }),
  manage_booking: z.object({
    codigo: z.string(),
    accion: z.enum(["consultar", "cancelar", "reprogramar"]),
    fecha: fecha.optional(),
    hora: hora.optional(),
  }),
  search_knowledge: z.object({ consulta: z.string() }),
  create_request: z.object({
    tipo: z.enum(["pedido", "presupuesto", "consulta"]),
    detalle: z.string().describe("Qué pide, con cantidades si las hay"),
    productos: z
      .array(z.object({ id: z.string(), cantidad: z.number().int().min(1) }))
      .optional()
      .describe("Ids del catálogo, si el pedido es de productos"),
    nombre: z.string().min(2),
    contacto: z.string().optional(),
  }),
  handoff_to_human: z.object({ motivo: z.string() }),
}

export const herramientas = {
  check_availability: tool({
    description:
      "Lista los horarios libres de un servicio para una fecha. Usala antes de ofrecer o confirmar un horario.",
    inputSchema: esquemas.check_availability,
  }),
  book_appointment: tool({
    description:
      "Confirma un turno o una reserva. Solo con un horario que check_availability dio como libre y con el nombre del cliente.",
    inputSchema: esquemas.book_appointment,
  }),
  manage_booking: tool({
    description:
      "Consulta, cancela o cambia una reserva existente por su código (por ejemplo R-4821).",
    inputSchema: esquemas.manage_booking,
  }),
  search_knowledge: tool({
    description:
      "Busca en la información del negocio: horarios, ubicación, pagos, cancelaciones, envíos. Usala antes de responder sobre el negocio.",
    inputSchema: esquemas.search_knowledge,
  }),
  create_request: tool({
    description:
      "Registra un pedido, un presupuesto o una consulta para que el equipo lo siga.",
    inputSchema: esquemas.create_request,
  }),
  handoff_to_human: tool({
    description:
      "Pasa la conversación a una persona del equipo. Usala si el cliente lo pide, si está molesto o si no podés resolverlo.",
    inputSchema: esquemas.handoff_to_human,
  }),
}

export type Herramientas = typeof herramientas
export type NombreHerramienta = keyof Herramientas
export type EntradaDe<N extends NombreHerramienta> = z.infer<(typeof esquemas)[N]>

export const CAPACIDADES = [
  {
    id: "agenda",
    nombre: "Agendar turnos y reservas",
    detalle: "Ve la agenda real y confirma sin doble reserva",
    herramientas: ["check_availability", "book_appointment", "manage_booking"],
  },
  {
    id: "conocimiento",
    nombre: "Responder preguntas",
    detalle: "Solo con la información del negocio",
    herramientas: ["search_knowledge"],
  },
  {
    id: "pedidos",
    nombre: "Tomar pedidos y presupuestos",
    detalle: "Deja todo registrado para el equipo",
    herramientas: ["create_request"],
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

/** Solo las herramientas de las capacidades activas. */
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

/** Cómo se lee cada acción en la interfaz. */
export const ETIQUETAS: Record<NombreHerramienta, string> = {
  check_availability: "Consultó la agenda",
  book_appointment: "Confirmó una reserva",
  manage_booking: "Gestionó una reserva",
  search_knowledge: "Buscó en la información",
  create_request: "Registró un pedido",
  handoff_to_human: "Derivó al equipo",
}

export const esHerramienta = (nombre: string): nombre is NombreHerramienta =>
  nombre in herramientas

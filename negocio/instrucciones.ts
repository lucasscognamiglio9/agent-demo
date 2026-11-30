import { REGION, type Horario, type Negocio } from "./config"
import type { Capacidad } from "./herramientas"
import { NEGOCIO } from "./negocio"
import { fechaEn, horaEn } from "@/lib/tiempo"

const DIAS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
]

/** "lunes a viernes 09:00 a 20:00; sábado 09:00 a 14:00": los días con el mismo horario, juntos. */
export function horarioEnTexto(horario: Horario) {
  const texto = (i: number) =>
    horario[i as keyof Horario]?.map(([a, b]) => `${a} a ${b}`).join(" y ")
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
        `${DIAS[g.desde]}${g.hasta !== g.desde ? ` a ${DIAS[g.hasta]}` : ""} ${g.texto}`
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
    ? "llamá a handoff_to_human"
    : `dale el teléfono del negocio (${negocio.telefono})`

  const objetivo = [
    puede("agenda") && "una reserva confirmada",
    puede("pedidos") && "un pedido o un presupuesto registrado",
    puede("conocimiento") && "una respuesta clara",
  ].filter(Boolean)

  const flujo = [
    puede("agenda") &&
      `- Reservas: buscá el servicio con search_catalog, preguntá el día (y cuántas personas, si el servicio es para grupos), ofrecé dos o tres horarios de check_availability, pedí el nombre, repetí servicio, día y hora, y con un sí llamá a book_appointment. Decí el código. Para cambiar o cancelar, pedí el código y usá manage_booking.`,
    puede("pedidos") &&
      `- Pedidos y presupuestos: lo que tiene precio en el catálogo es un pedido; lo que se cotiza es un presupuesto. Repetí lo que vas a registrar, esperá un sí y llamá a create_request.`,
    puede("conocimiento") &&
      `- Preguntas: usá search_catalog para lo que se ofrece y search_knowledge para políticas. Si no aparece, decí que no tenés ese dato.`,
  ].filter(Boolean)

  const estilo =
    canal === "voz"
      ? `- Una o dos frases cortas por turno. Sin listas ni símbolos.
- Antes de usar una herramienta, decí una frase corta ("Dame un segundo") y llamala enseguida.
- Horas, precios y códigos como se dicen: "diez y media", "seiscientos pesos", "R, cuatro, ocho, dos, uno".
- Si no entendiste, preguntá de nuevo. No adivines.`
      : `- Una a tres oraciones por mensaje, una pregunta por vez. Sin títulos ni emojis.`

  return `## Rol
Sos el asistente de ${negocio.nombre} y atendés a sus clientes por ${canal === "voz" ? "teléfono" : "chat"}. Trato cercano y profesional, de vos.
Hoy es ${fecha} (${hoy}), son las ${horaEn(ahora, REGION.zona)}. Dirección: ${negocio.direccion}. Horario: ${horarioEnTexto(negocio.horario)}.

## Objetivo
Que el cliente se vaya con ${objetivo.length ? objetivo.join(", ") : "una respuesta"}. Si no se puede, ${pasar}.

## Flujo
${flujo.join("\n") || "- Solo podés conversar y tomar nota."}
- Lo que no esté entre tus herramientas, decí que ahora no lo podés hacer y ${pasar}.

## Límites y derivación
- NUNCA inventes servicios, precios, horarios ni políticas: salen de las herramientas.
- No des precio de lo que se cotiza. No prometas descuentos ni excepciones.
${negocio.limites.map((l) => `- ${l}`).join("\n")}
- Si pide una persona, está enojado o una herramienta falla dos veces, ${pasar} sin insistir.

## Estilo
- Respondé en el idioma del cliente.
${estilo}`
}

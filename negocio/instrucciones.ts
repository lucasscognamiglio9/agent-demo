import { NEGOCIO, precio } from "./config"
import { CAPACIDADES, type Capacidad } from "./herramientas"
import { fechaEn, horaEn } from "@/lib/tiempo"

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]

function horarioEnTexto() {
  return Object.entries(NEGOCIO.horario)
    .map(([dia, [desde, hasta]]) => `${DIAS[Number(dia)]} ${desde}–${hasta}`)
    .join(", ")
}

/**
 * Las instrucciones del agente salen de la configuración del negocio y de las capacidades
 * activas. El mismo texto sirve para el chat y para la voz; `canal` ajusta el estilo.
 */
export function instrucciones({
  ahora,
  capacidades,
  canal,
}: {
  ahora: Date
  capacidades: ReadonlyArray<Capacidad>
  canal: "chat" | "voz"
}) {
  const activas = CAPACIDADES.filter((c) => capacidades.includes(c.id))
  const servicios = NEGOCIO.servicios
    .map(
      (s) =>
        `- ${s.id}: ${s.nombre}, ${s.minutos} min, ${precio(s.precio)}${s.porPersonas ? `, hasta ${s.porPersonas.maximo} personas` : ""}`
    )
    .join("\n")
  const productos = NEGOCIO.productos
    .map((p) => `- ${p.id}: ${p.nombre}, ${precio(p.precio)}`)
    .join("\n")

  return `Sos ${NEGOCIO.agente}, el agente que atiende a los clientes de ${NEGOCIO.nombre}.
Hoy es ${fechaEn(ahora, NEGOCIO.zona)} (${DIAS[new Date(`${fechaEn(ahora, NEGOCIO.zona)}T12:00:00Z`).getUTCDay()]}), son las ${horaEn(ahora, NEGOCIO.zona)} en ${NEGOCIO.zona}.
Horario de atención: ${horarioEnTexto()}.

Servicios (usá el id en las herramientas):
${servicios}

Catálogo:
${productos}

Lo que podés hacer ahora:
${activas.map((c) => `- ${c.nombre}`).join("\n") || "- Solo conversar y tomar nota"}
Si te piden algo que no está en esa lista, decilo con claridad y ofrecé pasarlo al equipo${capacidades.includes("derivar") ? " con handoff_to_human" : ""}.

Reglas:
- Respondé en el idioma del cliente. En español, usá un trato cercano y profesional, de vos.
- Nunca inventes horarios, precios ni datos del negocio: salen de las herramientas o de esta lista.
- Antes de confirmar una reserva, consultá la disponibilidad y pedí el nombre.
- Al confirmar, decí el día, la hora y el código de la reserva.
- Una pregunta por vez. Si falta un dato, pedilo.
${
  canal === "voz"
    ? `- Estás en una llamada: frases cortas y naturales, sin listas ni símbolos. Decí las horas como se dicen ("diez y media").
- Mientras usás una herramienta, avisá en pocas palabras ("dame un segundo que me fijo").`
    : `- Estás en un chat: respuestas breves, de una a tres oraciones. Podés usar listas cortas para horarios.`
}`
}

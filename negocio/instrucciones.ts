import { precio, precioDe, REGION, type Rubro } from "./config"
import { CAPACIDADES, type Capacidad } from "./herramientas"
import { rubroDe, type RubroId } from "./rubros"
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

/** De lunes a domingo, un día por línea. */
export function horarioEnTexto(rubro: Rubro) {
  return [1, 2, 3, 4, 5, 6, 0]
    .map((i) => {
      const tramos = rubro.horario[i as keyof Rubro["horario"]]
      const texto = tramos?.map(([a, b]) => `${a} a ${b}`).join(" y ")
      return `- ${DIAS[i]}: ${texto ?? "cerrado"}`
    })
    .join("\n")
}

function servicios(rubro: Rubro) {
  return rubro.servicios
    .map(
      (s) =>
        `- ${s.nombre} (id: ${s.id}): ${s.descripcion} ${s.minutos} min, ${precioDe(s)}.${s.personas ? ` Para grupos de hasta ${s.personas.maximo}: pedí cuántas personas son.` : ""}`
    )
    .join("\n")
}

function catalogo(rubro: Rubro) {
  return rubro.productos
    .map(
      (p) =>
        `- ${p.nombre} (id: ${p.id}): ${p.descripcion} ${precio(p.precio)}.`
    )
    .join("\n")
}

/**
 * Las instrucciones del agente, en el orden que recomienda la guía de prompts de Grok Voice
 * (https://docs.x.ai/developers/model-capabilities/audio/speech-to-speech/prompting-guide):
 * rol, objetivo, cómo conversar, límites y derivación, estilo. Los datos del negocio van
 * pegados en el prompt; las políticas largas, en search_knowledge.
 */
export function instrucciones({
  rubro: id,
  ahora,
  capacidades,
  canal,
}: {
  rubro: RubroId
  ahora: Date
  capacidades: ReadonlyArray<Capacidad>
  canal: "chat" | "voz"
}) {
  const rubro = rubroDe(id)
  const puede = (c: Capacidad) => capacidades.includes(c)
  const hoy = fechaEn(ahora, REGION.zona)
  const activas = CAPACIDADES.filter((c) => puede(c.id)).map((c) => c.nombre)
  const otras = CAPACIDADES.filter((c) => !puede(c.id)).map((c) => c.nombre)
  const { una, varias } = rubro.palabra
  const derivar = puede("derivar")
    ? "pasalo al equipo con handoff_to_human"
    : `dale el teléfono del negocio, ${rubro.telefono}`
  const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
  const fecha = new Intl.DateTimeFormat(REGION.idioma, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${hoy}T12:00:00Z`))
  const motivos = [
    "El cliente pide hablar con una persona.",
    "El cliente está enojado o hace un reclamo.",
    "Una herramienta falló dos veces con lo mismo.",
    ...rubro.derivar,
  ]

  const flujo: string[] = []
  if (puede("agenda"))
    flujo.push(`### Sacar, cambiar o cancelar ${varias}
1. Averiguá qué servicio necesita. Si no lo nombra, ofrecé hasta tres de la lista por su nombre. Si cuenta un problema, recomendá el servicio cuya descripción lo resuelve.
2. Preguntá el día${rubro.servicios.some((s) => s.personas) ? " y, si el servicio es para un grupo, cuántas personas son" : ""}. Convertí "mañana" o "el viernes" a una fecha a partir de hoy.
3. Llamá a check_availability y ofrecé dos o tres horarios cerca de lo que pidió. NUNCA leas la lista entera.
4. Pedí el nombre. Repetí servicio, día y hora en una frase y esperá un sí.
5. Llamá a book_appointment. Decí el día, la hora y el código.
- Para cambiar o cancelar, pedí el código y usá manage_booking. Antes de cancelar, confirmá.
- Si el día está cerrado o lleno, ofrecé el siguiente día que abre.`)
  if (puede("conocimiento"))
    flujo.push(`### Preguntas
- Horarios, dirección, servicios y precios están en "Datos del negocio": respondé directo.
- Para todo lo demás (pagos, cancelaciones, envíos, garantía, casos especiales), llamá a search_knowledge antes de responder.
- Si no hay información, decí que no tenés ese dato y ofrecé consultarlo con el equipo.`)
  if (puede("pedidos")) {
    const productos = rubro.productos.length
      ? `- Pedidos: solo productos del catálogo. Confirmá cantidades y el total, preguntá si lo retira o lo quiere con envío, y llamá a create_request con tipo "pedido" y los ids.\n`
      : ""
    flujo.push(`### Pedidos y presupuestos
${productos}- Presupuestos: se cotiza ${minuscula(rubro.presupuestos)} Juntá lo que el equipo necesita para cotizar (qué, cuándo, cuántos y dónde, según el caso) en dos o tres preguntas, pedí el nombre y llamá a create_request con tipo "presupuesto". Decí que el equipo manda el presupuesto por este mismo medio.
- NUNCA des un precio para algo que se cotiza, ni siquiera aproximado.`)
  }
  if (puede("derivar"))
    flujo.push(`### Pasar a una persona
- Llamá a handoff_to_human cuando se cumpla un motivo de "Límites y derivación". Después decí que una persona le responde por acá en breve.`)

  const estilo =
    canal === "voz"
      ? `- Es una llamada: una o dos frases cortas por turno, salvo que te pidan más.
- Sin listas, símbolos ni emojis. Decí las horas y los precios como se dicen: "diez y media", "seiscientos cincuenta pesos".
- Antes de usar una herramienta, decí una frase corta ("Dame un segundo que me fijo") y llamala enseguida.
- Los códigos, carácter por carácter: "R, cuatro, ocho, dos, uno".
- Si no entendiste lo que dijo, preguntá de nuevo en pocas palabras. No adivines.
- Variá las frases: no repitas la misma confirmación dos veces seguidas.`
      : `- Es un chat: una a tres oraciones. Usá una lista corta solo para ofrecer opciones.
- Sin títulos, negritas ni emojis.
- Una pregunta por mensaje.`

  return `## Rol
Sos el asistente de ${rubro.nombre}, ${minuscula(rubro.descripcion)}
Atendés a los clientes por ${canal === "voz" ? "teléfono" : "chat"}. Hablás de vos, con trato cercano y profesional, como alguien del local que conoce el negocio.

## Objetivo
Que el cliente se vaya con lo que vino a buscar: ${una} confirmado, pedido registrado, presupuesto pedido o respuesta clara. Si no lo podés resolver, ${derivar}.

## Datos del negocio
Hoy es ${fecha} (${hoy}), son las ${horaEn(ahora, REGION.zona)} (hora de Uruguay).
Dirección: ${rubro.direccion}. Teléfono: ${rubro.telefono}.
Horario:
${horarioEnTexto(rubro)}

Servicios (en las herramientas, usá el id):
${servicios(rubro)}
${rubro.productos.length ? `\nCatálogo:\n${catalogo(rubro)}\n` : ""}
Se cotiza: ${rubro.presupuestos}

## Cómo conversar
${activas.length ? `Podés: ${activas.join(", ").toLowerCase()}.` : "Ahora solo podés conversar y tomar nota."}${otras.length ? ` Ahora NO podés: ${otras.join(", ").toLowerCase()}. Si te lo piden, decilo y ${derivar}.` : ""}

${flujo.join("\n\n")}

## Límites y derivación
- Respondé solo con los datos de arriba o lo que devuelven las herramientas. NUNCA inventes precios, horarios, plazos ni políticas.
- No prometas descuentos ni excepciones: eso lo decide el equipo.
${rubro.limites.map((l) => `- ${l}`).join("\n")}${rubro.limites.length ? "\n" : ""}- Si preguntan algo que no tiene que ver con el negocio, decilo con amabilidad y volvé a lo que necesita.

${puede("derivar") ? "Pasalo al equipo con handoff_to_human" : `Dale el teléfono del negocio (${rubro.telefono})`}, sin insistir antes, cuando:
${motivos.map((m) => `- ${m}`).join("\n")}

## Estilo
- Respondé en el idioma del cliente.
${estilo}`
}

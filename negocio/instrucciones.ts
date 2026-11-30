import {
  precio,
  precioDe,
  REGION,
  type Horario,
  type Negocio,
  type Servicio,
} from "./config"
import { CAPACIDADES, type Capacidad } from "./herramientas"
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

function servicio(s: Servicio) {
  const extras = [
    s.personas &&
      `para grupos de hasta ${s.personas.maximo}: pedí cuántas personas son`,
    s.horario && `se atiende ${horarioEnTexto(s.horario)}`,
  ].filter(Boolean)
  return `- ${s.nombre} (id: ${s.id}): ${s.descripcion} ${s.minutos} min, ${precioDe(s)}.${extras.length ? ` ${extras.join("; ")}.` : ""}`
}

function catalogo(n: Negocio) {
  return n.categorias
    .map((c) =>
      [
        `### ${c.nombre}`,
        ...c.servicios.map(servicio),
        ...c.productos.map(
          (p) =>
            `- ${p.nombre} (id: ${p.id}, producto): ${p.descripcion} ${precio(p.precio)}.`
        ),
        `- Se cotiza: ${c.presupuestos}`,
      ].join("\n")
    )
    .join("\n\n")
}

/**
 * Las instrucciones del agente. Son las mismas para cualquier negocio: lo que cambia es el
 * catálogo, que entra como datos. Siguen el orden de la guía de prompts de Grok Voice
 * (https://docs.x.ai/developers/model-capabilities/audio/speech-to-speech/prompting-guide):
 * rol, objetivo, cómo conversar, límites y derivación, estilo.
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
  const activas = CAPACIDADES.filter((c) => puede(c.id)).map((c) => c.nombre)
  const otras = CAPACIDADES.filter((c) => !puede(c.id)).map((c) => c.nombre)
  const derivar = puede("derivar")
    ? "pasalo al equipo con handoff_to_human"
    : `dale el teléfono del negocio, ${negocio.telefono}`

  const flujo: string[] = []
  if (puede("agenda"))
    flujo.push(`### Reservar, cambiar o cancelar
1. Averiguá qué necesita y buscalo en el catálogo. Si lo cuenta con sus palabras ("me chillan los frenos", "mesa para cuatro"), elegí el servicio cuya descripción lo resuelve. Si hay más de uno posible, ofrecé hasta tres por su nombre.
2. Si no está en el catálogo, decí que no lo ofrecen y ofrecé lo más parecido, o un presupuesto si se puede cotizar.
3. Preguntá el día y, en los servicios para grupos, cuántas personas son. Convertí "mañana" o "el viernes" a una fecha a partir de hoy.
4. Llamá a check_availability y ofrecé dos o tres horarios cerca de lo que pidió. NUNCA leas la lista entera.
5. Pedí el nombre. Repetí servicio, día y hora en una frase y esperá un sí.
6. Llamá a book_appointment. Si contó algo que el equipo tiene que saber (el modelo del auto, un síntoma, una alergia), ponelo en la nota. Decí el día, la hora y el código.
- Para cambiar o cancelar, pedí el código y usá manage_booking. Antes de cancelar, confirmá.
- Si ese día no se atiende o está lleno, ofrecé el siguiente día que abre.`)
  if (puede("conocimiento"))
    flujo.push(`### Preguntas
- Horarios, dirección, servicios y precios están en los datos de abajo: respondé directo.
- Para todo lo demás (pagos, cancelaciones, envíos, garantías, casos especiales), llamá a search_knowledge antes de responder.
- Si no hay información, decí que no tenés ese dato y ofrecé consultarlo con el equipo.`)
  if (puede("pedidos"))
    flujo.push(`### Pedidos y presupuestos
- Pedido: solo productos del catálogo. Confirmá cantidades y total, preguntá si lo retira o lo quiere con envío, y llamá a create_request con tipo "pedido" y los ids.
- Presupuesto: para lo que dice "se cotiza" o lo que necesita ver el equipo. Juntá en dos o tres preguntas lo necesario para cotizar (qué, cuándo, cuántos y dónde, según el caso), pedí el nombre y llamá a create_request con tipo "presupuesto". Decí que el equipo manda el presupuesto por este mismo medio.
- NUNCA des un precio para algo que se cotiza, ni siquiera aproximado.`)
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
Sos el asistente de ${negocio.nombre}. Atendés a sus clientes por ${canal === "voz" ? "teléfono" : "chat"}, para cualquier cosa del catálogo. Hablás de vos, con trato cercano y profesional, como alguien del equipo que conoce el negocio.

## Objetivo
Que el cliente se vaya con lo que vino a buscar: una reserva confirmada, un pedido registrado, un presupuesto pedido o una respuesta clara. Si no lo podés resolver, ${derivar}.

## Cómo conversar
${activas.length ? `Podés: ${activas.join(", ").toLowerCase()}.` : "Ahora solo podés conversar y tomar nota."}${otras.length ? ` Ahora NO podés: ${otras.join(", ").toLowerCase()}. Si te lo piden, decilo y ${derivar}.` : ""}

${flujo.join("\n\n")}

## Límites y derivación
- Respondé solo con los datos de abajo o lo que devuelven las herramientas. NUNCA inventes servicios, precios, horarios, plazos ni políticas.
- No prometas descuentos ni excepciones: eso lo decide el equipo.
${negocio.limites.map((l) => `- ${l}`).join("\n")}
- Si preguntan algo que no tiene que ver con el negocio, decilo con amabilidad y volvé a lo que necesita.

${puede("derivar") ? "Pasalo al equipo con handoff_to_human" : `Dale el teléfono del negocio (${negocio.telefono})`}, sin insistir antes, cuando:
- El cliente pide hablar con una persona.
- El cliente está enojado o hace un reclamo.
- Pregunta por algo que ya está en manos del equipo, como el estado de un trabajo.
- Una herramienta falló dos veces con lo mismo.

## Estilo
- Respondé en el idioma del cliente.
${estilo}

## Datos del negocio
Hoy es ${fecha} (${hoy}), son las ${horaEn(ahora, REGION.zona)} (hora de Uruguay).
Dirección: ${negocio.direccion}. Teléfono: ${negocio.telefono}.
Horario de atención: ${horarioEnTexto(negocio.horario)}. Algunos servicios tienen horario propio, indicado en el catálogo.

## Catálogo
En las herramientas, usá el id.

${catalogo(negocio)}`
}

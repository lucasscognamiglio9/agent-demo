import { NEGOCIO } from "./config"
import { ejecutar } from "./ejecutar"
import type { Canal, Conversacion, EstadoNegocio, Mensaje } from "./modelo"
import { fechaEn, sumarDias, type Fecha } from "@/lib/tiempo"

function aleatorio(semilla: number) {
  let a = semilla
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NOMBRES = [
  "Martina Silva",
  "Joaquín Pereira",
  "Valentina Rodríguez",
  "Santiago Fernández",
  "Lucía Gómez",
  "Mateo Martínez",
  "Sofía López",
  "Tomás González",
  "Camila Díaz",
  "Facundo Sosa",
  "Agustina Romero",
  "Nicolás Álvarez",
  "Florencia Torres",
  "Bruno Castro",
  "Julieta Méndez",
  "Ignacio Núñez",
  "Carolina Ramos",
  "Diego Acosta",
  "Paula Cabrera",
  "Federico Suárez",
  "Micaela Ruiz",
  "Gonzalo Herrera",
]

type Paso =
  | { cliente: string }
  | { agente: string | ((r: Record<string, unknown>) => string) }
  | {
      accion: string
      entrada: (ctx: Contexto) => unknown
      guardar?: string
    }

type Contexto = {
  nombre: string
  fecha: Fecha
  datos: Record<string, unknown>
}

type Guion = { canal?: Canal; resuelta?: boolean; pasos: Paso[] }

const hora = (libres: unknown, indice: number) =>
  Array.isArray(libres)
    ? (libres[Math.min(indice, libres.length - 1)] as string)
    : "10:00"

const GUIONES: Guion[] = [
  {
    canal: "voz",
    pasos: [
      {
        cliente:
          "Hi! I'd like to move my appointment to later this week, mornings if possible.",
      },
      {
        accion: "check_availability",
        entrada: (c) => ({ servicio: "estandar", fecha: c.datos.jueves }),
        guardar: "agenda",
      },
      {
        agente: (d) =>
          `Sure. I've got Thursday at ${hora((d.agenda as { libres?: string[] })?.libres, 0)} or ${hora((d.agenda as { libres?: string[] })?.libres, 2)}. Which works better?`,
      },
      { cliente: "The first one, under {nombre}." },
      {
        accion: "book_appointment",
        entrada: (c) => ({
          servicio: "estandar",
          fecha: c.datos.jueves,
          hora: hora((c.datos.agenda as { libres?: string[] })?.libres, 0),
          nombre: c.nombre,
        }),
        guardar: "reserva",
      },
      {
        agente: (d) =>
          `Done. You're booked for ${(d.reserva as { hora?: string })?.hora} on Thursday. Your code is ${(d.reserva as { codigo?: string })?.codigo}.`,
      },
    ],
  },
  {
    canal: "voz",
    pasos: [
      { cliente: "Olá, queria fazer um pedido de dois gift cards." },
      {
        accion: "create_request",
        entrada: (c) => ({
          tipo: "pedido",
          detalle: "2 gift cards",
          productos: [{ id: "gift", cantidad: 2 }],
          nombre: c.nombre,
        }),
        guardar: "pedido",
      },
      {
        agente: (d) =>
          `Perfeito! Registrei o pedido ${(d.pedido as { codigo?: string })?.codigo}, total ${(d.pedido as { total?: string })?.total}. Pode retirar na loja hoje.`,
      },
    ],
  },
  {
    pasos: [
      { cliente: "Hola! ¿Tienen lugar para un turno estándar mañana?" },
      {
        accion: "check_availability",
        entrada: (c) => ({ servicio: "estandar", fecha: c.fecha }),
        guardar: "agenda",
      },
      {
        agente: (d) =>
          `¡Hola! Sí, mañana tengo ${hora((d.agenda as { libres?: string[] })?.libres, 2)}, ${hora((d.agenda as { libres?: string[] })?.libres, 5)} y ${hora((d.agenda as { libres?: string[] })?.libres, 9)}. ¿Cuál te queda mejor?`,
      },
      { cliente: "El segundo. A nombre de {nombre}" },
      {
        accion: "book_appointment",
        entrada: (c) => ({
          servicio: "estandar",
          fecha: c.fecha,
          hora: hora((c.datos.agenda as { libres?: string[] })?.libres, 5),
          nombre: c.nombre,
        }),
        guardar: "reserva",
      },
      {
        agente: (d) =>
          `Listo, ${String((d.reserva as { nombre?: string })?.nombre).split(" ")[0]}. Quedó para el ${(d.reserva as { dia?: string })?.dia} a las ${(d.reserva as { hora?: string })?.hora}. Tu código es ${(d.reserva as { codigo?: string })?.codigo}.`,
      },
    ],
  },
  {
    pasos: [
      { cliente: "¿Hasta qué hora abren el sábado?" },
      {
        accion: "search_knowledge",
        entrada: () => ({ consulta: "horario sábado" }),
      },
      {
        agente:
          "Los sábados atendemos de 10 a 14. ¿Querés que te reserve un lugar?",
      },
      { cliente: "No, gracias. Paso directo." },
      { agente: "¡Perfecto! Te esperamos." },
    ],
  },
  {
    pasos: [
      { cliente: "Buenas, ¿aceptan tarjeta en cuotas?" },
      {
        accion: "search_knowledge",
        entrada: () => ({ consulta: "pago con tarjeta en cuotas" }),
      },
      {
        agente:
          "Sí: débito, crédito hasta 3 cuotas sin recargo, transferencia y efectivo. Si necesitás factura con RUT, la hacemos.",
      },
    ],
  },
  {
    canal: "instagram",
    pasos: [
      { cliente: "Hola! Quiero {pedido}" },
      {
        accion: "create_request",
        entrada: (c) => ({
          tipo: "pedido",
          detalle: String(c.datos.pedidoTexto),
          productos: [c.datos.pedidoItem],
          nombre: c.nombre,
        }),
        guardar: "pedido",
      },
      {
        agente: (d) =>
          `¡Genial! Registré tu pedido ${(d.pedido as { codigo?: string })?.codigo} por ${(d.pedido as { total?: string })?.total}. Lo podés retirar en el local o te lo enviamos sin costo.`,
      },
      { cliente: "Lo retiro, gracias!" },
      { agente: "Te lo dejamos listo. ¡Gracias!" },
    ],
  },
  {
    canal: "voz",
    pasos: [
      {
        cliente:
          "Hola, quería reservar para un grupo de ocho personas el viernes.",
      },
      {
        accion: "check_availability",
        entrada: (c) => ({
          servicio: "grupo",
          fecha: c.datos.viernes,
          personas: 8,
        }),
        guardar: "agenda",
      },
      {
        agente: (d) =>
          `Claro. El viernes tengo a las ${hora((d.agenda as { libres?: string[] })?.libres, 1)} o a las ${hora((d.agenda as { libres?: string[] })?.libres, 4)}. ¿Qué preferís?`,
      },
      { cliente: "La primera. A nombre de {nombre}." },
      {
        accion: "book_appointment",
        entrada: (c) => ({
          servicio: "grupo",
          fecha: c.datos.viernes,
          hora: hora((c.datos.agenda as { libres?: string[] })?.libres, 1),
          nombre: c.nombre,
          personas: 8,
        }),
        guardar: "reserva",
      },
      {
        agente: (d) =>
          `Listo, quedó la reserva para ocho el ${(d.reserva as { dia?: string })?.dia}. El código es ${(d.reserva as { codigo?: string })?.codigo}.`,
      },
    ],
  },
  {
    resuelta: false,
    pasos: [
      { cliente: "Hola, me cobraron dos veces y necesito hablar con alguien" },
      {
        accion: "handoff_to_human",
        entrada: () => ({
          motivo: "Cobro duplicado, pide hablar con una persona",
        }),
      },
      {
        agente:
          "Entiendo, perdón por la molestia. Ya le avisé al equipo y una persona te responde por acá en unos minutos.",
      },
    ],
  },
  {
    canal: "web",
    pasos: [
      { cliente: "¿Dónde están ubicados? ¿Hay estacionamiento?" },
      {
        accion: "search_knowledge",
        entrada: () => ({ consulta: "dirección estacionamiento" }),
      },
      {
        agente:
          "Estamos en Av. Principal 1234, planta baja. Hay estacionamiento gratis en la puerta y el local es accesible.",
      },
    ],
  },
  {
    pasos: [
      {
        cliente:
          "Necesito un presupuesto para un servicio a domicilio todas las semanas",
      },
      {
        accion: "create_request",
        entrada: (c) => ({
          tipo: "presupuesto",
          detalle: "Visita a domicilio semanal",
          nombre: c.nombre,
        }),
        guardar: "pedido",
      },
      {
        agente: (d) =>
          `Perfecto, dejé registrado el presupuesto ${(d.pedido as { codigo?: string })?.codigo}. El equipo te lo manda hoy por acá.`,
      },
    ],
  },
  {
    canal: "voz",
    pasos: [
      { cliente: "Hola, ¿tienen turno extendido para hoy?" },
      {
        accion: "check_availability",
        entrada: (c) => ({ servicio: "extendido", fecha: c.datos.hoy }),
        guardar: "agenda",
      },
      {
        agente: (d) =>
          (d.agenda as { libres?: string[] })?.libres?.length
            ? `Sí, me queda a las ${hora((d.agenda as { libres?: string[] })?.libres, 0)}. ¿Te lo reservo?`
            : "Para hoy ya no me queda lugar. ¿Te sirve mañana?",
      },
      { cliente: "Dale, mañana a primera hora." },
      {
        accion: "book_appointment",
        entrada: (c) => ({
          servicio: "extendido",
          fecha: c.fecha,
          hora: "09:00",
          nombre: c.nombre,
        }),
        guardar: "reserva",
      },
      {
        agente: (d) =>
          (d.reserva as { codigo?: string })?.codigo
            ? `Hecho, mañana a las nueve. Tu código es ${(d.reserva as { codigo?: string })?.codigo}.`
            : "Ese horario se ocupó recién. ¿Te ofrezco otro?",
      },
    ],
  },
  {
    canal: "web",
    pasos: [
      { cliente: "Es mi primera vez, ¿cómo funciona?" },
      {
        accion: "search_knowledge",
        entrada: () => ({ consulta: "primera vez cómo funciona" }),
      },
      {
        agente:
          "¡Qué bueno que nos escribas! La consulta inicial es gratis y dura 30 minutos: vemos qué necesitás y te recomendamos el servicio. ¿Querés agendarla?",
      },
      { cliente: "Sí, ¿el jueves?" },
      {
        accion: "check_availability",
        entrada: (c) => ({ servicio: "consulta", fecha: c.datos.jueves }),
        guardar: "agenda",
      },
      {
        agente: (d) =>
          `El jueves tengo ${hora((d.agenda as { libres?: string[] })?.libres, 0)}, ${hora((d.agenda as { libres?: string[] })?.libres, 3)} o ${hora((d.agenda as { libres?: string[] })?.libres, 7)}.`,
      },
    ],
    resuelta: false,
  },
]

const CANALES: Canal[] = [
  "whatsapp",
  "whatsapp",
  "whatsapp",
  "instagram",
  "web",
  "voz",
]

function contactoPara(canal: Canal, nombre: string, r: () => number) {
  if (canal === "instagram")
    return `@${nombre.split(" ")[0]!.toLowerCase()}.${Math.floor(r() * 90 + 10)}`
  if (canal === "web")
    return `${nombre.split(" ")[0]!.toLowerCase()}@correo.com`
  return `+598 9${Math.floor(r() * 9 + 1)} ${Math.floor(r() * 900 + 100)} ${Math.floor(r() * 900 + 100)}`
}

function proximo(hoy: Fecha, dia: number) {
  for (let i = 1; i <= 7; i++) {
    const f = sumarDias(hoy, i)
    if (new Date(`${f}T12:00:00Z`).getUTCDay() === dia) return f
  }
  return sumarDias(hoy, 1)
}

function proximoAbierto(hoy: Fecha) {
  for (let i = 1; i <= 7; i++) {
    const f = sumarDias(hoy, i)
    const dia = new Date(
      `${f}T12:00:00Z`
    ).getUTCDay() as keyof typeof NEGOCIO.horario
    if (NEGOCIO.horario[dia]) return f
  }
  return sumarDias(hoy, 1)
}

export function sembrar(
  estado: EstadoNegocio,
  cantidad = 34,
  semilla = 11
): EstadoNegocio {
  const r = aleatorio(semilla)
  const ahora = estado.ahora
  const hoy = fechaEn(ahora, NEGOCIO.zona)
  let actual = estado
  const inicios = Array.from({ length: cantidad }, () => {
    const pico = r() < 0.55 ? 0.35 : 0.75
    const x = Math.min(
      0.98,
      Math.max(0.02, pico + (r() + r() + r() - 1.5) * 0.25)
    )
    return ahora - (1 - x) * 11 * 3_600_000
  }).sort((a, b) => a - b)

  const orden = GUIONES.map((_, i) => i).sort(() => r() - 0.5)
  const PEDIDOS = [
    { texto: "2 gift cards para regalar", item: { id: "gift", cantidad: 2 } },
    { texto: "el pack de 5 turnos", item: { id: "pack-5", cantidad: 1 } },
    { texto: "un kit de inicio", item: { id: "kit", cantidad: 1 } },
    { texto: "3 gift cards", item: { id: "gift", cantidad: 3 } },
  ]

  inicios.forEach((inicio, i) => {
    const guion = GUIONES[orden[i % orden.length]!]!
    const pedido = PEDIDOS[Math.floor(r() * PEDIDOS.length)]!
    const canal = guion.canal ?? CANALES[Math.floor(r() * CANALES.length)]!
    const nombre = NOMBRES[Math.floor(r() * NOMBRES.length)]!
    const id = `h-${i}`
    const ctx: Contexto = {
      nombre,
      fecha: proximoAbierto(sumarDias(hoy, Math.floor(r() * 4))),
      datos: {
        hoy,
        viernes: proximo(hoy, 5),
        jueves: proximo(hoy, 4),
        pedidoTexto: pedido.texto,
        pedidoItem: pedido.item,
      },
    }
    const conversacion: Conversacion = {
      id,
      canal,
      cliente: { nombre, contacto: contactoPara(canal, nombre, r) },
      inicio,
      mensajes: [],
      control: "agente",
      resuelta: guion.resuelta ?? true,
    }
    actual = {
      ...actual,
      conversaciones: [...actual.conversaciones, conversacion],
    }
    let t = inicio
    const mensajes: Mensaje[] = []
    guion.pasos.forEach((paso, j) => {
      if ("cliente" in paso) {
        t += j === 0 ? 0 : 8_000 + r() * 50_000
        mensajes.push({
          id: `${id}-${j}`,
          autor: "cliente",
          texto: paso.cliente
            .replace("{nombre}", nombre)
            .replace("{pedido}", pedido.texto),
          at: t,
        })
      } else if ("accion" in paso) {
        t += 400 + r() * 900
        const resultado = ejecutar(
          { ...actual, ahora: t },
          id,
          paso.accion,
          paso.entrada(ctx),
          `${id}-a${j}`
        )
        actual = { ...resultado.estado, ahora: estado.ahora }
        if (paso.guardar) ctx.datos[paso.guardar] = resultado.salida
      } else {
        t += 700 + r() * 2_200
        const texto =
          typeof paso.agente === "function"
            ? paso.agente(ctx.datos)
            : paso.agente
        mensajes.push({ id: `${id}-${j}`, autor: "agente", texto, at: t })
      }
    })
    actual = {
      ...actual,
      conversaciones: actual.conversaciones.map((c) =>
        c.id === id ? { ...c, mensajes } : c
      ),
    }
  })
  return actual
}

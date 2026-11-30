import type { Rubro } from "../config"
import { libre, reserva, solicitud } from "../guion"

export const ODONTOLOGIA: Rubro = {
  id: "odontologia",
  etiqueta: "Consultorio",
  nombre: "Consultorio Dental Prado",
  descripcion:
    "Consultorio odontológico en el Prado: controles, limpiezas, urgencias y tratamientos.",
  direccion: "Av. Agraciada 3610, Prado",
  telefono: "2336 8150",
  palabra: { una: "turno", varias: "turnos" },
  horario: {
    1: [["09:00", "19:00"]],
    2: [["09:00", "19:00"]],
    3: [["09:00", "19:00"]],
    4: [["09:00", "19:00"]],
    5: [["09:00", "17:00"]],
  },
  paso: 30,
  recursos: { sillon: 2 },
  servicios: [
    {
      id: "consulta",
      nombre: "Consulta y control",
      descripcion:
        "Revisión completa con el odontólogo. Es el primer paso para cualquier tratamiento.",
      minutos: 30,
      precio: 1500,
      recurso: "sillon",
    },
    {
      id: "limpieza",
      nombre: "Limpieza",
      descripcion:
        "Limpieza y pulido, sin anestesia. Se recomienda cada 6 meses.",
      minutos: 60,
      precio: 2200,
      recurso: "sillon",
    },
    {
      id: "urgencia",
      nombre: "Urgencia",
      descripcion:
        "Para dolor, un diente roto o una pieza que se salió. Se atiende en el día.",
      minutos: 30,
      precio: 1900,
      recurso: "sillon",
    },
    {
      id: "blanqueamiento",
      nombre: "Blanqueamiento",
      descripcion: "En consultorio, una sesión. Requiere una consulta previa.",
      minutos: 90,
      precio: 9500,
      recurso: "sillon",
    },
  ],
  productos: [],
  presupuestos:
    "Tratamientos: ortodoncia, implantes, coronas y endodoncia. Se cotizan después de una consulta.",
  conocimiento: [
    {
      tema: "Horarios",
      claves: ["horario", "abren", "cierran", "sábado", "viernes"],
      texto:
        "Lunes a jueves de 9 a 19 y viernes de 9 a 17. Fines de semana, cerrado.",
    },
    {
      tema: "Ubicación",
      claves: ["dónde", "donde", "dirección", "llegar", "accesible"],
      texto: "Av. Agraciada 3610, en el Prado, planta baja y con rampa.",
    },
    {
      tema: "Mutualistas y seguros",
      claves: ["mutualista", "seguro", "cobertura", "convenio", "reintegro"],
      texto:
        "Somos particulares. Te damos la factura para que pidas el reintegro a tu seguro si lo cubre.",
    },
    {
      tema: "Pagos",
      claves: ["pago", "pagar", "tarjeta", "cuotas", "financiación"],
      texto:
        "Débito, crédito y transferencia. Los tratamientos largos se pagan en hasta 10 cuotas sin recargo.",
    },
    {
      tema: "Cancelar o cambiar",
      claves: ["cancelar", "cambiar", "reprogramar", "no puedo"],
      texto:
        "Avisá con 24 horas de anticipación para cancelar o cambiar el turno.",
    },
    {
      tema: "Niños",
      claves: ["niño", "niña", "hijo", "hija", "chico", "pediatr"],
      texto: "Atendemos niños desde los 4 años, con la consulta y control.",
    },
  ],
  limites: [
    "No diagnostiques ni recomiendes medicación: eso lo hace el odontólogo en la consulta.",
    "No des precios de tratamientos: se cotizan después de una consulta.",
    "Si hay hinchazón en la cara, fiebre, sangrado que no para o un golpe fuerte, ofrecé el primer turno de urgencia del día. Si cuesta respirar o tragar, decí que vaya ya a una emergencia médica.",
  ],
  derivar: [],
  ejemplos: [
    {
      icono: "agenda",
      titulo: "Sacar un turno",
      pregunta: "Quiero hacerme una limpieza la semana que viene",
    },
    {
      icono: "persona",
      titulo: "Tengo una urgencia",
      pregunta: "Me duele mucho una muela, ¿me pueden ver hoy?",
    },
    {
      icono: "presupuesto",
      titulo: "Presupuesto de tratamiento",
      pregunta: "¿Cuánto sale la ortodoncia invisible?",
    },
    {
      icono: "consulta",
      titulo: "Seguros",
      pregunta: "¿Trabajan con mi seguro médico?",
    },
    {
      icono: "agenda",
      titulo: "Control para mi hija",
      pregunta: "Quiero un control para mi hija de 7 años",
    },
    {
      icono: "consulta",
      titulo: "Blanqueamiento",
      pregunta: "¿Cuánto sale el blanqueamiento?",
    },
    {
      icono: "presupuesto",
      titulo: "Implantes",
      pregunta: "Necesito un presupuesto para un implante",
    },
    {
      icono: "agenda",
      titulo: "Cambiar mi turno",
      pregunta: "Tengo un turno y lo quiero cambiar",
    },
  ],
  pedidos: [],
  guiones: [
    {
      pasos: [
        { cliente: "Hola, quiero hacerme una limpieza la semana que viene" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "limpieza", fecha: c.datos.jueves }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `¡Hola! El jueves tengo a las ${libre(d, 2)}, ${libre(d, 6)} o ${libre(d, 12)}. ¿Te sirve alguno?`,
        },
        { cliente: (d) => `${libre(d, 6)} está bien. Soy {nombre}` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "limpieza",
            fecha: c.datos.jueves,
            hora: libre(c.datos, 6),
            nombre: c.nombre,
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo, limpieza el ${reserva(d).dia} a las ${reserva(d).hora}. Tu código es ${reserva(d).codigo}. Si no podés venir, avisanos con 24 horas.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hola, me duele mucho una muela desde anoche" },
        {
          agente:
            "Uf, lo siento. ¿Tenés la cara hinchada o fiebre? Así veo qué tan rápido tenés que venir.",
        },
        { cliente: "No, solo dolor" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "urgencia", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Te puedo ver a las ${libre(d, 0)} como urgencia. ¿Te lo reservo?`,
        },
        { cliente: "Sí, por favor. {nombre}" },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "urgencia",
            fecha: c.fecha,
            hora: libre(c.datos, 0),
            nombre: c.nombre,
            nota: "Dolor de muela desde anoche, sin hinchazón ni fiebre",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo, a las ${reserva(d).hora}. Tu código es ${reserva(d).codigo}. Si se te hincha la cara antes, avisanos.`,
        },
      ],
    },
    {
      unaVez: true,
      canal: "instagram",
      pasos: [
        { cliente: "¿Cuánto sale la ortodoncia invisible?" },
        {
          agente:
            "Depende de cada caso, por eso se cotiza después de una consulta de $ 1.500. ¿Querés que deje registrado el pedido de presupuesto y agendamos la consulta?",
        },
        { cliente: "Sí, dale" },
        {
          accion: "create_request",
          entrada: (c) => ({
            tipo: "presupuesto",
            detalle: "Ortodoncia invisible, quiere saber el precio",
            nombre: c.nombre,
          }),
          guardar: "pedido",
        },
        {
          agente: (d) =>
            `Hecho, pedido ${solicitud(d).codigo}. ¿Qué día te queda bien para la consulta?`,
        },
      ],
      resuelta: false,
    },
    {
      pasos: [
        { cliente: "¿Trabajan con la Médica Uruguaya?" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "mutualista seguro" }),
        },
        {
          agente:
            "Somos particulares, no trabajamos con mutualistas. Te damos la factura para que pidas el reintegro si tu seguro lo cubre.",
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hi, I need a check-up for my daughter, she's seven" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "consulta", fecha: c.datos.viernes }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Sure, we see kids from age four. On Friday I have ${libre(d, 10)} or ${libre(d, 12)}. Which one is better?`,
        },
        { cliente: "The later one. Under {nombre}." },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "consulta",
            fecha: c.datos.viernes,
            hora: libre(c.datos, 12),
            nombre: c.nombre,
            nota: "Control de su hija de 7 años",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Done, Friday at ${reserva(d).hora}. Your code is ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      unaVez: true,
      resuelta: false,
      pasos: [
        {
          cliente:
            "Me pusieron una corona la semana pasada y se me despegó, quiero hablar con la doctora",
        },
        {
          accion: "handoff_to_human",
          entrada: () => ({
            motivo: "Se le despegó una corona puesta la semana pasada",
          }),
        },
        {
          agente:
            "Perdón por la molestia. Ya le avisé a la doctora y te escribe por acá hoy para darte un turno.",
        },
      ],
    },
  ],
}

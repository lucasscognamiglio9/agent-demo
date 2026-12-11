import { REGION, type Categoria } from "../config"
import { libre, reserva, solicitud, type Datos } from "../guion"
import { hora12 } from "@/lib/formato"
import { horaEn, sumarDias, type Fecha } from "@/lib/tiempo"

/** El horario libre número `i`, como se dice: "9:30 AM". */
const a = (d: Datos, i: number) => hora12(libre(d, i))
const hora = (d: Datos) => hora12(reserva(d).hora ?? "10:00")
/** El día que consultó check_availability: "Thu, Dec 17". */
const dia = (d: Datos) =>
  (d.agenda as { dia?: string } | undefined)?.dia ?? "Thursday"
/** El mismo día, en español: "jueves 17". */
const diaEs = (d: Datos) => {
  const fecha = (d.agenda as { fecha?: string } | undefined)?.fecha
  return fecha
    ? new Intl.DateTimeFormat("es-US", {
        weekday: "long",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${fecha}T12:00:00Z`))
    : "jueves"
}
/** Una emergencia sale el mismo día, salvo que pidan tan tarde que ya no quede hora. */
const urgente = (d: Datos) =>
  horaEn(d.inicio as number, REGION.zona) < "21:45"
    ? (d.hoy as Fecha)
    : sumarDias(d.hoy as Fecha, 1)
const cuando = (d: Datos) => (urgente(d) === d.hoy ? "hoy" : "mañana")

export const PLOMERIA: Categoria = {
  id: "plomeria",
  nombre: "Commercial plumbing",
  servicios: [
    {
      id: "emergencia",
      nombre: "Emergency service call",
      descripcion:
        "For an active leak, a sewer backup or no water. A tech is dispatched any day, any hour.",
      minutos: 60,
      precio: null,
      recurso: "guardia",
      horario: {
        0: [["00:00", "24:00"]],
        1: [["00:00", "24:00"]],
        2: [["00:00", "24:00"]],
        3: [["00:00", "24:00"]],
        4: [["00:00", "24:00"]],
        5: [["00:00", "24:00"]],
        6: [["00:00", "24:00"]],
      },
    },
    {
      id: "backflow",
      nombre: "Backflow testing",
      descripcion:
        "Testing and certification of backflow preventers, including the annual test.",
      minutos: 60,
      precio: null,
      recurso: "cuadrilla",
    },
    {
      id: "grease-trap",
      nombre: "Grease trap service",
      descripcion: "Pump-out, cleaning and inspection of grease traps.",
      minutos: 120,
      precio: null,
      recurso: "cuadrilla",
    },
    {
      id: "hydro-jetting",
      nombre: "Hydro-jetting",
      descripcion:
        "High-pressure cleaning of drain and sewer lines that keep clogging or backing up.",
      minutos: 180,
      precio: null,
      recurso: "cuadrilla",
    },
    {
      id: "sewer",
      nombre: "Sanitary sewer service",
      descripcion:
        "Repair and inspection of sanitary sewer lines, including camera inspection.",
      minutos: 120,
      precio: null,
      recurso: "cuadrilla",
    },
    {
      id: "boiler",
      nombre: "Boiler service",
      descripcion:
        "Inspection and repair of commercial boilers that won't fire or lose pressure.",
      minutos: 120,
      precio: null,
      recurso: "cuadrilla",
    },
    {
      id: "booster-pump",
      nombre: "Booster pump service",
      descripcion:
        "Inspection and repair of booster pumps and low water pressure.",
      minutos: 120,
      precio: null,
      recurso: "cuadrilla",
    },
    {
      id: "fixtures",
      nombre: "Fixture repair",
      descripcion:
        "Repair or replacement of toilets, urinals, sinks, faucets and flush valves.",
      minutos: 90,
      precio: null,
      recurso: "cuadrilla",
    },
  ],
  productos: [],
  presupuestos:
    "Construction and replacement work: plumbing for new buildings and renovations, re-piping, boiler or booster pump replacement and grease trap installation. Quoted from plans or after a site visit.",
  conocimiento: [
    {
      tema: "Bids and plans",
      claves: ["bid", "plans", "specs", "estimat", "pricing", "proposal"],
      texto:
        "General contractors can email plans and specs to info@curtismech.com. The team answers within 24 hours.",
    },
    {
      tema: "Who we work with",
      claves: [
        "school",
        "city",
        "county",
        "public",
        "commercial",
        "residential",
        "home",
        "house",
      ],
      texto:
        "Our work is commercial and public-sector plumbing: schools, government buildings, churches and commercial properties. For a residential job, the team can tell you if they can help.",
    },
    {
      tema: "About Curtis Mechanical",
      claves: ["since", "years", "woman", "owned", "family", "history"],
      texto:
        "Curtis Mechanical has done commercial plumbing in North Texas since 1988. Woman-owned and family-led.",
    },
  ],
  ejemplos: [
    {
      icono: "persona",
      titulo: "Water coming up",
      pregunta:
        "Water is coming up from a floor drain in our kitchen. Can someone come today?",
    },
    {
      icono: "agenda",
      titulo: "Llamada en español",
      pregunta:
        "Hola, se tapó el drenaje del baño en la escuela. ¿Pueden venir hoy?",
    },
    {
      icono: "agenda",
      titulo: "Backflow test due",
      pregunta: "Our annual backflow test is due. Can you come next week?",
    },
    {
      icono: "presupuesto",
      titulo: "Bid request",
      pregunta:
        "We're bidding a new middle school. Who do we send plans to for plumbing pricing?",
    },
    {
      icono: "agenda",
      titulo: "Grease trap",
      pregunta:
        "We need our grease trap pumped before a health inspection on Friday",
    },
    {
      icono: "consulta",
      titulo: "Office hours",
      pregunta: "What are your office hours?",
    },
    {
      icono: "agenda",
      titulo: "Caldera",
      pregunta:
        "La caldera de la iglesia no prende. ¿Pueden venir esta semana?",
    },
    {
      icono: "agenda",
      titulo: "Move a visit",
      pregunta: "I need to move our scheduled visit",
    },
  ],
  pedidos: [],
  guiones: [
    {
      canal: "whatsapp",
      pasos: [
        {
          cliente:
            "Hi, our annual backflow test is due at the end of the month. When can you come out?",
        },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "backflow", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `The first opening is ${dia(d)}: ${a(d, 2)}, ${a(d, 6)} or ${a(d, 10)}. Which works for you?`,
        },
        { cliente: (d) => `${a(d, 6)} works. This is {nombre}, facilities.` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "backflow",
            fecha: c.fecha,
            hora: libre(c.datos, 6),
            nombre: c.nombre,
            nota: "Annual backflow test",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `You're booked for a backflow test on ${reserva(d).dia} at ${hora(d)}. Your confirmation code is ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        {
          cliente:
            "Hola, buenas. Está saliendo agua sucia por el drenaje del piso en la cocina del restaurante.",
        },
        {
          agente:
            "Entiendo. ¿Sigue saliendo agua? Si es seguro, cierre la llave principal del agua.",
        },
        { cliente: "Sale poquita. Ya cerramos la llave." },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "emergencia", fecha: urgente(c.datos) }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Muy bien. Le puedo mandar un técnico de emergencia ${cuando(d)} a las ${a(d, 0)}. ¿Le parece?`,
        },
        { cliente: "Sí, por favor. A nombre de {nombre}." },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "emergencia",
            fecha: urgente(c.datos),
            hora: libre(c.datos, 0),
            nombre: c.nombre,
            nota: "Sewage coming up from a kitchen floor drain at a restaurant. Main water already shut off. Caller speaks Spanish.",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo, el técnico llega ${cuando(d)} a las ${hora(d)}. Su código es ${reserva(d).codigo}. Mientras tanto, no usen los fregaderos.`,
        },
      ],
    },
    {
      unaVez: true,
      canal: "web",
      resuelta: false,
      pasos: [
        {
          cliente:
            "We're a general contractor bidding a new middle school in Mansfield. Who do we send plans to for plumbing pricing?",
        },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "bid plans specs" }),
        },
        {
          agente:
            "You can email the plans and specs to info@curtismech.com. I can also log the bid request now so the team follows up. When is the bid due?",
        },
        { cliente: "Bids are due on the 18th. {nombre}, project manager." },
        {
          accion: "create_request",
          entrada: (c) => ({
            tipo: "presupuesto",
            detalle:
              "Plumbing bid for a new middle school in Mansfield. Bid due on the 18th. GC will email plans and specs.",
            nombre: c.nombre,
          }),
          guardar: "pedido",
        },
        {
          agente: (d) =>
            `Logged as ${solicitud(d).codigo}. The team will get back to you within 24 hours to confirm they have the plans.`,
        },
      ],
    },
    {
      canal: "whatsapp",
      pasos: [
        {
          cliente:
            "We need our grease trap pumped before a health inspection on Friday.",
        },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "grease-trap", fecha: c.datos.jueves }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `I can get a crew there Thursday at ${a(d, 0)} or ${a(d, 4)}. Does either work?`,
        },
        { cliente: (d) => `${a(d, 0)} please. {nombre}` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "grease-trap",
            fecha: c.datos.jueves,
            hora: libre(c.datos, 0),
            nombre: c.nombre,
            nota: "Pump-out before a health inspection on Friday",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `You're set for Thursday at ${hora(d)}. Confirmation code ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        {
          cliente:
            "Buenas tardes, la caldera de la iglesia no prende. ¿Pueden venir esta semana?",
        },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "boiler", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Claro. El ${diaEs(d)} tengo a las ${a(d, 2)} o a las ${a(d, 8)}. ¿Cuál le queda mejor?`,
        },
        { cliente: "La primera. Soy {nombre}." },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "boiler",
            fecha: c.fecha,
            hora: libre(c.datos, 2),
            nombre: c.nombre,
            nota: "Church boiler won't fire. Caller speaks Spanish.",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Quedó agendado para el ${diaEs(d)} a las ${hora(d)}. Su código es ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      pasos: [
        { cliente: "What are your office hours?" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "office hours" }),
        },
        {
          agente:
            "The office is open Monday to Friday, 7 AM to 5 PM. For emergencies we send a tech any time, day or night.",
        },
      ],
    },
    {
      unaVez: true,
      canal: "voz",
      resuelta: false,
      pasos: [
        {
          cliente:
            "There's a strong gas smell by the boiler room in our building.",
        },
        {
          agente:
            "Please get everyone out of the building now and call 911 and the gas company from outside. Don't flip any switches.",
        },
        {
          accion: "handoff_to_human",
          entrada: () => ({
            motivo:
              "Gas smell by the boiler room. Told the caller to evacuate and call 911 and the gas company.",
          }),
        },
        {
          agente:
            "I've alerted our on-call team. Someone will call you back at this number shortly.",
        },
      ],
    },
    {
      canal: "whatsapp",
      pasos: [
        {
          cliente:
            "Our main sewer line backs up every few months. Can you jet it?",
        },
        {
          accion: "search_catalog",
          entrada: () => ({ consulta: "hydro jetting sewer line" }),
        },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "hydro-jetting", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Yes, hydro-jetting clears the line. If it keeps coming back, the tech can recommend a camera inspection. Does ${dia(d)} at ${a(d, 0)} work?`,
        },
        { cliente: "Sure. {nombre}" },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "hydro-jetting",
            fecha: c.fecha,
            hora: libre(c.datos, 0),
            nombre: c.nombre,
            nota: "Main sewer line backs up every few months",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Booked for ${reserva(d).dia} at ${hora(d)}, code ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      canal: "whatsapp",
      pasos: [
        {
          cliente:
            "Hola, tenemos tres sanitarios que no dejan de correr en la escuela. ¿Pueden venir?",
        },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "fixtures", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Sí. Puedo mandar a alguien el ${diaEs(d)} a las ${a(d, 2)} o a las ${a(d, 6)}. ¿Cuál prefiere?`,
        },
        { cliente: (d) => `A las ${a(d, 6)}. {nombre}` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "fixtures",
            fecha: c.fecha,
            hora: libre(c.datos, 6),
            nombre: c.nombre,
            nota: "Three toilets running nonstop at a school. Caller speaks Spanish.",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo, el ${diaEs(d)} a las ${hora(d)}. Su código es ${reserva(d).codigo}.`,
        },
      ],
    },
  ],
}

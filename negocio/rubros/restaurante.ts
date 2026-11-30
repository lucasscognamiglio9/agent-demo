import type { Rubro } from "../config"
import { libre, reserva, solicitud } from "../guion"

const ALMUERZO = ["12:00", "16:00"] as const
const CENA = ["20:00", "24:00"] as const

export const RESTAURANTE: Rubro = {
  id: "restaurante",
  etiqueta: "Restaurante",
  nombre: "Parrilla La Rambla",
  descripcion:
    "Parrilla frente a la rambla de Punta Carretas: almuerzo y cena, para llevar y delivery.",
  direccion: "Rambla Gandhi 640, Punta Carretas",
  telefono: "2711 4590",
  palabra: { una: "reserva", varias: "reservas" },
  horario: {
    0: [ALMUERZO],
    2: [ALMUERZO, CENA],
    3: [ALMUERZO, CENA],
    4: [ALMUERZO, CENA],
    5: [ALMUERZO, CENA],
    6: [ALMUERZO, CENA],
  },
  paso: 30,
  recursos: { salon: 10, terraza: 4 },
  servicios: [
    {
      id: "mesa-salon",
      nombre: "Mesa en el salón",
      descripcion:
        "Para almorzar o cenar adentro. La mesa se guarda 15 minutos.",
      minutos: 90,
      precio: 0,
      recurso: "salon",
      personas: { maximo: 10 },
    },
    {
      id: "mesa-terraza",
      nombre: "Mesa en la terraza",
      descripcion:
        "Al aire libre, con vista a la rambla. Si llueve, la pasamos al salón.",
      minutos: 90,
      precio: 0,
      recurso: "terraza",
      personas: { maximo: 6 },
    },
  ],
  productos: [
    {
      id: "parrillada-2",
      nombre: "Parrillada para 2",
      descripcion: "Asado, vacío, chorizo, morcilla y papas fritas.",
      precio: 1980,
    },
    {
      id: "asado",
      nombre: "Asado de tira",
      descripcion: "Porción de 400 g con guarnición a elección.",
      precio: 790,
    },
    {
      id: "chivito",
      nombre: "Chivito al pan",
      descripcion: "Con jamón, muzzarella, huevo y papas fritas.",
      precio: 560,
    },
    {
      id: "ensalada",
      nombre: "Ensalada de estación",
      descripcion: "Vegetariana. Se puede pedir sin TACC.",
      precio: 420,
    },
    {
      id: "flan",
      nombre: "Flan casero",
      descripcion: "Con dulce de leche o crema.",
      precio: 260,
    },
  ],
  presupuestos:
    "Eventos en el salón privado, de 15 a 40 personas: cumpleaños, empresas y despedidas.",
  conocimiento: [
    {
      tema: "Horarios",
      claves: ["horario", "abren", "cierran", "lunes", "domingo", "noche"],
      texto:
        "Martes a sábado de 12 a 16 y de 20 a 24. Domingos solo al mediodía. Lunes, cerrado.",
    },
    {
      tema: "Ubicación",
      claves: ["dónde", "donde", "dirección", "llegar", "estacionamiento"],
      texto:
        "Rambla Gandhi 640, frente al Faro de Punta Carretas. Hay estacionamiento sobre la rambla.",
    },
    {
      tema: "Delivery y para llevar",
      claves: ["delivery", "envío", "envio", "llevar", "retiro", "demora"],
      texto:
        "Hacemos delivery hasta 4 km, sin costo en pedidos desde $ 1.500, y demora unos 40 minutos. Para llevar, está listo en 25.",
    },
    {
      tema: "Opciones especiales",
      claves: [
        "vegetariano",
        "vegano",
        "celíaco",
        "celiaco",
        "tacc",
        "alergia",
      ],
      texto:
        "Hay ensaladas y provoleta para vegetarianos, y la carne y las ensaladas se pueden pedir sin TACC. Avisá de las alergias al reservar.",
    },
    {
      tema: "Pagos",
      claves: ["pago", "pagar", "tarjeta", "efectivo", "propina"],
      texto: "Débito, crédito y efectivo. La propina no está incluida.",
    },
    {
      tema: "Reservas",
      claves: ["cancelar", "cambiar", "tarde", "grupo", "niños", "mascota"],
      texto:
        "Guardamos la mesa 15 minutos. Para más de 10 personas es un evento y se cotiza. La terraza acepta mascotas.",
    },
  ],
  limites: [
    "Nunca confirmes que un plato es apto para una alergia: decí qué se puede pedir sin TACC y que lo avisen al mozo.",
  ],
  derivar: ["Un pedido llegó mal o tarde."],
  ejemplos: [
    {
      icono: "agenda",
      titulo: "Reservar una mesa",
      pregunta: "Mesa para 4 el viernes a la noche",
    },
    {
      icono: "pedido",
      titulo: "Pedir para llevar",
      pregunta: "Una parrillada para dos para llevar",
    },
    {
      icono: "presupuesto",
      titulo: "Cumpleaños o evento",
      pregunta: "Cotización para un cumpleaños de 30",
    },
    {
      icono: "consulta",
      titulo: "Sin TACC",
      pregunta: "¿Tienen opciones para celíacos?",
    },
    {
      icono: "agenda",
      titulo: "Terraza el sábado",
      pregunta: "¿Hay lugar en la terraza el sábado al mediodía para 2?",
    },
    {
      icono: "consulta",
      titulo: "Delivery a Pocitos",
      pregunta: "¿Hacen delivery a Pocitos? ¿Cuánto demora?",
    },
    {
      icono: "pedido",
      titulo: "Chivitos para llevar",
      pregunta: "Dos chivitos al pan para retirar",
    },
    {
      icono: "persona",
      titulo: "Mi pedido llegó mal",
      pregunta: "Mi pedido llegó frío, quiero hablar con alguien",
    },
  ],
  pedidos: [
    {
      texto: "una parrillada para dos",
      item: { id: "parrillada-2", cantidad: 1 },
    },
    { texto: "dos chivitos al pan", item: { id: "chivito", cantidad: 2 } },
    { texto: "dos asados de tira", item: { id: "asado", cantidad: 2 } },
  ],
  guiones: [
    {
      pasos: [
        { cliente: "Hola! Mesa para 4 el viernes a la noche" },
        {
          accion: "check_availability",
          entrada: (c) => ({
            servicio: "mesa-salon",
            fecha: c.datos.viernes,
            personas: 4,
          }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `¡Hola! El viernes a la noche tengo a las ${libre(d, 8)}, ${libre(d, 9)} o ${libre(d, 10)}. ¿Adentro te viene bien?`,
        },
        { cliente: (d) => `Sí, a las ${libre(d, 9)}. A nombre de {nombre}` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "mesa-salon",
            fecha: c.datos.viernes,
            hora: libre(c.datos, 9),
            nombre: c.nombre,
            personas: 4,
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo, mesa para 4 el ${reserva(d).dia} a las ${reserva(d).hora}. Tu código es ${reserva(d).codigo}. Te la guardamos 15 minutos.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        {
          cliente:
            "Olá, queria reservar na varanda para duas pessoas amanhã ao meio-dia.",
        },
        {
          accion: "check_availability",
          entrada: (c) => ({
            servicio: "mesa-terraza",
            fecha: c.fecha,
            personas: 2,
          }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Claro! Tenho às ${libre(d, 1)} ou às ${libre(d, 2)}. Qual prefere?`,
        },
        { cliente: (d) => `Às ${libre(d, 1)}, em nome de {nombre}.` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "mesa-terraza",
            fecha: c.fecha,
            hora: libre(c.datos, 1),
            nombre: c.nombre,
            personas: 2,
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Pronto, reservado às ${reserva(d).hora}. O código é ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      canal: "whatsapp",
      pasos: [
        { cliente: "Buenas, quiero {pedido} para llevar" },
        {
          accion: "create_request",
          entrada: (c) => ({
            tipo: "pedido",
            detalle: `${String(c.datos.pedidoTexto)}, para llevar`,
            productos: [c.datos.pedidoItem],
            nombre: c.nombre,
          }),
          guardar: "pedido",
        },
        {
          agente: (d) =>
            `¡Hecho! Pedido ${solicitud(d).codigo} por ${solicitud(d).total}. Está listo en 25 minutos para retirar.`,
        },
      ],
    },
    {
      pasos: [
        { cliente: "¿Tienen algo para celíacos?" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "opciones sin TACC celíacos" }),
        },
        {
          agente:
            "Sí: la carne y las ensaladas se pueden pedir sin TACC. Avisalo al reservar y al mozo, así lo preparan aparte.",
        },
      ],
    },
    {
      unaVez: true,
      canal: "web",
      pasos: [
        {
          cliente:
            "Quiero cotizar un cumpleaños de 30 personas un sábado a la noche",
        },
        {
          agente:
            "¡Lindo plan! Para 30 usamos el salón privado. ¿Qué fecha tenés en mente y buscan menú de parrilla completo?",
        },
        { cliente: "El 19 de diciembre, parrilla libre con bebida" },
        {
          accion: "create_request",
          entrada: (c) => ({
            tipo: "presupuesto",
            detalle:
              "Cumpleaños de 30 personas, sábado 19 de diciembre a la noche, parrilla libre con bebida, salón privado",
            nombre: c.nombre,
          }),
          guardar: "pedido",
        },
        {
          agente: (d) =>
            `Listo, registré el pedido de presupuesto ${solicitud(d).codigo}. El encargado de eventos te lo manda mañana.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hola, ¿hacen delivery a Pocitos? ¿Cuánto demora?" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "delivery demora zona" }),
        },
        {
          agente:
            "Sí, llegamos hasta cuatro kilómetros, así que Pocitos entra. Demora unos cuarenta minutos y es sin costo desde mil quinientos pesos.",
        },
      ],
    },
    {
      unaVez: true,
      resuelta: false,
      pasos: [
        {
          cliente: "El pedido llegó frío y faltó el flan. Quiero una solución",
        },
        {
          accion: "handoff_to_human",
          entrada: () => ({
            motivo: "Pedido de delivery llegó frío y faltó el flan",
          }),
        },
        {
          agente:
            "Te pido disculpas. Ya le pasé el caso al encargado y te escribe por acá en unos minutos para resolverlo.",
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hi, do you have a table for six on Saturday night?" },
        {
          accion: "check_availability",
          entrada: (c) => ({
            servicio: "mesa-salon",
            fecha: c.datos.sabado,
            personas: 6,
          }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Yes, I have ${libre(d, 8)} or ${libre(d, 10)}. Would you like one of those?`,
        },
        { cliente: "Let me check with my friends and call back." },
        { agente: "Of course. Just call when you're ready." },
      ],
      resuelta: false,
    },
  ],
}

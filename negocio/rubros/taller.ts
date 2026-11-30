import type { Rubro } from "../config"
import { libre, reserva, solicitud } from "../guion"

export const TALLER: Rubro = {
  id: "taller",
  etiqueta: "Taller mecánico",
  nombre: "Taller Central",
  descripcion:
    "Taller mecánico multimarca en La Blanqueada: service, frenos, tren delantero y diagnóstico.",
  direccion: "Av. Italia 2890, La Blanqueada",
  telefono: "2480 7713",
  palabra: { una: "turno", varias: "turnos" },
  horario: {
    1: [["08:00", "18:00"]],
    2: [["08:00", "18:00"]],
    3: [["08:00", "18:00"]],
    4: [["08:00", "18:00"]],
    5: [["08:00", "18:00"]],
    6: [["08:00", "12:00"]],
  },
  paso: 60,
  recursos: { elevador: 2, alineadora: 1 },
  servicios: [
    {
      id: "service",
      nombre: "Service completo",
      descripcion:
        "Aceite, filtros de aceite, aire y habitáculo, y revisión de 20 puntos. El precio depende del motor.",
      minutos: 120,
      precio: 3900,
      desde: true,
      recurso: "elevador",
    },
    {
      id: "aceite",
      nombre: "Cambio de aceite y filtro",
      descripcion: "Para cuando solo toca el aceite. Mientras esperás.",
      minutos: 60,
      precio: 2200,
      desde: true,
      recurso: "elevador",
    },
    {
      id: "diagnostico",
      nombre: "Diagnóstico con escáner",
      descripcion:
        "Para una luz encendida en el tablero, un ruido o una falla. Te decimos qué tiene y cuánto sale arreglarlo; si lo hacés acá, se descuenta.",
      minutos: 60,
      precio: 1200,
      recurso: "elevador",
    },
    {
      id: "frenos",
      nombre: "Revisión de frenos",
      descripcion:
        "Pastillas, discos y líquido. Si chilla o vibra al frenar, es esto.",
      minutos: 60,
      precio: 900,
      recurso: "elevador",
    },
    {
      id: "alineacion",
      nombre: "Alineación y balanceo",
      descripcion: "Si el auto tira para un lado o vibra el volante en ruta.",
      minutos: 60,
      precio: 1600,
      recurso: "alineadora",
    },
  ],
  productos: [
    {
      id: "bateria",
      nombre: "Batería 12 V 65 Ah",
      descripcion: "Con colocación y 12 meses de garantía.",
      precio: 5400,
    },
    {
      id: "escobillas",
      nombre: "Par de escobillas",
      descripcion: "Con colocación, para la mayoría de los modelos.",
      precio: 890,
    },
  ],
  presupuestos:
    "Reparaciones: embrague, distribución, suspensión, chapa y pintura, y cualquier trabajo después de un diagnóstico.",
  conocimiento: [
    {
      tema: "Horarios",
      claves: ["horario", "abren", "cierran", "sábado", "domingo"],
      texto:
        "Lunes a viernes de 8 a 18 y sábados de 8 a 12. Recibimos autos hasta una hora antes del cierre.",
    },
    {
      tema: "Ubicación",
      claves: ["dónde", "donde", "dirección", "llegar", "dejar"],
      texto:
        "Av. Italia 2890, en La Blanqueada. Podés dejar el auto en el portón de Comercio.",
    },
    {
      tema: "Cómo funciona",
      claves: [
        "dejar",
        "espera",
        "esperar",
        "aviso",
        "cuánto tarda",
        "retirar",
      ],
      texto:
        "Para cambio de aceite podés esperar en el local. Para el resto, dejás el auto a primera hora y te avisamos por WhatsApp cuando está listo.",
    },
    {
      tema: "Garantía",
      claves: ["garantía", "garantia", "falla de nuevo", "volvió"],
      texto:
        "Los trabajos tienen 3 meses o 5.000 km de garantía, lo primero que llegue.",
    },
    {
      tema: "Pagos",
      claves: ["pago", "pagar", "tarjeta", "cuotas", "factura", "rut"],
      texto:
        "Débito, crédito hasta 6 cuotas sin recargo y transferencia. Hacemos factura con RUT.",
    },
    {
      tema: "Grúa",
      claves: ["grúa", "grua", "no arranca", "quedé", "auxilio"],
      texto:
        "No tenemos grúa. Si el auto no arranca, llamá a tu seguro y que lo traigan al taller.",
    },
  ],
  limites: [
    "No diagnostiques una falla por lo que cuenta el cliente: ofrecé el diagnóstico con escáner o la revisión que corresponda.",
    "No des precios de reparaciones: se cotizan.",
  ],
  derivar: [
    "El cliente pregunta cómo va el arreglo de su auto: eso lo sabe el equipo.",
  ],
  ejemplos: [
    {
      icono: "agenda",
      titulo: "Turno para el service",
      pregunta: "¿Cuándo puedo llevar el auto al service?",
    },
    {
      icono: "presupuesto",
      titulo: "Pedir presupuesto",
      pregunta: "Me chillan los frenos, ¿cuánto sale arreglarlo?",
    },
    {
      icono: "pedido",
      titulo: "Cambiar la batería",
      pregunta: "Necesito una batería nueva con colocación",
    },
    {
      icono: "persona",
      titulo: "Cómo va mi auto",
      pregunta: "Dejé el auto ayer, ¿ya está?",
    },
    {
      icono: "agenda",
      titulo: "Alineación y balanceo",
      pregunta: "El auto tira para un lado, ¿tenés turno esta semana?",
    },
    {
      icono: "consulta",
      titulo: "Garantía",
      pregunta: "¿Cuánta garantía tienen los arreglos?",
    },
    {
      icono: "agenda",
      titulo: "Luz del motor",
      pregunta: "Se me prendió la luz del motor, ¿qué hago?",
    },
    {
      icono: "consulta",
      titulo: "Pago en cuotas",
      pregunta: "¿Puedo pagar el arreglo en cuotas?",
    },
  ],
  pedidos: [
    {
      texto: "una batería con colocación",
      item: { id: "bateria", cantidad: 1 },
    },
    { texto: "un par de escobillas", item: { id: "escobillas", cantidad: 1 } },
  ],
  guiones: [
    {
      pasos: [
        { cliente: "Hola, quiero hacerle el service al auto esta semana" },
        {
          agente:
            "¡Hola! El service completo lleva unas dos horas y arranca en $ 3.900, según el motor. ¿Qué día te queda bien?",
        },
        { cliente: "El jueves temprano" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "service", fecha: c.datos.jueves }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `El jueves tengo a las ${libre(d, 0)} o a las ${libre(d, 1)}. ¿Cuál te sirve?`,
        },
        {
          cliente: (d) =>
            `A las ${libre(d, 0)}. Es un Gol 2017, a nombre de {nombre}`,
        },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "service",
            fecha: c.datos.jueves,
            hora: libre(c.datos, 0),
            nombre: c.nombre,
            nota: "Volkswagen Gol 2017",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo: service el ${reserva(d).dia} a las ${reserva(d).hora}, código ${reserva(d).codigo}. Dejá el auto en el portón de Comercio y te avisamos por acá cuando esté.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hola, se me prendió la luz del motor, ¿qué puede ser?" },
        {
          agente:
            "Puede ser muchas cosas, por eso conviene pasarle el escáner. El diagnóstico sale mil doscientos y si lo arreglás acá se descuenta. ¿Te busco un turno?",
        },
        { cliente: "Sí, mañana" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "diagnostico", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Mañana tengo a las ${libre(d, 2)} o a las ${libre(d, 5)}. ¿Cuál te queda mejor?`,
        },
        { cliente: "La primera. Soy {nombre}" },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "diagnostico",
            fecha: c.fecha,
            hora: libre(c.datos, 2),
            nombre: c.nombre,
            nota: "Luz de motor encendida",
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Hecho, mañana a las ${reserva(d).hora}. Tu código es ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      unaVez: true,
      canal: "whatsapp",
      pasos: [
        {
          cliente:
            "Me chillan los frenos y vibra el volante al frenar. ¿Cuánto sale?",
        },
        {
          agente:
            "Sin verlo no te puedo dar un precio. La revisión de frenos sale $ 900 y con eso te pasamos el presupuesto del arreglo. ¿Querés que te lo coticen primero o agendamos la revisión?",
        },
        { cliente: "Mandame el presupuesto aproximado. Es un Onix 2020" },
        {
          accion: "create_request",
          entrada: (c) => ({
            tipo: "presupuesto",
            detalle:
              "Chevrolet Onix 2020: chillan los frenos y vibra el volante al frenar",
            nombre: c.nombre,
          }),
          guardar: "pedido",
        },
        {
          agente: (d) =>
            `Listo, registré el pedido ${solicitud(d).codigo}. El mecánico te escribe hoy con un rango de precio.`,
        },
      ],
    },
    {
      canal: "instagram",
      pasos: [
        { cliente: "Hola, quiero {pedido}" },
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
            `Registré el pedido ${solicitud(d).codigo} por ${solicitud(d).total}, con colocación. Pasá cuando quieras en el horario del taller.`,
        },
      ],
    },
    {
      unaVez: true,
      resuelta: false,
      pasos: [
        { cliente: "Dejé el Corolla ayer para el embrague, ¿ya está?" },
        {
          accion: "handoff_to_human",
          entrada: () => ({
            motivo:
              "Pregunta por el estado del Corolla que dejó ayer (embrague)",
          }),
        },
        {
          agente:
            "Le pregunto al mecánico y te contesta por acá en un rato con cómo viene.",
        },
      ],
    },
    {
      pasos: [
        { cliente: "¿Tienen grúa? El auto no me arranca" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "grúa auto no arranca" }),
        },
        {
          agente:
            "No tenemos grúa. Llamá a tu seguro para que lo traigan y nosotros lo revisamos cuando llegue.",
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hi, how long is the warranty on repairs?" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "garantía" }),
        },
        {
          agente:
            "Three months or five thousand kilometers, whichever comes first.",
        },
      ],
    },
  ],
}

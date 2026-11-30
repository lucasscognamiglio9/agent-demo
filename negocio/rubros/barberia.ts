import type { Rubro } from "../config"
import { libre, pila, reserva, solicitud } from "../guion"

export const BARBERIA: Rubro = {
  id: "barberia",
  etiqueta: "Barbería",
  nombre: "Barbería Lisboa",
  descripcion:
    "Barbería de barrio en Pocitos, Montevideo: corte, barba y color, con turno o sin turno.",
  direccion: "Benito Blanco 1020, Pocitos",
  telefono: "099 412 300",
  palabra: { una: "turno", varias: "turnos" },
  horario: {
    2: [["10:00", "20:00"]],
    3: [["10:00", "20:00"]],
    4: [["10:00", "20:00"]],
    5: [["10:00", "20:00"]],
    6: [["09:00", "18:00"]],
  },
  paso: 30,
  recursos: { sillon: 3 },
  servicios: [
    {
      id: "corte",
      nombre: "Corte de pelo",
      descripcion: "A máquina o a tijera, con lavado y peinado.",
      minutos: 30,
      precio: 650,
      recurso: "sillon",
    },
    {
      id: "barba",
      nombre: "Arreglo de barba",
      descripcion: "Perfilado con navaja, toalla caliente y aceite.",
      minutos: 30,
      precio: 450,
      recurso: "sillon",
    },
    {
      id: "corte-barba",
      nombre: "Corte y barba",
      descripcion: "Los dos servicios en un mismo turno.",
      minutos: 60,
      precio: 950,
      recurso: "sillon",
    },
    {
      id: "color",
      nombre: "Color o decoloración",
      descripcion:
        "Tintura, reflejos o platinado. Arranca con una prueba de mechón; el precio final depende del largo.",
      minutos: 90,
      precio: 1400,
      desde: true,
      recurso: "sillon",
    },
    {
      id: "corte-nino",
      nombre: "Corte para niños",
      descripcion: "Hasta 12 años.",
      minutos: 30,
      precio: 500,
      recurso: "sillon",
    },
  ],
  productos: [
    {
      id: "pomada",
      nombre: "Pomada mate",
      descripcion: "Fijación media, sin brillo, 100 g.",
      precio: 690,
    },
    {
      id: "aceite",
      nombre: "Aceite para barba",
      descripcion: "Suaviza y quita la picazón, 30 ml.",
      precio: 590,
    },
    {
      id: "gift-card",
      nombre: "Gift card corte y barba",
      descripcion: "Vale por un corte y barba, vence en 6 meses.",
      precio: 950,
    },
  ],
  presupuestos:
    "Servicio a domicilio para novios, despedidas y eventos (desde 3 personas).",
  conocimiento: [
    {
      tema: "Horarios",
      claves: ["horario", "abren", "cierran", "lunes", "domingo", "sábado"],
      texto:
        "De martes a viernes de 10 a 20 y los sábados de 9 a 18. Domingos y lunes, cerrado.",
    },
    {
      tema: "Sin turno",
      claves: ["sin turno", "sin reserva", "paso", "directo", "espera"],
      texto:
        "Atendemos sin turno si hay un sillón libre, pero los turnos tienen prioridad. Entre semana antes de las 13 casi nunca hay espera.",
    },
    {
      tema: "Ubicación",
      claves: ["dónde", "donde", "dirección", "llegar", "estacionamiento"],
      texto:
        "Benito Blanco 1020, en Pocitos. Hay estacionamiento en la calle y el 121 para en la esquina.",
    },
    {
      tema: "Pagos",
      claves: ["pago", "pagar", "tarjeta", "efectivo", "transferencia"],
      texto: "Débito, crédito, transferencia y efectivo.",
    },
    {
      tema: "Cancelar o cambiar",
      claves: ["cancelar", "cambiar", "reprogramar", "llego tarde", "no puedo"],
      texto:
        "Podés cancelar o cambiar el turno hasta 2 horas antes. Si llegás más de 15 minutos tarde, puede que haya que pasarte a otro horario.",
    },
    {
      tema: "Productos",
      claves: ["producto", "pomada", "cera", "aceite", "envío", "retiro"],
      texto:
        "Los productos se retiran en la barbería o te los llevamos en el día dentro de Pocitos y Punta Carretas, sin costo.",
    },
    {
      tema: "Eventos",
      claves: [
        "casamiento",
        "boda",
        "novio",
        "despedida",
        "evento",
        "domicilio",
      ],
      texto:
        "Vamos a domicilio para novios y eventos desde 3 personas. Se cotiza según la cantidad, el lugar y los servicios.",
    },
  ],
  limites: [],
  derivar: [
    "El cliente quiere un barbero en particular: la agenda no distingue barberos.",
  ],
  ejemplos: [
    {
      icono: "agenda",
      titulo: "Sacar un turno",
      pregunta: "¿Tenés lugar el viernes para corte y barba?",
    },
    {
      icono: "pedido",
      titulo: "Comprar productos",
      pregunta: "Quiero una pomada y un aceite para barba",
    },
    {
      icono: "presupuesto",
      titulo: "Novios y eventos",
      pregunta: "Me caso en marzo, ¿van a domicilio?",
    },
    {
      icono: "consulta",
      titulo: "Atienden sin turno",
      pregunta: "¿Puedo pasar sin turno hoy?",
    },
    {
      icono: "agenda",
      titulo: "Corte para mañana",
      pregunta: "¿Tenés lugar mañana a la tarde para un corte?",
    },
    {
      icono: "consulta",
      titulo: "Precio del platinado",
      pregunta: "¿Cuánto sale el platinado?",
    },
    {
      icono: "pedido",
      titulo: "Gift card",
      pregunta: "Quiero regalar una gift card de corte y barba",
    },
    {
      icono: "persona",
      titulo: "Hablar con el encargado",
      pregunta: "Quiero hablar con el encargado",
    },
  ],
  pedidos: [
    { texto: "una pomada mate", item: { id: "pomada", cantidad: 1 } },
    { texto: "dos aceites para barba", item: { id: "aceite", cantidad: 2 } },
    {
      texto: "una gift card para regalar",
      item: { id: "gift-card", cantidad: 1 },
    },
  ],
  guiones: [
    {
      pasos: [
        { cliente: "Hola! ¿Tenés lugar para corte y barba el jueves?" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "corte-barba", fecha: c.datos.jueves }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `¡Hola! El jueves tengo a las ${libre(d, 1)}, ${libre(d, 4)} o ${libre(d, 8)}. ¿Cuál te sirve?`,
        },
        { cliente: (d) => `La de las ${libre(d, 4)}. Soy {nombre}` },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "corte-barba",
            fecha: c.datos.jueves,
            hora: libre(c.datos, 4),
            nombre: c.nombre,
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `Listo, ${pila(String(d.nombre))}: corte y barba el ${reserva(d).dia} a las ${reserva(d).hora}. Tu código es ${reserva(d).codigo}.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hi, can I book a haircut for tomorrow afternoon?" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "corte", fecha: c.fecha }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `Sure. I have ${libre(d, 8)} or ${libre(d, 11)}. Which one works?`,
        },
        { cliente: "The first one. My name is {nombre}." },
        {
          accion: "book_appointment",
          entrada: (c) => ({
            servicio: "corte",
            fecha: c.fecha,
            hora: libre(c.datos, 8),
            nombre: c.nombre,
          }),
          guardar: "reserva",
        },
        {
          agente: (d) =>
            `You're booked at ${reserva(d).hora}. Your code is ${reserva(d).codigo}. See you then!`,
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
            `¡Buenísimo! Registré el pedido ${solicitud(d).codigo} por ${solicitud(d).total}. ¿Lo retirás en la barbería o te lo llevamos?`,
        },
        { cliente: "Paso a buscarlo mañana" },
        { agente: "Perfecto, te lo dejamos separado a tu nombre." },
      ],
    },
    {
      pasos: [
        { cliente: "Buenas, ¿puedo ir sin turno?" },
        {
          accion: "search_knowledge",
          entrada: () => ({ consulta: "atienden sin turno" }),
        },
        {
          agente:
            "Sí, si hay un sillón libre te atendemos, aunque los turnos tienen prioridad. Entre semana antes de las 13 casi no hay espera. ¿Querés que te reserve uno igual?",
        },
        { cliente: "No, paso a la mañana. Gracias!" },
        { agente: "¡Dale, te esperamos!" },
      ],
    },
    {
      unaVez: true,
      canal: "web",
      pasos: [
        {
          cliente:
            "Hola, me caso el 14 de marzo y queremos que vengan a la casa para mí y 4 amigos",
        },
        {
          agente:
            "¡Felicitaciones! Lo cotizamos según el lugar y los servicios. ¿En qué barrio es y quieren corte, barba o los dos?",
        },
        { cliente: "En Carrasco, corte y barba para los 5" },
        {
          accion: "create_request",
          entrada: (c) => ({
            tipo: "presupuesto",
            detalle:
              "Casamiento 14 de marzo, a domicilio en Carrasco: corte y barba para 5 personas",
            nombre: c.nombre,
          }),
          guardar: "pedido",
        },
        {
          agente: (d) =>
            `Listo, dejé el pedido de presupuesto ${solicitud(d).codigo}. El equipo te lo manda hoy por acá.`,
        },
      ],
    },
    {
      canal: "voz",
      pasos: [
        { cliente: "Hola, tengo el turno R-3907 y no llego, ¿lo puedo pasar?" },
        {
          accion: "manage_booking",
          entrada: () => ({ codigo: "R-3907", accion: "consultar" }),
        },
        {
          agente:
            "No encuentro ese código. ¿Me lo decís de nuevo, letra por letra?",
        },
        { cliente: "Uh, no lo tengo a mano. Después te escribo." },
        { agente: "Dale, cuando lo tengas lo cambiamos en un minuto." },
      ],
      resuelta: false,
    },
    {
      unaVez: true,
      resuelta: false,
      pasos: [
        {
          cliente:
            "Ayer me cortaron mal el degradé y quiero hablar con el encargado",
        },
        {
          accion: "handoff_to_human",
          entrada: () => ({
            motivo:
              "Reclamo por un corte de ayer, pide hablar con el encargado",
          }),
        },
        {
          agente:
            "Perdón, no es lo que queremos. Ya le pasé tu mensaje al encargado y te escribe por acá en un rato.",
        },
      ],
    },
    {
      canal: "web",
      pasos: [
        { cliente: "¿Cuánto sale el platinado?" },
        {
          agente:
            "El color arranca en $ 1.400 y el platinado depende del largo, porque lleva más producto y tiempo. Primero hacemos una prueba de mechón. ¿Querés un turno para eso?",
        },
        { cliente: "Sí, el sábado" },
        {
          accion: "check_availability",
          entrada: (c) => ({ servicio: "color", fecha: c.datos.sabado }),
          guardar: "agenda",
        },
        {
          agente: (d) =>
            `El sábado tengo a las ${libre(d, 0)} o a las ${libre(d, 6)}. ¿Te sirve alguno?`,
        },
      ],
      resuelta: false,
    },
  ],
}

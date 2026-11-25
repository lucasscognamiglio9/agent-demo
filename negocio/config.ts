/**
 * El negocio de la demo. Es genérico a propósito: el agente no sabe de ningún rubro,
 * solo lo que está acá. Cambiar este archivo cambia lo que el agente ofrece y responde.
 */
export type Servicio = {
  id: string
  nombre: string
  minutos: number
  precio: number
  /** Si se reserva para varias personas (mesas, salas, grupos). */
  porPersonas?: { maximo: number }
}

export type Producto = { id: string; nombre: string; precio: number }

export type Respuesta = { tema: string; claves: string[]; texto: string }

/** 0 = domingo … 6 = sábado. Horas "HH:MM" en la zona del negocio. */
export type Horario = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, [string, string]>>

export const NEGOCIO = {
  nombre: "Tu negocio",
  agente: "Asistente",
  zona: "America/Montevideo",
  moneda: "UYU",
  idioma: "es-UY",
  /** Cada cuántos minutos arranca un turno. */
  paso: 30,
  /** Cuántos días hacia adelante se puede reservar. */
  diasDeAgenda: 14,
  /** Cuántos turnos pueden correr a la vez (personas del equipo atendiendo). */
  capacidad: 2,
  horario: {
    1: ["09:00", "19:00"],
    2: ["09:00", "19:00"],
    3: ["09:00", "19:00"],
    4: ["09:00", "19:00"],
    5: ["09:00", "19:00"],
    6: ["10:00", "14:00"],
  } satisfies Horario as Horario,
  servicios: [
    { id: "consulta", nombre: "Consulta inicial", minutos: 30, precio: 0 },
    { id: "estandar", nombre: "Turno estándar", minutos: 60, precio: 1500 },
    { id: "extendido", nombre: "Turno extendido", minutos: 90, precio: 2200 },
    { id: "domicilio", nombre: "Visita a domicilio", minutos: 60, precio: 1900 },
    {
      id: "grupo",
      nombre: "Reserva para grupos",
      minutos: 120,
      precio: 0,
      porPersonas: { maximo: 12 },
    },
  ] satisfies Servicio[] as Servicio[],
  productos: [
    { id: "pack-5", nombre: "Pack de 5 turnos", precio: 6750 },
    { id: "gift", nombre: "Gift card", precio: 1500 },
    { id: "kit", nombre: "Kit de inicio", precio: 2400 },
  ] satisfies Producto[] as Producto[],
  conocimiento: [
    {
      tema: "Horarios",
      claves: ["horario", "abren", "cierran", "hora", "sábado", "domingo", "feriado"],
      texto:
        "Atendemos de lunes a viernes de 9 a 19 y los sábados de 10 a 14. Domingos y feriados, cerrado.",
    },
    {
      tema: "Ubicación",
      claves: ["dónde", "donde", "dirección", "direccion", "ubicación", "llegar", "estacionamiento"],
      texto:
        "Estamos en Av. Principal 1234, planta baja. Hay estacionamiento gratis en la puerta y el local es accesible.",
    },
    {
      tema: "Pagos",
      claves: ["pago", "pagar", "tarjeta", "efectivo", "transferencia", "cuotas", "factura"],
      texto:
        "Aceptamos débito, crédito (hasta 3 cuotas sin recargo), transferencia y efectivo. Emitimos factura con RUT si la pedís.",
    },
    {
      tema: "Cancelaciones",
      claves: ["cancelar", "cancelación", "reprogramar", "cambiar", "no puedo ir", "seña"],
      texto:
        "Podés cancelar o cambiar tu reserva sin costo hasta 12 horas antes. Después de eso se cobra el 50%.",
    },
    {
      tema: "Envíos",
      claves: ["envío", "envio", "delivery", "domicilio", "retiro", "pedido"],
      texto:
        "Los pedidos se retiran en el local o se envían en el día dentro de la ciudad, sin costo en compras desde $3.000.",
    },
    {
      tema: "Primera vez",
      claves: ["primera vez", "nuevo", "cómo funciona", "como funciona", "qué hacen", "que hacen"],
      texto:
        "La consulta inicial es gratis y dura 30 minutos: vemos qué necesitás y te recomendamos el servicio que te sirve.",
    },
  ] satisfies Respuesta[] as Respuesta[],
} as const

export type Negocio = typeof NEGOCIO

export const precio = (monto: number) =>
  monto === 0
    ? "sin costo"
    : new Intl.NumberFormat(NEGOCIO.idioma, {
        style: "currency",
        currency: NEGOCIO.moneda,
        maximumFractionDigits: 0,
      }).format(monto)

import type { Ejemplo, Negocio, Producto, Servicio } from "./config"
import { PLOMERIA } from "./catalogo/plomeria"

/**
 * El negocio de la demo: Curtis Mechanical, plomería comercial de DeSoto, Texas. Nombre,
 * dirección, teléfono y servicios salen de su sitio (curtismech.com). El horario y la política
 * de cambios no están publicados: son supuestos de la demo.
 */
export const NEGOCIO: Negocio = {
  nombre: "Curtis Mechanical",
  direccion: "1610 Osprey Dr, DeSoto, TX 75115",
  telefono: "(972) 224-1000",
  horario: {
    1: [["07:00", "17:00"]],
    2: [["07:00", "17:00"]],
    3: [["07:00", "17:00"]],
    4: [["07:00", "17:00"]],
    5: [["07:00", "17:00"]],
  },
  paso: 30,
  recursos: {
    cuadrilla: 4,
    guardia: 1,
  },
  categorias: [PLOMERIA],
  conocimiento: [
    {
      tema: "Hours",
      claves: [
        "hours",
        "open",
        "close",
        "weekend",
        "saturday",
        "sunday",
        "holiday",
      ],
      texto:
        "The office is open Monday to Friday, 7 AM to 5 PM. Emergency service is available 24/7.",
    },
    {
      tema: "Location",
      claves: ["where", "address", "located", "office", "directions"],
      texto: "1610 Osprey Dr, DeSoto, TX 75115.",
    },
    {
      tema: "Service area",
      claves: [
        "area",
        "serve",
        "cover",
        "travel",
        "dallas",
        "fort worth",
        "dfw",
      ],
      texto: "We work across Dallas–Fort Worth and North Texas.",
    },
    {
      tema: "Cancel or reschedule",
      claves: ["cancel", "reschedule", "move", "change", "late"],
      texto:
        "You can cancel or move a scheduled visit at no charge up to 24 hours before.",
    },
  ],
  limites: [
    "Never diagnose a problem from what the customer describes. Book the service visit that fits.",
    "If someone smells gas, tell them to get everyone out, call 911 and the gas company from outside and not to flip any switches. Then hand off right away.",
    "For an active leak or sewage coming up, tell them to shut off the main water valve if it's safe, then book an emergency visit at the earliest time.",
    'Write booking notes and request details in English, so the office team can read them, and add "Caller speaks Spanish" when they do.',
  ],
}

export const servicios = (n: Negocio): Servicio[] =>
  n.categorias.flatMap((c) => c.servicios)

export const productos = (n: Negocio): Producto[] =>
  n.categorias.flatMap((c) => c.productos)

/** Las sugerencias del chat, alternando categorías si hay más de una. */
export function ejemplos(n: Negocio): Ejemplo[] {
  const largo = Math.max(...n.categorias.map((c) => c.ejemplos.length))
  return Array.from({ length: largo }, (_, i) =>
    n.categorias.flatMap((c) => c.ejemplos[i] ?? [])
  ).flat()
}

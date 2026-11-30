import type { Ejemplo, Negocio, Producto, Servicio } from "./config"
import { AUTOS } from "./catalogo/autos"
import { BELLEZA } from "./catalogo/belleza"
import { GASTRONOMIA } from "./catalogo/gastronomia"
import { SALUD } from "./catalogo/salud"

/**
 * El negocio de la demo. El agente no sabe de ningún rubro: lee este catálogo, que mezcla
 * servicios de varios para mostrar que el mismo agente agenda un corte, reserva una mesa o
 * toma el auto para un service. Para un negocio real, se cambia el catálogo.
 */
export const NEGOCIO: Negocio = {
  nombre: "Tu negocio",
  direccion: "Av. Principal 1234",
  telefono: "2900 1234",
  horario: {
    1: [["09:00", "20:00"]],
    2: [["09:00", "20:00"]],
    3: [["09:00", "20:00"]],
    4: [["09:00", "20:00"]],
    5: [["09:00", "20:00"]],
    6: [["09:00", "14:00"]],
  },
  paso: 30,
  recursos: {
    sillon: 3,
    salon: 10,
    terraza: 4,
    elevador: 2,
    alineadora: 1,
    consultorio: 2,
  },
  categorias: [BELLEZA, GASTRONOMIA, AUTOS, SALUD],
  conocimiento: [
    {
      tema: "Horarios",
      claves: ["horario", "abren", "cierran", "sábado", "domingo", "feriado"],
      texto:
        "Lunes a viernes de 9 a 20 y sábados de 9 a 14. La cocina abre de martes a domingo de 12 a 16, y de martes a sábado también de 20 a 24.",
    },
    {
      tema: "Ubicación",
      claves: [
        "dónde",
        "donde",
        "dirección",
        "direccion",
        "llegar",
        "estacionamiento",
      ],
      texto:
        "Av. Principal 1234, planta baja y con rampa. Hay estacionamiento en la puerta.",
    },
    {
      tema: "Pagos",
      claves: [
        "pago",
        "pagar",
        "tarjeta",
        "efectivo",
        "transferencia",
        "cuotas",
        "factura",
        "rut",
      ],
      texto:
        "Débito, crédito hasta 6 cuotas sin recargo, transferencia y efectivo. Hacemos factura con RUT.",
    },
    {
      tema: "Cancelar o cambiar",
      claves: ["cancelar", "cambiar", "reprogramar", "no puedo", "llego tarde"],
      texto:
        "Podés cancelar o cambiar una reserva sin costo hasta 12 horas antes. Si llegás más de 15 minutos tarde, puede que haya que pasarla a otro horario.",
    },
  ],
  limites: [
    "No diagnostiques nada por lo que cuenta el cliente (una molestia, un ruido, una falla): ofrecé el servicio de revisión que corresponda.",
    "Nunca confirmes que algo es apto para una alergia: decí qué opciones hay y que lo avise al llegar.",
    "Si alguien describe una urgencia de salud grave (le cuesta respirar, sangra mucho, tuvo un golpe fuerte), decile que vaya ya a una emergencia médica.",
  ],
}

export const servicios = (n: Negocio): Servicio[] =>
  n.categorias.flatMap((c) => c.servicios)

export const productos = (n: Negocio): Producto[] =>
  n.categorias.flatMap((c) => c.productos)

/** Las sugerencias del chat, alternando categorías para que se vea la variedad. */
export function ejemplos(n: Negocio): Ejemplo[] {
  const largo = Math.max(...n.categorias.map((c) => c.ejemplos.length))
  return Array.from({ length: largo }, (_, i) =>
    n.categorias.flatMap((c) => c.ejemplos[i] ?? [])
  ).flat()
}

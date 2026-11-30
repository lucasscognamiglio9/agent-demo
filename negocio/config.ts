import type { Guion } from "./guion"

/** Lo que es igual para cualquier rubro: dónde está el negocio y cuánto se puede reservar a futuro. */
export const REGION = {
  zona: "America/Montevideo",
  moneda: "UYU",
  idioma: "es-UY",
  diasDeAgenda: 14,
} as const

/** Un tramo de atención, "HH:MM" a "HH:MM". Un día puede tener dos (almuerzo y cena). */
export type Tramo = readonly [string, string]
export type Horario = Partial<Record<0 | 1 | 2 | 3 | 4 | 5 | 6, Tramo[]>>

export type Servicio = {
  id: string
  nombre: string
  /** Para qué sirve, en las palabras que usaría el negocio con un cliente. */
  descripcion: string
  minutos: number
  /** `null`: se cotiza aparte. */
  precio: number | null
  /** El precio es un piso: el final depende de lo que se encuentre. */
  desde?: true
  /** Lo que ocupa mientras dura: un sillón, una mesa, un elevador. */
  recurso: string
  /** Se reserva para un grupo: pide cuántas personas. */
  personas?: { maximo: number }
  /** Si atiende en otro horario que el del negocio. */
  horario?: Horario
}

export type Producto = {
  id: string
  nombre: string
  descripcion: string
  precio: number
}

export type Respuesta = { tema: string; claves: string[]; texto: string }

export type Ejemplo = {
  icono: "agenda" | "pedido" | "presupuesto" | "consulta" | "persona"
  titulo: string
  pregunta: string
}

/** Una parte del catálogo: los servicios y productos de un tipo, con lo que el agente sabe de ellos. */
export type Categoria = {
  id: string
  nombre: string
  servicios: Servicio[]
  productos: Producto[]
  /** Qué se cotiza en esta categoría: lo que no tiene precio fijo. */
  presupuestos: string
  conocimiento: Respuesta[]
  /** Sugerencias para el chat del celular. */
  ejemplos: Ejemplo[]
  /** Conversaciones de ejemplo con las que abre el panel. */
  guiones: Guion[]
  /** Pedidos de ejemplo para los guiones con `{pedido}`. */
  pedidos: { texto: string; item: { id: string; cantidad: number } }[]
}

/** El negocio que atiende el agente. El agente es el mismo para cualquier catálogo. */
export type Negocio = {
  nombre: string
  direccion: string
  telefono: string
  horario: Horario
  /** Cada cuántos minutos arranca un horario. */
  paso: number
  /** Cuántos de cada recurso hay a la vez: sillones, mesas, elevadores. */
  recursos: Record<string, number>
  categorias: Categoria[]
  /** Políticas que valen para todo el negocio. */
  conocimiento: Respuesta[]
  /** Reglas que el agente sigue siempre. */
  limites: string[]
}

export const precio = (monto: number) =>
  monto === 0
    ? "sin costo"
    : new Intl.NumberFormat(REGION.idioma, {
        style: "currency",
        currency: REGION.moneda,
        maximumFractionDigits: 0,
      }).format(monto)

export const precioDe = (s: Pick<Servicio, "precio" | "desde">) =>
  s.precio === null
    ? "se cotiza"
    : s.desde
      ? `desde ${precio(s.precio)}`
      : precio(s.precio)

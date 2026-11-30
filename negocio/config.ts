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

export type Rubro = {
  id: string
  /** Cómo se llama el rubro en el selector del panel. */
  etiqueta: string
  nombre: string
  /** Una línea: qué es y para quién. */
  descripcion: string
  direccion: string
  telefono: string
  /** Cómo le dice el negocio a lo que se agenda. */
  palabra: { una: string; varias: string }
  horario: Horario
  /** Cada cuántos minutos arranca un horario. */
  paso: number
  /** Cuántos de cada recurso hay a la vez. */
  recursos: Record<string, number>
  servicios: Servicio[]
  /** Lo que se pide para llevar o se compra. Vacío si el rubro no vende. */
  productos: Producto[]
  /** Qué se cotiza: lo que no tiene precio fijo. */
  presupuestos: string
  conocimiento: Respuesta[]
  /** Reglas propias del rubro, además de las de cualquier negocio. */
  limites: string[]
  /** Cuándo pasar a una persona, además de los motivos de siempre. */
  derivar: string[]
  /** Sugerencias del chat del celular, de a cuatro. */
  ejemplos: Ejemplo[]
  /** Las conversaciones del día con las que abre el panel. */
  guiones: Guion[]
  /** Pedidos de ejemplo para los guiones con `{pedido}`. */
  pedidos: { texto: string; item: { id: string; cantidad: number } }[]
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

import type { Fecha } from "@/lib/tiempo"
import type { Capacidad, NombreHerramienta } from "./herramientas"

export type Canal = "whatsapp" | "instagram" | "web" | "voz"

export type Autor = "cliente" | "agente" | "equipo"

export type Mensaje = {
  id: string
  autor: Autor
  texto: string
  at: number
}

export type Reserva = {
  codigo: string
  servicio: string
  fecha: Fecha
  hora: string
  minutos: number
  nombre: string
  contacto?: string
  personas?: number
  nota?: string
  estado: "confirmada" | "cancelada"
  creadaEn: number
  conversacion?: string
}

export type Solicitud = {
  codigo: string
  tipo: "pedido" | "presupuesto" | "consulta"
  detalle: string
  total?: number
  nombre: string
  contacto?: string
  creadaEn: number
  conversacion?: string
}

/** Lo que el agente hizo con una herramienta, con lo que entró y lo que devolvió. */
export type Accion = {
  id: string
  conversacion: string
  herramienta: NombreHerramienta
  entrada: unknown
  salida: unknown
  ok: boolean
  at: number
}

export type Conversacion = {
  id: string
  canal: Canal
  cliente: { nombre: string; contacto: string }
  inicio: number
  mensajes: Mensaje[]
  /** Quién responde: el agente o una persona del equipo que tomó el control. */
  control: "agente" | "equipo"
  /** Motivo, si el agente la derivó y nadie la atendió todavía. */
  atencion?: string
  resuelta: boolean
  enVivo?: boolean
}

export type EstadoNegocio = {
  ahora: number
  reservas: Reserva[]
  solicitudes: Solicitud[]
  acciones: Accion[]
  conversaciones: Conversacion[]
  capacidades: Capacidad[]
  /** Contador para los códigos que se dicen por teléfono. */
  secuencia: number
}

/** Una herramienta ejecutada: el estado nuevo y lo que vuelve al modelo. */
export type Resultado = { estado: EstadoNegocio; salida: unknown; ok: boolean }

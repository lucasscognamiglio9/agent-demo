import type { Fecha } from "@/lib/tiempo"
import type { Capacidad, NombreHerramienta } from "./herramientas"
import type { RubroId } from "./rubros"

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
  tipo: "pedido" | "presupuesto"
  detalle: string
  total?: number
  nombre: string
  contacto?: string
  creadaEn: number
  conversacion?: string
}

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
  control: "agente" | "equipo"
  atencion?: string
  resuelta: boolean
  enVivo?: boolean
}

export type EstadoNegocio = {
  rubro: RubroId
  ahora: number
  reservas: Reserva[]
  solicitudes: Solicitud[]
  acciones: Accion[]
  conversaciones: Conversacion[]
  capacidades: Capacidad[]
  secuencia: number
}

export type Resultado = { estado: EstadoNegocio; salida: unknown; ok: boolean }

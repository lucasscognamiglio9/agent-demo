import { REGION } from "./config"
import { tramosDe } from "./agenda"
import { ejecutar } from "./ejecutar"
import type { Contexto } from "./guion"
import type { Canal, Conversacion, EstadoNegocio, Mensaje } from "./modelo"
import { NEGOCIO, servicios } from "./negocio"
import { fechaEn, sumarDias, type Fecha } from "@/lib/tiempo"

function aleatorio(semilla: number) {
  let a = semilla
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NOMBRES = [
  "Maria Gonzalez",
  "James Carter",
  "Linda Nguyen",
  "Robert Davis",
  "Rosa Hernandez",
  "Michael Brooks",
  "Patricia Lopez",
  "David Kim",
  "Jennifer Walker",
  "Carlos Ramirez",
  "Sarah Mitchell",
  "Juan Morales",
  "Karen Thompson",
  "Luis Garcia",
  "Angela Price",
  "Brian Foster",
  "Veronica Castillo",
  "Kevin Turner",
  "Diana Reyes",
  "Thomas Hughes",
  "Gloria Ortiz",
  "Mark Sullivan",
]

const CANALES: Canal[] = [
  "whatsapp",
  "whatsapp",
  "whatsapp",
  "instagram",
  "web",
  "voz",
]

function contactoPara(canal: Canal, nombre: string, r: () => number) {
  if (canal === "instagram")
    return `@${nombre.split(" ")[0]!.toLowerCase()}.${Math.floor(r() * 90 + 10)}`
  if (canal === "web")
    return `${nombre.split(" ")[0]!.toLowerCase()}@example.com`
  return `(${["214", "469", "972", "817"][Math.floor(r() * 4)]}) 555-01${Math.floor(r() * 90 + 10)}`
}

function proximo(hoy: Fecha, dia: number) {
  for (let i = 1; i <= 7; i++) {
    const f = sumarDias(hoy, i)
    if (new Date(`${f}T12:00:00Z`).getUTCDay() === dia) return f
  }
  return sumarDias(hoy, 1)
}

/** El día abierto número `n` contando desde mañana. */
function abiertoNumero(hoy: Fecha, n: number) {
  let f = hoy
  for (let i = 0; i < n; i++) f = proximoAbierto(f)
  return f
}

/** El próximo día en que se atiende todo el catálogo. */
function proximoAbierto(hoy: Fecha) {
  for (let i = 1; i <= 7; i++) {
    const f = sumarDias(hoy, i)
    if (servicios(NEGOCIO).every((s) => tramosDe(f, s).length)) return f
  }
  return sumarDias(hoy, 1)
}

export function sembrar(
  estado: EstadoNegocio,
  cantidad = 48,
  semilla = 11
): EstadoNegocio {
  const r = aleatorio(semilla)
  // Cada guion lleva los pedidos de ejemplo de su categoría.
  const GUIONES = NEGOCIO.categorias.flatMap((c) =>
    c.guiones.map((g) => ({ ...g, pedidos: c.pedidos }))
  )
  const ahora = estado.ahora
  const hoy = fechaEn(ahora, REGION.zona)
  let actual = estado
  const inicios = Array.from({ length: cantidad }, () => {
    const pico = r() < 0.55 ? 0.35 : 0.75
    const x = Math.min(
      0.98,
      Math.max(0.02, pico + (r() + r() + r() - 1.5) * 0.25)
    )
    // Tres días de trabajo: hoy hasta ahora, ayer y anteayer.
    const dia = r() < 0.36 ? 0 : r() < 0.5 ? 1 : 2
    return ahora - dia * 86_400_000 - (1 - x) * 11 * 3_600_000
  }).sort((a, b) => a - b)

  const orden = GUIONES.map((_, i) => i).sort(() => r() - 0.5)
  // Cada vuelta por los guiones deja afuera los que pasan una sola vez.
  const turnos: number[] = []
  for (let vuelta = 0; turnos.length < cantidad; vuelta++)
    turnos.push(...orden.filter((g) => vuelta === 0 || !GUIONES[g]!.unaVez))
  inicios.forEach((inicio, i) => {
    const guion = GUIONES[turnos[i]!]!
    const pedido = guion.pedidos[Math.floor(r() * guion.pedidos.length)] ?? {
      texto: "",
      item: { id: "", cantidad: 1 },
    }
    const canal = guion.canal ?? CANALES[Math.floor(r() * CANALES.length)]!
    const nombre = NOMBRES[Math.floor(r() * NOMBRES.length)]!
    const id = `h-${i}`
    const ctx: Contexto = {
      nombre,
      fecha: abiertoNumero(hoy, 1 + Math.floor(r() * 4)),
      datos: {
        nombre,
        // El "hoy" de quien escribe es el día de su conversación.
        hoy: fechaEn(inicio, REGION.zona),
        inicio,
        jueves: proximo(hoy, 4),
        viernes: proximo(hoy, 5),
        sabado: proximo(hoy, 6),
        pedidoTexto: pedido.texto,
        pedidoItem: pedido.item,
      },
    }
    const conversacion: Conversacion = {
      id,
      canal,
      cliente: { nombre, contacto: contactoPara(canal, nombre, r) },
      inicio,
      mensajes: [],
      control: "agente",
      resuelta: guion.resuelta ?? true,
    }
    actual = {
      ...actual,
      conversaciones: [...actual.conversaciones, conversacion],
    }
    let t = inicio
    const mensajes: Mensaje[] = []
    guion.pasos.forEach((paso, j) => {
      if ("cliente" in paso) {
        t += j === 0 ? 0 : 8_000 + r() * 50_000
        mensajes.push({
          id: `${id}-${j}`,
          autor: "cliente",
          texto: (typeof paso.cliente === "function"
            ? paso.cliente(ctx.datos)
            : paso.cliente
          )
            .replace("{nombre}", nombre)
            .replace("{pedido}", pedido.texto),
          at: t,
        })
      } else if ("accion" in paso) {
        t += 400 + r() * 900
        const resultado = ejecutar(
          { ...actual, ahora: t },
          id,
          paso.accion,
          paso.entrada(ctx),
          `${id}-a${j}`
        )
        actual = { ...resultado.estado, ahora: estado.ahora }
        if (paso.guardar) ctx.datos[paso.guardar] = resultado.salida
      } else {
        t += 700 + r() * 2_200
        const texto =
          typeof paso.agente === "function"
            ? paso.agente(ctx.datos)
            : paso.agente
        mensajes.push({ id: `${id}-${j}`, autor: "agente", texto, at: t })
      }
    })
    actual = {
      ...actual,
      conversaciones: actual.conversaciones.map((c) =>
        c.id === id ? { ...c, mensajes } : c
      ),
    }
  })
  return actual
}

import { precio, precioDe, type Rubro } from "./config"
import { MOTIVOS, horariosLibres, servicioPorId } from "./agenda"
import {
  esHerramienta,
  esquemas,
  type EntradaDe,
  type NombreHerramienta,
} from "./herramientas"
import type { Accion, EstadoNegocio, Reserva, Resultado } from "./modelo"
import { rubroDe } from "./rubros"
import { fechaCorta, type Fecha } from "@/lib/tiempo"

type Ejecutor<N extends NombreHerramienta> = (
  estado: EstadoNegocio,
  entrada: EntradaDe<N>,
  conversacion: string
) => Resultado

const falla = (estado: EstadoNegocio, error: string): Resultado => ({
  estado,
  salida: { error },
  ok: false,
})

function siguienteCodigo(estado: EstadoNegocio, prefijo: "R" | "P") {
  const secuencia = estado.secuencia + 1
  return { secuencia, codigo: `${prefijo}-${secuencia}` }
}

const buscarReserva = (estado: EstadoNegocio, codigo: string) =>
  estado.reservas.find(
    (r) => r.codigo.toLowerCase() === codigo.trim().toLowerCase()
  )

const describir = (rubro: Rubro, r: Reserva) => ({
  codigo: r.codigo,
  servicio: servicioPorId(rubro, r.servicio)?.nombre ?? r.servicio,
  dia: fechaCorta(r.fecha),
  fecha: r.fecha,
  hora: r.hora,
  nombre: r.nombre,
  personas: r.personas,
  estado: r.estado,
})

const EJECUTORES: { [N in NombreHerramienta]: Ejecutor<N> } = {
  check_availability(estado, { servicio, fecha, personas }) {
    const rubro = rubroDe(estado.rubro)
    const s = servicioPorId(rubro, servicio)
    if (!s) return falla(estado, MOTIVOS["servicio-desconocido"])
    if (s.personas && (personas ?? 0) > s.personas.maximo)
      return falla(
        estado,
        `${s.nombre} es hasta ${s.personas.maximo} personas. Para más, ofrecé un presupuesto.`
      )
    const r = horariosLibres(rubro, estado.reservas, s, fecha, estado.ahora)
    if (!r.ok) return falla(estado, MOTIVOS[r.motivo])
    return {
      estado,
      ok: true,
      salida: {
        servicio: s.nombre,
        dia: fechaCorta(fecha as Fecha),
        libres: r.libres,
        mensaje: r.libres.length
          ? undefined
          : "No quedan horarios ese día. Ofrecé el día siguiente que abre.",
      },
    }
  },

  book_appointment(estado, entrada, conversacion) {
    const rubro = rubroDe(estado.rubro)
    const s = servicioPorId(rubro, entrada.servicio)
    if (!s) return falla(estado, MOTIVOS["servicio-desconocido"])
    if (s.personas && !entrada.personas)
      return falla(estado, "Falta saber cuántas personas son.")
    if (s.personas && entrada.personas! > s.personas.maximo)
      return falla(estado, `El máximo es ${s.personas.maximo} personas.`)
    const r = horariosLibres(
      rubro,
      estado.reservas,
      s,
      entrada.fecha,
      estado.ahora
    )
    if (!r.ok) return falla(estado, MOTIVOS[r.motivo])
    if (!r.libres.includes(entrada.hora))
      return falla(
        estado,
        "Ese horario ya no está libre. Volvé a consultar la agenda."
      )
    const { secuencia, codigo } = siguienteCodigo(estado, "R")
    const reserva: Reserva = {
      codigo,
      servicio: s.id,
      fecha: entrada.fecha as Fecha,
      hora: entrada.hora,
      minutos: s.minutos,
      nombre: entrada.nombre,
      contacto: entrada.contacto,
      personas: s.personas ? entrada.personas : undefined,
      nota: entrada.nota,
      estado: "confirmada",
      creadaEn: estado.ahora,
      conversacion,
    }
    return {
      estado: { ...estado, secuencia, reservas: [...estado.reservas, reserva] },
      ok: true,
      salida: {
        confirmada: true,
        ...describir(rubro, reserva),
        precio: precioDe(s),
      },
    }
  },

  manage_booking(estado, { codigo, accion, fecha, hora }) {
    const rubro = rubroDe(estado.rubro)
    const reserva = buscarReserva(estado, codigo)
    if (!reserva)
      return falla(estado, `No hay ninguna reserva con el código ${codigo}.`)
    if (accion === "consultar")
      return { estado, ok: true, salida: describir(rubro, reserva) }
    if (reserva.estado === "cancelada")
      return falla(estado, "Esa reserva ya estaba cancelada.")
    if (accion === "cancelar") {
      const cancelada = { ...reserva, estado: "cancelada" as const }
      return {
        estado: {
          ...estado,
          reservas: estado.reservas.map((r) => (r === reserva ? cancelada : r)),
        },
        ok: true,
        salida: { cancelada: true, ...describir(rubro, cancelada) },
      }
    }
    if (!fecha || !hora)
      return falla(estado, "Para reprogramar hace falta la nueva fecha y hora.")
    const s = servicioPorId(rubro, reserva.servicio)
    if (!s) return falla(estado, MOTIVOS["servicio-desconocido"])
    const r = horariosLibres(
      rubro,
      estado.reservas,
      s,
      fecha,
      estado.ahora,
      reserva.codigo
    )
    if (!r.ok) return falla(estado, MOTIVOS[r.motivo])
    if (!r.libres.includes(hora))
      return falla(estado, "Ese horario no está libre.")
    const movida = { ...reserva, fecha: fecha as Fecha, hora }
    return {
      estado: {
        ...estado,
        reservas: estado.reservas.map((x) => (x === reserva ? movida : x)),
      },
      ok: true,
      salida: { reprogramada: true, ...describir(rubro, movida) },
    }
  },

  search_knowledge(estado, { consulta }) {
    const texto = consulta.toLowerCase()
    const palabras = texto.split(/\W+/u).filter((p) => p.length > 3)
    const puntuadas = rubroDe(estado.rubro)
      .conocimiento.map((r) => ({
        r,
        puntos:
          r.claves.filter((c) => texto.includes(c)).length * 3 +
          palabras.filter((p) => r.texto.toLowerCase().includes(p)).length,
      }))
      .filter((x) => x.puntos > 0)
      .sort((a, b) => b.puntos - a.puntos)
      .slice(0, 2)
    if (!puntuadas.length)
      return {
        estado,
        ok: true,
        salida: {
          encontrado: false,
          mensaje:
            "No hay información sobre eso. Decí que no tenés el dato y ofrecé pasarlo al equipo.",
        },
      }
    return {
      estado,
      ok: true,
      salida: {
        encontrado: true,
        resultados: puntuadas.map(({ r }) => ({
          tema: r.tema,
          texto: r.texto,
        })),
      },
    }
  },

  create_request(estado, entrada, conversacion) {
    const lineas = (entrada.productos ?? []).map((p) => {
      const producto = rubroDe(estado.rubro).productos.find(
        (x) => x.id === p.id
      )
      return producto ? { ...producto, cantidad: p.cantidad } : undefined
    })
    if (lineas.some((l) => !l))
      return falla(estado, "Hay un producto que no está en el catálogo.")
    const total = lineas.reduce(
      (suma, l) => suma + (l ? l.precio * l.cantidad : 0),
      0
    )
    const { secuencia, codigo } = siguienteCodigo(estado, "P")
    return {
      estado: {
        ...estado,
        secuencia,
        solicitudes: [
          ...estado.solicitudes,
          {
            codigo,
            tipo: entrada.tipo,
            detalle: entrada.detalle,
            total: total || undefined,
            nombre: entrada.nombre,
            contacto: entrada.contacto,
            creadaEn: estado.ahora,
            conversacion,
          },
        ],
      },
      ok: true,
      salida: {
        registrado: true,
        codigo,
        tipo: entrada.tipo,
        total: total ? precio(total) : undefined,
      },
    }
  },

  handoff_to_human(estado, { motivo }, conversacion) {
    return {
      estado: {
        ...estado,
        conversaciones: estado.conversaciones.map((c) =>
          c.id === conversacion ? { ...c, atencion: motivo } : c
        ),
      },
      ok: true,
      salida: {
        derivado: true,
        mensaje:
          "Avisaste al equipo. Decile al cliente que una persona le responde por acá en breve.",
      },
    }
  },
}

export function ejecutar(
  estado: EstadoNegocio,
  conversacion: string,
  nombre: string,
  entrada: unknown,
  id: string
): Resultado {
  if (!esHerramienta(nombre))
    return falla(estado, `No existe la herramienta ${nombre}.`)
  const valida = esquemas[nombre].safeParse(entrada)
  const resultado = valida.success
    ? (EJECUTORES[nombre] as Ejecutor<typeof nombre>)(
        estado,
        valida.data as never,
        conversacion
      )
    : falla(
        estado,
        `Datos inválidos: ${valida.error.issues.map((i: { path: PropertyKey[]; message: string }) => i.path.join(".") || i.message).join(", ")}`
      )
  const accion: Accion = {
    id,
    conversacion,
    herramienta: nombre,
    entrada,
    salida: resultado.salida,
    ok: resultado.ok,
    at: estado.ahora,
  }
  return {
    ...resultado,
    estado: {
      ...resultado.estado,
      acciones: [...resultado.estado.acciones, accion],
    },
  }
}

import { precio, precioDe } from "./config"
import { MOTIVOS, horariosLibres, servicioPorId } from "./agenda"
import {
  esHerramienta,
  esquemas,
  type EntradaDe,
  type NombreHerramienta,
} from "./herramientas"
import type { Accion, EstadoNegocio, Reserva, Resultado } from "./modelo"
import { NEGOCIO, productos, servicios } from "./negocio"
import { fechaCorta, type Fecha } from "@/lib/tiempo"

type Ejecutor<N extends NombreHerramienta> = (
  estado: EstadoNegocio,
  entrada: EntradaDe<N>,
  conversacion: string
) => Resultado

const sinTildes = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")

/** Palabras que no dicen qué busca el cliente. */
const VACIAS = new Set(
  "the and for with our you your can need want how much does are there need have get some this that from".split(
    " "
  )
)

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

const describir = (r: Reserva) => ({
  codigo: r.codigo,
  servicio: servicioPorId(r.servicio)?.nombre ?? r.servicio,
  dia: fechaCorta(r.fecha),
  fecha: r.fecha,
  hora: r.hora,
  nombre: r.nombre,
  personas: r.personas,
  estado: r.estado,
})

const EJECUTORES: { [N in NombreHerramienta]: Ejecutor<N> } = {
  check_availability(estado, { servicio, fecha, personas }) {
    const s = servicioPorId(servicio)
    if (!s) return falla(estado, MOTIVOS["servicio-desconocido"])
    if (s.personas && (personas ?? 0) > s.personas.maximo)
      return falla(
        estado,
        `${s.nombre} is for up to ${s.personas.maximo} people. For more, offer a quote.`
      )
    const r = horariosLibres(estado.reservas, s, fecha, estado.ahora)
    if (!r.ok) return falla(estado, MOTIVOS[r.motivo])
    return {
      estado,
      ok: true,
      salida: {
        servicio: s.nombre,
        dia: fechaCorta(fecha as Fecha),
        fecha,
        libres: r.libres,
        mensaje: r.libres.length
          ? undefined
          : "No times left that day. Offer the next open day.",
      },
    }
  },

  book_appointment(estado, entrada, conversacion) {
    const s = servicioPorId(entrada.servicio)
    if (!s) return falla(estado, MOTIVOS["servicio-desconocido"])
    if (s.personas && !entrada.personas)
      return falla(estado, "Missing the number of people.")
    if (s.personas && entrada.personas! > s.personas.maximo)
      return falla(estado, `The maximum is ${s.personas.maximo} people.`)
    const r = horariosLibres(estado.reservas, s, entrada.fecha, estado.ahora)
    if (!r.ok) return falla(estado, MOTIVOS[r.motivo])
    if (!r.libres.includes(entrada.hora))
      return falla(
        estado,
        "That time is no longer open. Check the schedule again."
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
        ...describir(reserva),
        precio: precioDe(s),
      },
    }
  },

  manage_booking(estado, { codigo, accion, fecha, hora }) {
    const reserva = buscarReserva(estado, codigo)
    if (!reserva)
      return falla(estado, `There is no booking with code ${codigo}.`)
    if (accion === "consultar")
      return { estado, ok: true, salida: describir(reserva) }
    if (reserva.estado === "cancelada")
      return falla(estado, "That booking was already cancelled.")
    if (accion === "cancelar") {
      const cancelada = { ...reserva, estado: "cancelada" as const }
      return {
        estado: {
          ...estado,
          reservas: estado.reservas.map((r) => (r === reserva ? cancelada : r)),
        },
        ok: true,
        salida: { cancelada: true, ...describir(cancelada) },
      }
    }
    if (!fecha || !hora)
      return falla(estado, "Rescheduling needs the new date and time.")
    const s = servicioPorId(reserva.servicio)
    if (!s) return falla(estado, MOTIVOS["servicio-desconocido"])
    const r = horariosLibres(
      estado.reservas,
      s,
      fecha,
      estado.ahora,
      reserva.codigo
    )
    if (!r.ok) return falla(estado, MOTIVOS[r.motivo])
    if (!r.libres.includes(hora)) return falla(estado, "That time isn't open.")
    const movida = { ...reserva, fecha: fecha as Fecha, hora }
    return {
      estado: {
        ...estado,
        reservas: estado.reservas.map((x) => (x === reserva ? movida : x)),
      },
      ok: true,
      salida: { reprogramada: true, ...describir(movida) },
    }
  },

  search_catalog(estado, { consulta }) {
    const items = [
      ...servicios(NEGOCIO).map((s) => ({
        tipo: "servicio" as const,
        id: s.id,
        nombre: s.nombre,
        descripcion: s.descripcion,
        minutos: s.minutos,
        precio: precioDe(s),
        grupo: s.personas ? `up to ${s.personas.maximo} people` : undefined,
        horarioPropio: s.horario ? true : undefined,
      })),
      ...productos(NEGOCIO).map((p) => ({
        tipo: "producto" as const,
        id: p.id,
        nombre: p.nombre,
        descripcion: p.descripcion,
        precio: precio(p.precio),
      })),
    ]
    const cotizables = NEGOCIO.categorias.map((c) => c.presupuestos)
    const palabras = sinTildes(consulta)
      .split(/\W+/u)
      .filter((p) => p.length > 2 && !VACIAS.has(p))
    if (!palabras.length)
      return {
        estado,
        ok: true,
        salida: {
          resultados: items.map(({ tipo, id, nombre }) => ({
            tipo,
            id,
            nombre,
          })),
          seCotiza: cotizables,
        },
      }
    const puntuados = items
      .map((item) => {
        const texto = sinTildes(`${item.nombre} ${item.descripcion}`)
        return {
          item,
          puntos: palabras.filter((p) => texto.includes(p.slice(0, 5))).length,
        }
      })
      .filter((x) => x.puntos > 0)
      .sort((a, b) => b.puntos - a.puntos)
      .slice(0, 5)
    const cotiza = cotizables.filter((c) =>
      palabras.some((p) => sinTildes(c).includes(p.slice(0, 5)))
    )
    return {
      estado,
      ok: true,
      salida: {
        resultados: puntuados.map((x) => x.item),
        seCotiza: cotiza.length ? cotiza : undefined,
        mensaje:
          puntuados.length || cotiza.length
            ? undefined
            : "Nothing like that in the catalog. Say so and offer what is available, or hand it to the team.",
      },
    }
  },

  search_knowledge(estado, { consulta }) {
    const texto = consulta.toLowerCase()
    const palabras = texto.split(/\W+/u).filter((p) => p.length > 3)
    const puntuadas = [
      ...NEGOCIO.conocimiento,
      ...NEGOCIO.categorias.flatMap((c) => c.conocimiento),
    ]
      .map((r) => ({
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
            "No information on that. Say you don't have it and offer to pass it to the team.",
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
      const producto = productos(NEGOCIO).find((x) => x.id === p.id)
      return producto ? { ...producto, cantidad: p.cantidad } : undefined
    })
    if (lineas.some((l) => !l))
      return falla(estado, "A product isn't in the catalog.")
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
          "The team has been alerted. Tell the customer a person will reply here shortly.",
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
    return falla(estado, `There is no tool named ${nombre}.`)
  const valida = esquemas[nombre].safeParse(entrada)
  const resultado = valida.success
    ? (EJECUTORES[nombre] as Ejecutor<typeof nombre>)(
        estado,
        valida.data as never,
        conversacion
      )
    : falla(
        estado,
        `Invalid input: ${valida.error.issues.map((i: { path: PropertyKey[]; message: string }) => i.path.join(".") || i.message).join(", ")}`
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

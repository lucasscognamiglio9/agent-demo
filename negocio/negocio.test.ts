import { describe, expect, it } from "vitest"

import { horariosLibres, servicioPorId } from "./agenda"
import { ejecutar } from "./ejecutar"
import { sembrar } from "./historial"
import { actividad, detectarIdioma, metricas } from "./metricas"
import type { EstadoNegocio } from "./modelo"
import { instrucciones } from "./instrucciones"
import { NEGOCIO, servicios } from "./negocio"
import { sumarDias, fechaEn } from "@/lib/tiempo"
import { REGION } from "./config"

// Miércoles 25 de noviembre de 2026, 15:00 en Montevideo (UTC-3).
const AHORA = Date.parse("2026-11-25T18:00:00Z")
const vacio = (): EstadoNegocio => ({
  ahora: AHORA,
  reservas: [],
  solicitudes: [],
  acciones: [],
  conversaciones: [],
  capacidades: ["agenda", "conocimiento", "pedidos", "derivar"],
  secuencia: 4820,
})
const MANANA = sumarDias(fechaEn(AHORA, REGION.zona), 1)

const corte = servicioPorId("corte")!

describe("agenda", () => {
  it("ofrece horarios dentro del horario de atención", () => {
    const r = horariosLibres([], corte, MANANA, AHORA)
    expect(r.ok && r.libres[0]).toBe("09:00")
    expect(r.ok && r.libres.at(-1)).toBe("19:30")
  })

  it("hoy no ofrece horarios que ya pasaron", () => {
    const r = horariosLibres([], corte, fechaEn(AHORA, REGION.zona), AHORA)
    expect(r.ok && r.libres.every((h) => h >= "16:00")).toBe(true)
  })

  it("el domingo no se atiende lo que sigue el horario del negocio", () => {
    expect(horariosLibres([], corte, "2026-11-29", AHORA)).toEqual({
      ok: false,
      motivo: "cerrado",
    })
  })

  it("un servicio con horario propio ofrece almuerzo y cena, no la tarde", () => {
    const mesa = servicioPorId("mesa-salon")!
    const r = horariosLibres([], mesa, MANANA, AHORA)
    expect(r.ok && r.libres).toContain("12:00")
    expect(r.ok && r.libres).toContain("22:30")
    expect(r.ok && r.libres).not.toContain("17:00")
  })
})

describe("ejecutar", () => {
  it("reserva y no deja pasar de los sillones que hay", () => {
    let e = vacio()
    const pedir = (id: string) =>
      ejecutar(
        e,
        "c1",
        "book_appointment",
        {
          servicio: "corte",
          fecha: MANANA,
          hora: "10:00",
          nombre: "Ana Pérez",
        },
        id
      )
    const uno = pedir("a1")
    expect(uno.ok).toBe(true)
    expect(uno.salida).toMatchObject({ confirmada: true, codigo: "R-4821" })
    e = uno.estado
    e = pedir("a2").estado
    e = pedir("a3").estado
    const cuatro = pedir("a4")
    expect(cuatro.ok).toBe(false)
    expect(cuatro.estado.acciones).toHaveLength(4)
  })

  it("valida la entrada con el mismo esquema que ve el modelo", () => {
    const r = ejecutar(
      vacio(),
      "c1",
      "book_appointment",
      { servicio: "corte" },
      "x"
    )
    expect(r.ok).toBe(false)
    expect(r.estado.reservas).toHaveLength(0)
  })

  it("cancela y reprograma por código", () => {
    let e = ejecutar(
      vacio(),
      "c1",
      "book_appointment",
      { servicio: "barba", fecha: MANANA, hora: "11:00", nombre: "Ana" },
      "a"
    ).estado
    e = ejecutar(
      e,
      "c1",
      "manage_booking",
      { codigo: "r-4821", accion: "reprogramar", fecha: MANANA, hora: "12:00" },
      "b"
    ).estado
    expect(e.reservas[0]).toMatchObject({ hora: "12:00", estado: "confirmada" })
    e = ejecutar(
      e,
      "c1",
      "manage_booking",
      { codigo: "R-4821", accion: "cancelar" },
      "c"
    ).estado
    expect(e.reservas[0]!.estado).toBe("cancelada")
  })

  it("calcula el total del pedido desde el catálogo", () => {
    const r = ejecutar(
      vacio(),
      "c1",
      "create_request",
      {
        tipo: "pedido",
        detalle: "2 aceites",
        productos: [{ id: "aceite", cantidad: 2 }],
        nombre: "Ana",
      },
      "a"
    )
    expect(r.estado.solicitudes[0]!.total).toBe(1180)
  })

  it("busca en la información del negocio y no inventa", () => {
    expect(
      ejecutar(
        vacio(),
        "c1",
        "search_knowledge",
        { consulta: "¿Aceptan tarjeta?" },
        "a"
      ).salida
    ).toMatchObject({ encontrado: true })
    expect(
      ejecutar(vacio(), "c1", "search_knowledge", { consulta: "zzz" }, "b")
        .salida
    ).toMatchObject({ encontrado: false })
  })
})

describe("agente general", () => {
  it("los guiones de ejemplo usan servicios y productos que existen", () => {
    const e = sembrar(vacio())
    const fallas = e.acciones.filter(
      // Un código que no existe es parte de un guion.
      (a) => !a.ok && a.herramienta !== "manage_booking"
    )
    expect(fallas.map((a) => a.salida)).toEqual([])
  })

  it("las instrucciones no traen el catálogo ni nombran rubros", () => {
    const texto = instrucciones({
      ahora: new Date(AHORA),
      capacidades: ["agenda", "conocimiento", "pedidos", "derivar"],
      canal: "chat",
    }).toLowerCase()
    for (const s of servicios(NEGOCIO))
      expect(texto).not.toContain(s.nombre.toLowerCase())
    for (const palabra of ["barber", "restaurant", "taller", "odontol"])
      expect(texto).not.toContain(palabra)
  })

  it.each([
    ["me chillan los frenos", "frenos"],
    ["mesa para 4", "mesa-salon"],
    ["un corte de pelo", "corte"],
    ["pomada", "pomada"],
  ])("el catálogo encuentra %s", (consulta, id) => {
    const r = ejecutar(vacio(), "c1", "search_catalog", { consulta }, "a")
    expect(
      (r.salida as { resultados: { id: string }[] }).resultados.map((x) => x.id)
    ).toContain(id)
  })

  it("las instrucciones solo nombran las herramientas activas", () => {
    const texto = instrucciones({
      ahora: new Date(AHORA),
      capacidades: ["agenda", "conocimiento"],
      canal: "voz",
    })
    expect(texto).toContain("check_availability")
    expect(texto).not.toContain("handoff_to_human")
    expect(texto).not.toContain("create_request")
    expect(texto).toContain(NEGOCIO.telefono)
  })
})

describe("historial y métricas", () => {
  it("siembra conversaciones coherentes con la agenda", () => {
    const e = sembrar(vacio())
    expect(e.conversaciones.length).toBe(72)
    expect(e.reservas.length).toBeGreaterThan(0)
    expect(
      e.acciones.every((a) =>
        e.conversaciones.some((c) => c.id === a.conversacion)
      )
    ).toBe(true)
  })

  it("las métricas salen del estado", () => {
    const e = sembrar(vacio())
    const m = metricas(e)
    // Las métricas son de hoy; la siembra cubre tres días.
    expect(m.conversaciones).toBeGreaterThan(0)
    expect(m.conversaciones).toBeLessThan(72)
    expect(m.resueltasPorAgente).toBeGreaterThan(0.5)
    expect(m.respuestaMedia).toBeGreaterThan(0)
    expect(m.minutosDeVoz).toBeGreaterThan(0)
    expect(actividad(e).length).toBeGreaterThan(48)
  })
})

describe("idioma", () => {
  it("reconoce español, inglés y portugués", () => {
    expect(detectarIdioma("Hola, ¿tienen turno para mañana?")).toBe("es")
    expect(detectarIdioma("Hi, I'd like to move my appointment")).toBe("en")
    expect(detectarIdioma("Olá, queria fazer um pedido")).toBe("pt")
  })
})

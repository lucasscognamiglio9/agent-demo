import { describe, expect, it } from "vitest"

import { horariosLibres, servicioPorId } from "./agenda"
import { ejecutar } from "./ejecutar"
import { sembrar } from "./historial"
import { detectarIdioma, metricas, porHoraDeHoy } from "./metricas"
import type { EstadoNegocio } from "./modelo"
import { sumarDias, fechaEn } from "@/lib/tiempo"
import { NEGOCIO } from "./config"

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
const MANANA = sumarDias(fechaEn(AHORA, NEGOCIO.zona), 1)

describe("agenda", () => {
  it("ofrece horarios dentro del horario de atención", () => {
    const r = horariosLibres([], servicioPorId("estandar")!, MANANA, AHORA)
    expect(r.ok && r.libres[0]).toBe("09:00")
    expect(r.ok && r.libres.at(-1)).toBe("18:00")
  })

  it("hoy no ofrece horarios que ya pasaron", () => {
    const r = horariosLibres(
      [],
      servicioPorId("estandar")!,
      fechaEn(AHORA, NEGOCIO.zona),
      AHORA
    )
    expect(r.ok && r.libres.every((h) => h >= "16:00")).toBe(true)
  })

  it("el domingo está cerrado", () => {
    expect(
      horariosLibres([], servicioPorId("estandar")!, "2026-11-29", AHORA)
    ).toEqual({ ok: false, motivo: "cerrado" })
  })
})

describe("ejecutar", () => {
  it("reserva y no deja pasar de la capacidad del equipo", () => {
    let e = vacio()
    const pedir = (id: string) =>
      ejecutar(
        e,
        "c1",
        "book_appointment",
        {
          servicio: "estandar",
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
    const tres = pedir("a3")
    expect(tres.ok).toBe(false)
    expect(tres.estado.acciones).toHaveLength(3)
  })

  it("valida la entrada con el mismo esquema que ve el modelo", () => {
    const r = ejecutar(
      vacio(),
      "c1",
      "book_appointment",
      { servicio: "estandar" },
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
      { servicio: "consulta", fecha: MANANA, hora: "11:00", nombre: "Ana" },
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
        detalle: "2 gift",
        productos: [{ id: "gift", cantidad: 2 }],
        nombre: "Ana",
      },
      "a"
    )
    expect(r.estado.solicitudes[0]!.total).toBe(3000)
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

describe("historial y métricas", () => {
  it("siembra conversaciones coherentes con la agenda", () => {
    const e = sembrar(vacio())
    expect(e.conversaciones.length).toBe(34)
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
    expect(m.conversaciones).toBe(34)
    expect(m.resueltasPorAgente).toBeGreaterThan(0.5)
    expect(m.respuestaMedia).toBeGreaterThan(0)
    expect(m.idiomas).toEqual(expect.arrayContaining(["es", "en", "pt"]))
    expect(m.minutosDeVoz).toBeGreaterThan(0)
    expect(porHoraDeHoy(e)).toHaveLength(24)
  })
})

describe("idioma", () => {
  it("reconoce español, inglés y portugués", () => {
    expect(detectarIdioma("Hola, ¿tienen turno para mañana?")).toBe("es")
    expect(detectarIdioma("Hi, I'd like to move my appointment")).toBe("en")
    expect(detectarIdioma("Olá, queria fazer um pedido")).toBe("pt")
  })
})

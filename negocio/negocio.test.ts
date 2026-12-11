import { describe, expect, it } from "vitest"

import { horariosLibres, servicioPorId } from "./agenda"
import { ejecutar } from "./ejecutar"
import { sembrar } from "./historial"
import { actividad, metricas } from "./metricas"
import type { EstadoNegocio } from "./modelo"
import { instrucciones } from "./instrucciones"
import { NEGOCIO, servicios } from "./negocio"
import { sumarDias, fechaEn } from "@/lib/tiempo"
import { REGION } from "./config"

// Miércoles 25 de noviembre de 2026, 12:00 en Dallas (UTC-6).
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

const backflow = servicioPorId("backflow")!

describe("agenda", () => {
  it("ofrece horarios dentro del horario de atención", () => {
    const r = horariosLibres([], backflow, MANANA, AHORA)
    expect(r.ok && r.libres[0]).toBe("07:00")
    expect(r.ok && r.libres.at(-1)).toBe("16:00")
  })

  it("hoy no ofrece horarios que ya pasaron", () => {
    const r = horariosLibres([], backflow, fechaEn(AHORA, REGION.zona), AHORA)
    expect(r.ok && r.libres.every((h) => h >= "13:00")).toBe(true)
  })

  it("el domingo no se atiende lo que sigue el horario del negocio", () => {
    expect(horariosLibres([], backflow, "2026-11-29", AHORA)).toEqual({
      ok: false,
      motivo: "cerrado",
    })
  })

  it("un servicio con horario propio atiende fuera del horario del negocio", () => {
    const emergencia = servicioPorId("emergencia")!
    const r = horariosLibres([], emergencia, MANANA, AHORA)
    expect(r.ok && r.libres).toContain("03:00")
    expect(r.ok && r.libres).toContain("23:00")
    expect(horariosLibres([], emergencia, "2026-11-29", AHORA).ok).toBe(true)
  })
})

describe("ejecutar", () => {
  it("reserva y no deja pasar de las cuadrillas que hay", () => {
    let e = vacio()
    const pedir = (id: string) =>
      ejecutar(
        e,
        "c1",
        "book_appointment",
        {
          servicio: "backflow",
          fecha: MANANA,
          hora: "10:00",
          nombre: "Maria Gonzalez",
        },
        id
      )
    const uno = pedir("a1")
    expect(uno.ok).toBe(true)
    expect(uno.salida).toMatchObject({ confirmada: true, codigo: "R-4821" })
    e = uno.estado
    e = pedir("a2").estado
    e = pedir("a3").estado
    e = pedir("a4").estado
    const cinco = pedir("a5")
    expect(cinco.ok).toBe(false)
    expect(cinco.estado.acciones).toHaveLength(5)
  })

  it("valida la entrada con el mismo esquema que ve el modelo", () => {
    const r = ejecutar(
      vacio(),
      "c1",
      "book_appointment",
      { servicio: "backflow" },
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
      { servicio: "fixtures", fecha: MANANA, hora: "11:00", nombre: "Ana" },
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

  it("registra un presupuesto sin total", () => {
    const r = ejecutar(
      vacio(),
      "c1",
      "create_request",
      {
        tipo: "presupuesto",
        detalle: "Plumbing bid for a new school",
        nombre: "Ana",
      },
      "a"
    )
    expect(r.salida).toMatchObject({ registrado: true, codigo: "P-4821" })
    expect(r.estado.solicitudes[0]!.total).toBeUndefined()
  })

  it("busca en la información del negocio y no inventa", () => {
    expect(
      ejecutar(
        vacio(),
        "c1",
        "search_knowledge",
        { consulta: "What are your office hours?" },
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

  it("los guiones funcionan cualquier día y a cualquier hora", () => {
    for (let h = 0; h < 7 * 24; h += 3) {
      const e = sembrar({ ...vacio(), ahora: AHORA + h * 3_600_000 })
      const fallas = e.acciones.filter(
        (a) => !a.ok && a.herramienta !== "manage_booking"
      )
      expect(fallas.map((a) => a.salida)).toEqual([])
    }
  }, 30_000)

  it("las instrucciones no traen el catálogo ni nombran rubros", () => {
    const texto = instrucciones({
      ahora: new Date(AHORA),
      capacidades: ["agenda", "conocimiento", "pedidos", "derivar"],
      canal: "chat",
    }).toLowerCase()
    for (const s of servicios(NEGOCIO))
      expect(texto).not.toContain(s.nombre.toLowerCase())
    for (const palabra of ["plumb", "boiler", "grease", "sewer"])
      expect(texto).not.toContain(palabra)
  })

  it.each([
    ["the boiler won't fire", "boiler"],
    ["annual backflow test", "backflow"],
    ["grease trap pump out", "grease-trap"],
    ["toilets running nonstop", "fixtures"],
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
    expect(e.conversaciones.length).toBe(48)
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
    expect(m.conversaciones).toBeLessThan(48)
    expect(m.minutosDeVoz).toBeGreaterThan(0)
    expect(actividad(e).length).toBeGreaterThan(48)
  })
})

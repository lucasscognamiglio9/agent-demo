// @vitest-environment jsdom
import { render, screen } from "@testing-library/react"
import { createAgent } from "@ui-sdk/react/agent"
import { beforeAll, expect, test } from "vitest"

import { negocio } from "@/negocio/store"
import { Demo } from "./demo"

const agente = createAgent()

beforeAll(() => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes("min-width"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }) as unknown as MediaQueryList
})

test("un agente encuentra y usa los controles de la demo", async () => {
  render(
    <Demo
      modeloTexto="spacexai/grok-4.7"
      modeloVoz="spacexai/grok-voice-3.0"
      voz="carina"
    />
  )
  // El panel y sus pestañas llegan en chunks propios (next/dynamic).
  await screen.findByRole("tablist", {}, { timeout: 5000 })

  const componentes = agente
    .snapshot()
    .filter(
      (e) => !e.offPage && e.component !== "more" && e.component !== "closed"
    )
  for (const e of componentes)
    expect(e.label, `${e.component} ${e.ref} no tiene nombre`).toBeTruthy()

  const nombres = componentes.map((e) => e.label)
  for (const nombre of [
    "Secciones del panel",
    "Tema oscuro",
    "Mensaje",
    "Llamar",
  ]) {
    expect(nombres, `falta ${nombre}`).toContain(nombre)
  }

  const ir = await agente.act({
    steps: [
      { ref: "Secciones del panel", action: "setValue", args: ["Capacidades"] },
    ],
  })
  expect(ir.ok, ir.error?.message).toBe(true)
  expect(
    screen
      .getByRole("tab", { name: "Capacidades" })
      .getAttribute("aria-selected")
  ).toBe("true")

  await screen.findAllByRole("switch", {}, { timeout: 5000 })
  const antes = negocio.leer().capacidades.includes("pedidos")
  const apagar = await agente.act({
    // Liquid Glass's Switch puts the description inside its <label>, so it is part of the name.
    steps: [
      {
        ref: "Tomar pedidos y presupuestosLos deja registrados para que el equipo los siga",
        action: "toggle",
      },
    ],
  })
  expect(apagar.ok, apagar.error?.message).toBe(true)
  expect(negocio.leer().capacidades.includes("pedidos")).toBe(!antes)

  const escribir = await agente.act({
    steps: [{ ref: "Mensaje", action: "setValue", args: ["Hola"] }],
  })
  expect(escribir.ok, escribir.error?.message).toBe(true)
  expect(
    screen.getByRole<HTMLButtonElement>("button", { name: "Enviar mensaje" })
      .disabled
  ).toBe(false)
})

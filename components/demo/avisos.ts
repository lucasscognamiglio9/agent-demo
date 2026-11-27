"use client"

import { toast } from "@ui-sdk/react/toast"

import { esHerramienta } from "@/negocio/herramientas"
import { resumir } from "@/negocio/resumen"

const AVISAN = new Set([
  "book_appointment",
  "manage_booking",
  "create_request",
  "handoff_to_human",
])

export function avisar(herramienta: string, salida: unknown) {
  if (!esHerramienta(herramienta) || !AVISAN.has(herramienta)) return
  const r = resumir(herramienta, salida)
  if (r.tono === "error") return
  toast(r.codigo ? `${r.titulo} · ${r.codigo}` : r.titulo, {
    description: r.detalle.filter(Boolean).join(" · "),
  })
}

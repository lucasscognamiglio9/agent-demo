"use client"

import { useSyncExternalStore } from "react"

/** La misma que `lg` de Tailwind: desde acá se ve el panel junto al celular. */
export const PANTALLA_DE_ESCRITORIO = "(min-width: 1024px)"

function suscribir(avisar: () => void) {
  const consulta = window.matchMedia(PANTALLA_DE_ESCRITORIO)
  consulta.addEventListener("change", avisar)
  return () => consulta.removeEventListener("change", avisar)
}

export function useEsEscritorio() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(PANTALLA_DE_ESCRITORIO).matches,
    () => true
  )
}

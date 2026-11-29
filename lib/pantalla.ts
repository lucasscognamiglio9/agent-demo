"use client"

import { useSyncExternalStore } from "react"

const ESCRITORIO = "(min-width: 1024px)"

function suscribir(avisar: () => void) {
  const consulta = window.matchMedia(ESCRITORIO)
  consulta.addEventListener("change", avisar)
  return () => consulta.removeEventListener("change", avisar)
}

export function useEsEscritorio() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(ESCRITORIO).matches,
    () => true
  )
}

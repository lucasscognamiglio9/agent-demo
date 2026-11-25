"use client"

import { useEffect, useRef } from "react"

export function useAlFondo<T extends HTMLElement>(cambio: unknown) {
  const ref = useRef<T>(null)
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" })
  }, [cambio])
  return ref
}

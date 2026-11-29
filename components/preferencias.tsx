"use client"

import { Preferences, usePreference } from "@ui-sdk/react/preferences"
import { useEffect } from "react"

import { esquema } from "@/lib/esquema"

// AI Elements lee el tema de la clase `dark` en <html>, la convención de shadcn.
function ClaseOscura() {
  const { resolved } = usePreference(esquema)
  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolved === "dark")
  }, [resolved])
  return null
}

export function Preferencias({ children }: { children: React.ReactNode }) {
  return (
    <Preferences preferences={[esquema]}>
      <ClaseOscura />
      {children}
    </Preferences>
  )
}

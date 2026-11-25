"use client"

import { Persona, type PersonaState } from "@/components/ai-elements/persona"

const ESTADOS: [PersonaState, string][] = [
  ["idle", "En espera"],
  ["listening", "Escuchando"],
  ["thinking", "Pensando"],
  ["speaking", "Hablando"],
  ["asleep", "Silenciado"],
]

export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center bg-page p-10">
      <ul className="grid grid-cols-5 gap-10">
        {ESTADOS.map(([estado, nombre]) => (
          <li key={estado} className="flex flex-col items-center gap-3">
            <Persona state={estado} variant="opal" className="size-48" />
            <span className="text-sm text-ink-2">{nombre}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}

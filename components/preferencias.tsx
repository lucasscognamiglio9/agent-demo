"use client"

import { Preferences } from "@ui-sdk/react/preferences"

import { esquema } from "@/lib/esquema"

export function Preferencias({ children }: { children: React.ReactNode }) {
  return <Preferences preferences={[esquema]}>{children}</Preferences>
}

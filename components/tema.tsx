"use client"

import { ThemeProvider } from "next-themes"

/** Claro por defecto (es como se graba el video); el panel tiene el interruptor. */
export function Tema({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      {children}
    </ThemeProvider>
  )
}

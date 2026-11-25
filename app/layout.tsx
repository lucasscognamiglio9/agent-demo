import type { Metadata } from "next"
import { GeistMono } from "geist/font/mono"
import { GeistSans } from "geist/font/sans"

import "./globals.css"
import { Tema } from "@/components/tema"

export const metadata: Metadata = {
  title: "Agente · Demo",
  description: "Un agente que atiende por chat y por voz, con el panel del negocio en vivo.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-UY" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body>
        <Tema>{children}</Tema>
      </body>
    </html>
  )
}

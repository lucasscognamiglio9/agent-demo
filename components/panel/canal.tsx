import type { Icon } from "@phosphor-icons/react"
import {
  ChatText,
  FacebookLogo,
  Globe,
  PhoneCall,
} from "@phosphor-icons/react/ssr"

import type { Canal } from "@/negocio/modelo"

export const CANALES: Record<Canal, { nombre: string; Icono: Icon }> = {
  whatsapp: { nombre: "SMS", Icono: ChatText },
  instagram: { nombre: "Facebook", Icono: FacebookLogo },
  web: { nombre: "Website chat", Icono: Globe },
  voz: { nombre: "Phone call", Icono: PhoneCall },
}

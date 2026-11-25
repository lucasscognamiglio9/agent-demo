import type { Icon } from "@phosphor-icons/react"
import {
  Globe,
  InstagramLogo,
  PhoneCall,
  WhatsappLogo,
} from "@phosphor-icons/react/ssr"

import type { Canal } from "@/negocio/modelo"

export const CANALES: Record<Canal, { nombre: string; Icono: Icon }> = {
  whatsapp: { nombre: "WhatsApp", Icono: WhatsappLogo },
  instagram: { nombre: "Instagram", Icono: InstagramLogo },
  web: { nombre: "Web", Icono: Globe },
  voz: { nombre: "Llamada", Icono: PhoneCall },
}

import { Globe, InstagramLogo, PhoneCall, WhatsappLogo, type Icon } from "@phosphor-icons/react"

import type { Canal } from "@/negocio/modelo"

export const CANALES: Record<Canal, { nombre: string; Icono: Icon }> = {
  whatsapp: { nombre: "WhatsApp", Icono: WhatsappLogo },
  instagram: { nombre: "Instagram", Icono: InstagramLogo },
  web: { nombre: "Web", Icono: Globe },
  voz: { nombre: "Llamada", Icono: PhoneCall },
}

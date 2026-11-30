import { Avatar, AvatarFallback } from "@ui-sdk/react/avatar"
import { cn } from "@/lib/cn"

import { iniciales } from "@/lib/formato"
import type { Conversacion } from "@/negocio/modelo"
import { CANALES } from "./canal"

export function AvatarCliente({
  c,
  className,
}: {
  c: Conversacion
  className?: string
}) {
  const { Icono, nombre } = CANALES[c.canal]
  return (
    <span aria-hidden="true" className={cn("relative shrink-0", className)}>
      <Avatar className="size-full bg-subtle text-xs font-medium">
        <AvatarFallback>{iniciales(c.cliente.nombre)}</AvatarFallback>
      </Avatar>
      <span
        title={nombre}
        className="absolute -right-0.5 -bottom-0.5 grid size-4 place-items-center rounded-full bg-bg ring-2 ring-bg"
      >
        <Icono weight="fill" aria-hidden="true" className="size-3 text-ink-2" />
      </span>
    </span>
  )
}

export function estadoDe(c: Conversacion) {
  if (c.enVivo) return "vivo" as const
  if (c.control === "equipo") return "equipo" as const
  if (c.atencion && !c.resuelta) return "atencion" as const
  return undefined
}

const ESTADOS = {
  vivo: { texto: "En vivo", clase: "bg-green/12 text-green" },
  equipo: { texto: "Atiende el equipo", clase: "bg-subtle text-ink" },
  atencion: { texto: "Espera al equipo", clase: "bg-amber/12 text-amber" },
} as const

export function EstadoConversacion({ c }: { c: Conversacion }) {
  const estado = estadoDe(c)
  if (!estado) return null
  const { texto, clase } = ESTADOS[estado]
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full px-2 text-micro font-medium",
        clase
      )}
    >
      {estado === "vivo" && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current motion-safe:animate-pulse"
        />
      )}
      {texto}
    </span>
  )
}

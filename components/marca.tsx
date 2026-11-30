import { cn } from "@/lib/cn"

import { NEGOCIO } from "@/negocio/negocio"

export function Marca({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center bg-ink font-medium text-bg",
        className
      )}
    >
      {NEGOCIO.nombre[0]}
    </span>
  )
}

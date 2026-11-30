import { cn } from "cn"

import { useRubro } from "@/negocio/store"

export function Marca({ className }: { className?: string }) {
  const rubro = useRubro()
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center bg-ink font-medium text-bg",
        className
      )}
    >
      {rubro.nombre[0]}
    </span>
  )
}

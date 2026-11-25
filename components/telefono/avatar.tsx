import { cn } from "cn"

/** El avatar del agente: los colores del orb, quietos. */
export function AvatarAgente({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full",
        "bg-[radial-gradient(circle_at_32%_28%,#ffffff_0%,#e8ece9_30%,#b7d3c8_62%,#e9d3c6_100%)]",
        "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]",
        className
      )}
    />
  )
}

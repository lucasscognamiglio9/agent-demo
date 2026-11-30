import { cn } from "@/lib/cn"

export function Tarjeta({
  titulo,
  extra,
  className,
  children,
}: {
  titulo?: string
  extra?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      className={cn("flex min-h-0 flex-col rounded-xl border bg-bg", className)}
    >
      {titulo && (
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b px-4">
          <h2 className="text-sm font-medium">{titulo}</h2>
          {extra && (
            <div className="flex items-center gap-2 text-ui text-ink-2">
              {extra}
            </div>
          )}
        </header>
      )}
      {children}
    </section>
  )
}

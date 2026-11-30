import { cn } from "@/lib/cn"

/** Un bloque gris que ocupa el lugar de algo que todavía carga. */
function Bloque({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "block rounded-md bg-subtle motion-safe:animate-pulse",
        className
      )}
    />
  )
}

/** Envuelve un esqueleto: lo anuncia una vez y esconde los bloques a los lectores de pantalla. */
function Cargando({
  nombre,
  className,
  children,
}: {
  nombre: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Cargando {nombre}</span>
      <div aria-hidden="true" className="contents">
        {children}
      </div>
    </div>
  )
}

function Tarjeta({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <div className={cn("rounded-xl border bg-bg", className)}>{children}</div>
  )
}

function Filas({ cantidad }: { cantidad: number }) {
  return Array.from({ length: cantidad }, (_, i) => (
    <div key={i} className="flex items-center gap-3 px-4 py-3">
      <Bloque className="size-9 rounded-full" />
      <div className="flex-1 space-y-2">
        <Bloque className="h-3 w-1/3" />
        <Bloque className="h-3 w-2/3" />
      </div>
    </div>
  ))
}

function EsqueletoResumen() {
  return (
    <Cargando
      nombre="el resumen"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6"
    >
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Tarjeta key={i} className="h-[7.25rem] space-y-3 p-4">
            <Bloque className="h-3 w-1/2" />
            <Bloque className="h-7 w-1/3" />
            <Bloque className="h-3 w-2/3" />
          </Tarjeta>
        ))}
      </div>
      <Tarjeta className="flex h-[32rem] overflow-hidden">
        <div className="w-80 shrink-0 border-r">
          <div className="p-3">
            <Bloque className="h-8 w-full" />
          </div>
          <Filas cantidad={6} />
        </div>
        <div className="flex-1 space-y-4 p-6">
          <Bloque className="h-10 w-1/2 rounded-2xl" />
          <Bloque className="ml-auto h-14 w-2/3 rounded-2xl" />
          <Bloque className="h-10 w-1/3 rounded-2xl" />
        </div>
      </Tarjeta>
    </Cargando>
  )
}

export function EsqueletoAgenda() {
  return (
    <Cargando
      nombre="la agenda"
      className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6"
    >
      <div className="grid grid-cols-[320px_minmax(0,1fr)] gap-6">
        <Tarjeta className="h-[19.5rem] p-4">
          <Bloque className="mx-auto mb-5 h-4 w-1/2" />
          <div className="grid grid-cols-7 gap-3">
            {Array.from({ length: 35 }, (_, i) => (
              <Bloque key={i} className="aspect-square rounded-full" />
            ))}
          </div>
        </Tarjeta>
        <Tarjeta className="space-y-3 p-4">
          <Bloque className="h-4 w-1/3" />
          {Array.from({ length: 4 }, (_, i) => (
            <Bloque key={i} className="h-14 w-full" />
          ))}
        </Tarjeta>
      </div>
      <Tarjeta>
        <Filas cantidad={4} />
      </Tarjeta>
    </Cargando>
  )
}

export function EsqueletoCapacidades() {
  return (
    <Cargando
      nombre="las capacidades"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6"
    >
      <Tarjeta>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <Bloque className="h-7 w-16 rounded-full" />
            <div className="flex-1 space-y-2">
              <Bloque className="h-3 w-1/3" />
              <Bloque className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta>
        <Filas cantidad={4} />
      </Tarjeta>
    </Cargando>
  )
}

/** El panel entero, mientras arma el estado del negocio en el navegador. */
export function EsqueletoPanel() {
  return (
    <div className="flex h-full min-h-0 flex-col bg-page">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b bg-bg px-6">
        <Bloque className="h-10 w-96 rounded-full" />
        <Bloque className="ml-auto size-8 rounded-md" />
      </div>
      <EsqueletoResumen />
    </div>
  )
}

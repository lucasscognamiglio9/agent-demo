"use client"

import { CaretLeft, CaretRight } from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeading,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar"
import { cn } from "cn"
import { useState } from "react"

import { Desplazable } from "@/components/desplazable"
import { GlassButton } from "@/components/liquid-glass"
import {
  aMinutos,
  deMinutos,
  diaDeSemana,
  esFecha,
  fechaEn,
  type Fecha,
} from "@/lib/tiempo"
import { servicioPorId } from "@/negocio/agenda"
import { REGION, type Rubro } from "@/negocio/config"
import { rubroDe } from "@/negocio/rubros"
import type { EstadoNegocio, Reserva } from "@/negocio/modelo"
import { CANALES } from "./canal"
import { Tarjeta } from "./tarjeta"

function tituloDelDia(fecha: Fecha) {
  const texto = new Intl.DateTimeFormat(REGION.idioma, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${fecha}T12:00:00Z`))
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function Turno({
  rubro,
  r,
  canal,
  onAbrir,
}: {
  rubro: Rubro
  r: Reserva
  canal?: keyof typeof CANALES
  onAbrir?: () => void
}) {
  const servicio = servicioPorId(rubro, r.servicio)
  const Icono = canal && CANALES[canal].Icono
  const cancelada = r.estado === "cancelada"
  return (
    <li className="grid grid-cols-[56px_1fr] gap-3">
      <span className="pt-2.5 text-right font-mono text-xs text-ink-2 tabular-nums">
        {r.hora}
      </span>
      <Button
        disabled={!onAbrir}
        onClick={onAbrir}
        data-variant="fila"
        className={cn(
          "flex-col items-stretch gap-0.5 rounded-lg border-l-2 bg-subtle px-3 py-2",
          cancelada ? "border-l-line-strong opacity-60" : "border-l-blue"
        )}
      >
        <span className="flex items-center gap-2">
          <span
            className={cn("truncate font-medium", cancelada && "line-through")}
          >
            {r.nombre}
          </span>
          {Icono && (
            <Icono
              aria-label={CANALES[canal].nombre}
              className="size-3.5 shrink-0 text-ink-2"
            />
          )}
          <span className="ml-auto font-mono text-xs text-ink-2">
            {r.codigo}
          </span>
        </span>
        <span className="text-[13px] text-ink-2">
          {servicio?.nombre} · {deMinutos(aMinutos(r.hora) + r.minutos)} fin
          {r.personas ? ` · ${r.personas} personas` : ""}
          {cancelada ? " · Cancelada" : ""}
        </span>
      </Button>
    </li>
  )
}

export function Agenda({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (conversacion: string) => void
}) {
  const rubro = rubroDe(estado.rubro)
  const hoy = fechaEn(estado.ahora, REGION.zona)
  const porDia = new Map<string, Reserva[]>()
  for (const r of estado.reservas) {
    porDia.set(r.fecha, [...(porDia.get(r.fecha) ?? []), r])
  }
  // Abre en hoy si hay turnos; si no, en el próximo día que tenga.
  const [dia, setDia] = useState<Fecha>(() => {
    if (porDia.has(hoy)) return hoy
    const proximo = [...porDia.keys()].filter((f) => f > hoy).sort()[0]
    return proximo && esFecha(proximo) ? proximo : hoy
  })
  const delDia = (porDia.get(dia) ?? []).sort((a, b) =>
    a.hora.localeCompare(b.hora)
  )
  const tramos = rubro.horario[diaDeSemana(dia) as keyof Rubro["horario"]]
  const activas = delDia.filter((r) => r.estado === "confirmada").length
  const canalDe = (id?: string) =>
    estado.conversaciones.find((c) => c.id === id)?.canal

  return (
    <Desplazable nombre="Agenda">
      <div className="mx-auto grid max-w-5xl grid-cols-[320px_minmax(0,1fr)] items-start gap-6 p-6">
        <Tarjeta className="p-3">
          <Calendar
            value={dia}
            onValueChange={(v) =>
              typeof v === "string" && esFecha(v) && setDia(v)
            }
            today={hoy}
            timeZone={REGION.zona}
            locale={REGION.idioma}
            weekdayFormat="narrow"
            fixedWeeks
            className="w-full border-0 p-0"
          >
            <div className="flex w-full items-center justify-between gap-2 p-1 pb-3">
              <GlassButton asChild size="sm" className="w-8 !px-0">
                <CalendarPrevious aria-label="Mes anterior">
                  <CaretLeft aria-hidden="true" />
                </CalendarPrevious>
              </GlassButton>
              <CalendarHeading className="flex-1 text-center text-sm font-medium first-letter:uppercase" />
              <GlassButton asChild size="sm" className="w-8 !px-0">
                <CalendarNext aria-label="Mes siguiente">
                  <CaretRight aria-hidden="true" />
                </CalendarNext>
              </GlassButton>
            </div>
            <CalendarGrid className="w-full">
              <CalendarWeekdays>
                {(index) => <CalendarWeekday index={index} />}
              </CalendarWeekdays>
              <CalendarWeeks>
                {(cell) => (
                  <CalendarDay value={cell.date}>
                    {(d) => {
                      const cantidad = (porDia.get(d.date) ?? []).filter(
                        (r) => r.estado === "confirmada"
                      ).length
                      return (
                        <span className="relative flex flex-col items-center">
                          {d.label}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute -bottom-1.5 size-1 rounded-full",
                              cantidad ? "bg-blue" : "bg-transparent",
                              d.selected && cantidad && "bg-current"
                            )}
                          />
                          {cantidad > 0 && (
                            <span className="sr-only">
                              , {cantidad} {rubro.palabra.varias}
                            </span>
                          )}
                        </span>
                      )
                    }}
                  </CalendarDay>
                )}
              </CalendarWeeks>
            </CalendarGrid>
          </Calendar>
        </Tarjeta>

        <Tarjeta
          titulo={
            dia === hoy ? `Hoy · ${tituloDelDia(dia)}` : tituloDelDia(dia)
          }
          extra={
            tramos ? (
              <span className="tabular-nums">
                {tramos.map(([a, b]) => `${a}–${b}`).join(" · ")} · {activas}{" "}
                {activas === 1 ? rubro.palabra.una : rubro.palabra.varias}
              </span>
            ) : (
              "Cerrado"
            )
          }
        >
          {delDia.length ? (
            <ol className="flex flex-col gap-2 p-4">
              {delDia.map((r) => (
                <Turno
                  key={r.codigo}
                  rubro={rubro}
                  r={r}
                  canal={canalDe(r.conversacion)}
                  onAbrir={
                    r.conversacion
                      ? () => onAbrir(r.conversacion as string)
                      : undefined
                  }
                />
              ))}
            </ol>
          ) : (
            <p className="px-4 py-12 text-center text-[13px] text-ink-2">
              {tramos
                ? `Sin ${rubro.palabra.varias}. El agente ofrece estos horarios cuando alguien pide.`
                : "Ese día el negocio está cerrado."}
            </p>
          )}
        </Tarjeta>
      </div>
    </Desplazable>
  )
}

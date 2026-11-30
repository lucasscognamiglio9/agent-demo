"use client"

import { Button } from "@ui-sdk/react/button"
import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter"
import { cn } from "cn"
import { useEffect, useState } from "react"

import { ICONOS } from "@/components/accion"
import { Desplazable } from "@/components/desplazable"
import { dolares, entero, minutosYSegundos } from "@/lib/formato"
import { PRECIOS, vozPorMinuto } from "@/lib/precios"
import { actividad, metricas } from "@/negocio/metricas"
import type { Accion, Conversacion, EstadoNegocio } from "@/negocio/modelo"
import { resumir } from "@/negocio/resumen"
import { CANALES } from "./canal"
import { AvatarCliente, EstadoConversacion } from "./cliente"
import { Tarjeta } from "./tarjeta"

function Metrica({
  titulo,
  valor,
  detalle,
  children,
}: {
  titulo: string
  valor: string
  detalle: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col rounded-xl border bg-bg p-4">
      <dt className="text-[13px] text-ink-2">{titulo}</dt>
      <dd className="mt-1.5 text-[28px] leading-none font-semibold tracking-tight tabular-nums">
        {valor}
      </dd>
      <dd className="mt-2 text-xs text-ink-2">{detalle}</dd>
      {children}
    </div>
  )
}

function Reloj({ desde }: { desde: number }) {
  const [ahora, setAhora] = useState(desde)
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return <>{minutosYSegundos(Math.max(0, ahora - desde))}</>
}

const AUTOR = { cliente: "Cliente", agente: "Agente", equipo: "Equipo" }

function EnVivo({
  c,
  accion,
  onAbrir,
}: {
  c: Conversacion
  accion?: Accion
  onAbrir: () => void
}) {
  const ultimos = c.mensajes.slice(-2)
  const r = accion && resumir(accion.herramienta, accion.salida)
  const IconoAccion = accion && ICONOS[accion.herramienta]
  return (
    <li className="motion-safe:animate-[subir_300ms_cubic-bezier(.2,.8,.2,1)]">
      <Button
        onClick={onAbrir}
        data-variant="fila"
        className="flex-col items-stretch gap-3 rounded-xl border border-green/30 bg-green/[0.04] p-4"
      >
        <span className="flex items-center gap-3">
          <AvatarCliente c={c} className="size-9" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block font-medium">{c.cliente.nombre}</span>
            <span className="text-xs text-ink-2">
              {CANALES[c.canal].nombre} ·{" "}
              <span className="tabular-nums">
                <Reloj desde={c.inicio} />
              </span>
            </span>
          </span>
          <EstadoConversacion c={c} />
        </span>
        <span className="flex flex-col gap-1">
          {ultimos.map((m) => (
            <span
              key={m.id}
              className={cn(
                "line-clamp-2 text-[13px] leading-snug",
                m.autor === "cliente" ? "text-ink-2" : "text-ink"
              )}
            >
              <span className="font-medium">{AUTOR[m.autor]}</span> {m.texto}
            </span>
          ))}
          {!ultimos.length && (
            <span className="text-[13px] text-ink-2">Empezando…</span>
          )}
        </span>
        {r && IconoAccion && (
          <span className="flex items-center gap-2 text-xs text-ink-2">
            <IconoAccion
              weight="fill"
              aria-hidden="true"
              className="size-3.5"
            />
            {r.titulo}
            {r.codigo && <span className="font-mono">{r.codigo}</span>}
          </span>
        )}
      </Button>
    </li>
  )
}

const DIA = new Intl.DateTimeFormat("es-UY", {
  weekday: "short",
  day: "numeric",
  timeZone: "UTC",
})
const nombreDelDia = (fecha: string, hoy: string) =>
  fecha === hoy ? "Hoy" : DIA.format(new Date(`${fecha}T12:00:00Z`))

/** Conversaciones por hora de los últimos tres días, con la hora pico marcada. */
function Actividad({ estado }: { estado: EstadoNegocio }) {
  const horas = actividad(estado)
  const hoy = horas.at(-1)!.fecha
  const maximo = Math.max(1, ...horas.map((h) => h.cantidad))
  const pico = horas.reduce((a, b) => (b.cantidad > a.cantidad ? b : a))
  const total = horas.reduce((s, h) => s + h.cantidad, 0)
  return (
    <Tarjeta
      titulo="Actividad de los últimos 3 días"
      extra={
        pico.cantidad > 0 && (
          <span>
            Pico: {nombreDelDia(pico.fecha, hoy).toLowerCase()} a las{" "}
            {pico.hora} h ·{" "}
            <span className="tabular-nums">{pico.cantidad}</span>
          </span>
        )
      }
    >
      <div className="p-4">
        <div
          role="img"
          aria-label={`${total} conversaciones en los últimos tres días. Pico ${nombreDelDia(pico.fecha, hoy).toLowerCase()} a las ${pico.hora} horas, con ${pico.cantidad}.`}
          className="flex h-40 items-end gap-[2px]"
        >
          {horas.map((h, i) => (
            <span
              key={h.desde}
              title={`${nombreDelDia(h.fecha, hoy)} ${h.hora} h · ${h.cantidad}`}
              className={cn(
                "flex-1 origin-bottom rounded-[2px] motion-safe:animate-[crecer_600ms_cubic-bezier(.2,.8,.2,1)_both]",
                h === pico && h.cantidad
                  ? "bg-blue"
                  : h.cantidad
                    ? "bg-blue/35"
                    : "bg-line",
                h.hora === 0 && i > 0 && "ml-1.5"
              )}
              style={{
                height: `${h.cantidad ? Math.max(8, (h.cantidad / maximo) * 100) : 3}%`,
                animationDelay: `${i * 6}ms`,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex text-[11px] text-ink-2">
          {[...new Set(horas.map((h) => h.fecha))].map((fecha) => (
            <span
              key={fecha}
              style={{
                flexGrow: horas.filter((h) => h.fecha === fecha).length,
              }}
              className="border-l border-line pl-1.5 first:border-0 first:pl-0"
            >
              {nombreDelDia(fecha, hoy)}
            </span>
          ))}
        </div>
      </div>
    </Tarjeta>
  )
}

export function Resumen({
  estado,
  onAbrir,
  children,
}: {
  estado: EstadoNegocio
  onAbrir: (id: string) => void
  /** Las conversaciones, al final del resumen. */
  children: React.ReactNode
}) {
  const m = metricas(estado)
  // Solo las llamadas en curso: un chat no se considera en vivo.
  const vivas = estado.conversaciones.filter((c) => c.enVivo)
  const usoDeCreditos = Math.min(
    1,
    m.costeDeVoz / PRECIOS.creditosGratisCada30Dias
  )
  const ultimaAccion = (id: string) =>
    estado.acciones.findLast((a) => a.conversacion === id)

  return (
    <Desplazable nombre="Resumen">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <dl className="grid grid-cols-3 gap-4">
          <Metrica
            titulo="Conversaciones en 3 días"
            valor={entero(m.conversaciones)}
            detalle={`${entero(m.conversaciones - m.llamadas)} por chat · ${entero(m.llamadas)} llamadas`}
          />
          <Metrica
            titulo="Minutos en llamada"
            valor={entero(m.minutosDeVoz)}
            detalle={
              m.llamadaMedia
                ? `${minutosYSegundos(m.llamadaMedia)} por llamada`
                : "Sin llamadas todavía"
            }
          />
          <Metrica
            titulo="Costo de voz"
            valor={dolares(m.costeDeVoz)}
            detalle={`${dolares(vozPorMinuto)} por minuto · ${Math.round(usoDeCreditos * 100)} % de los US$ ${PRECIOS.creditosGratisCada30Dias} gratis`}
          >
            <Meter
              value={usoDeCreditos}
              max={1}
              aria-label="Créditos gratis usados"
              className="mt-3 w-full min-w-0"
            >
              <MeterTrack className="h-1">
                <MeterIndicator />
              </MeterTrack>
            </Meter>
          </Metrica>
        </dl>

        <Actividad estado={estado} />

        {/* Aparece solo mientras hay una llamada en curso. */}
        {vivas.length > 0 && (
          <Tarjeta
            titulo="En vivo"
            extra={<span className="tabular-nums">{vivas.length} ahora</span>}
            className="motion-safe:animate-[subir_300ms_cubic-bezier(.2,.8,.2,1)]"
          >
            <ul className="grid grid-cols-2 gap-3 p-3">
              {vivas.map((c) => (
                <EnVivo
                  key={c.id}
                  c={c}
                  accion={ultimaAccion(c.id)}
                  onAbrir={() => onAbrir(c.id)}
                />
              ))}
            </ul>
          </Tarjeta>
        )}

        {children}
      </div>
    </Desplazable>
  )
}

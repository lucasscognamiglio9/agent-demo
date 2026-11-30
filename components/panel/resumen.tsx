"use client"

import { ArrowRight } from "@phosphor-icons/react"
import { Button } from "@ui-sdk/react/button"
import { Meter, MeterIndicator, MeterTrack } from "@ui-sdk/react/meter"
import { cn } from "cn"
import { useEffect, useState } from "react"

import { ICONOS } from "@/components/accion"
import { Desplazable } from "@/components/desplazable"
import { GlassButton } from "@/components/liquid-glass"
import { dolares, entero, haceCuanto, minutosYSegundos } from "@/lib/formato"
import { PRECIOS, vozPorMinuto } from "@/lib/precios"
import { metricas, porHoraDeHoy } from "@/negocio/metricas"
import type { Accion, Conversacion, EstadoNegocio } from "@/negocio/modelo"
import { resumir } from "@/negocio/resumen"
import { ultimaActividad } from "./bandeja"
import { CANALES } from "./canal"
import { AvatarCliente, EstadoConversacion, estadoDe } from "./cliente"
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

function Fila({
  c,
  ahora,
  onAbrir,
}: {
  c: Conversacion
  ahora: number
  onAbrir: () => void
}) {
  return (
    <li>
      <Button onClick={onAbrir} data-variant="fila" className="gap-3 px-4 py-3">
        <AvatarCliente c={c} className="size-8" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium">{c.cliente.nombre}</span>
            <EstadoConversacion c={c} />
          </span>
          <span className="block truncate text-[13px] text-ink-2">
            {estadoDe(c) === "atencion" ? c.atencion : c.mensajes.at(-1)?.texto}
          </span>
        </span>
        <span className="shrink-0 text-xs text-ink-2 tabular-nums">
          {haceCuanto(ultimaActividad(c), ahora)}
        </span>
      </Button>
    </li>
  )
}

function PorHora({ estado }: { estado: EstadoNegocio }) {
  const horas = porHoraDeHoy(estado)
  const maximo = Math.max(1, ...horas.map((h) => h.cantidad))
  const pico = horas.reduce((a, b) => (b.cantidad > a.cantidad ? b : a))
  return (
    <Tarjeta
      titulo="Actividad de hoy"
      extra={
        pico.cantidad > 0 && (
          <span>
            Pico a las {pico.hora} h ·{" "}
            <span className="tabular-nums">{pico.cantidad}</span>
          </span>
        )
      }
    >
      <div className="p-4">
        <div
          role="img"
          aria-label={`Conversaciones por hora hoy. Pico a las ${pico.hora} horas con ${pico.cantidad}.`}
          className="flex h-36 items-end gap-[3px]"
        >
          {horas.map((h) => (
            <span
              key={h.hora}
              title={`${h.hora} h · ${h.cantidad}`}
              className={cn(
                "flex-1 origin-bottom rounded-[3px] transition-[height] duration-500 motion-safe:animate-[crecer_600ms_cubic-bezier(.2,.8,.2,1)_both]",
                h.futura
                  ? "bg-subtle"
                  : h.hora === pico.hora && h.cantidad
                    ? "bg-blue"
                    : h.cantidad
                      ? "bg-blue/35"
                      : "bg-line"
              )}
              style={{
                height: `${h.futura || !h.cantidad ? 3 : Math.max(8, (h.cantidad / maximo) * 100)}%`,
                animationDelay: `${h.hora * 15}ms`,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-2 tabular-nums">
          {["00", "06", "12", "18", "23"].map((e) => (
            <span key={e}>{e} h</span>
          ))}
        </div>
      </div>
    </Tarjeta>
  )
}

export function Resumen({
  estado,
  onAbrir,
  onVerTodas,
}: {
  estado: EstadoNegocio
  onAbrir: (id: string) => void
  onVerTodas: () => void
}) {
  const m = metricas(estado)
  const conMensajes = estado.conversaciones.filter((c) => c.mensajes.length)
  const vivas = estado.conversaciones.filter((c) => c.enVivo)
  const esperan = conMensajes.filter((c) => {
    const e = estadoDe(c)
    return e === "atencion" || e === "equipo"
  })
  const recientes = conMensajes
    .filter((c) => !c.enVivo && !esperan.includes(c))
    .sort((a, b) => ultimaActividad(b) - ultimaActividad(a))
    .slice(0, 5)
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
            titulo="Conversaciones hoy"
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

        <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-6">
          <div className="flex flex-col gap-6">
            <Tarjeta
              titulo="En vivo"
              extra={
                <span className="tabular-nums">
                  {vivas.length ? `${vivas.length} ahora` : "Sin actividad"}
                </span>
              }
            >
              {vivas.length ? (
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
              ) : (
                <p className="px-4 py-8 text-center text-[13px] text-ink-2">
                  Escribile o llamalo desde el celular y lo ves acá al instante.
                </p>
              )}
            </Tarjeta>

            {esperan.length > 0 && (
              <Tarjeta
                titulo="Esperan al equipo"
                extra={<span className="tabular-nums">{esperan.length}</span>}
              >
                <ul className="divide-y">
                  {esperan.map((c) => (
                    <Fila
                      key={c.id}
                      c={c}
                      ahora={estado.ahora}
                      onAbrir={() => onAbrir(c.id)}
                    />
                  ))}
                </ul>
              </Tarjeta>
            )}

            <Tarjeta
              titulo="Recientes"
              extra={
                <GlassButton
                  size="sm"
                  onClick={onVerTodas}
                  icon={<ArrowRight aria-hidden="true" />}
                >
                  Ver todas
                </GlassButton>
              }
            >
              <ul className="divide-y">
                {recientes.map((c) => (
                  <Fila
                    key={c.id}
                    c={c}
                    ahora={estado.ahora}
                    onAbrir={() => onAbrir(c.id)}
                  />
                ))}
              </ul>
            </Tarjeta>
          </div>
          <PorHora estado={estado} />
        </div>
      </div>
    </Desplazable>
  )
}

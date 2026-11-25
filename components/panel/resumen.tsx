"use client"

import { Button } from "@ui-sdk/react/button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@ui-sdk/react/meter"
import { cn } from "cn"

import { Desplazable } from "@/components/desplazable"
import {
  dolares,
  duracionCorta,
  entero,
  haceCuanto,
  minutosYSegundos,
} from "@/lib/formato"
import { PRECIOS, vozPorMinuto } from "@/lib/precios"
import {
  idiomaDe,
  metricas,
  porHoraDeHoy,
  primeraRespuesta,
} from "@/negocio/metricas"
import type { Conversacion, EstadoNegocio } from "@/negocio/modelo"
import { CANALES } from "./canal"
import { Tarjeta } from "./tarjeta"

function Metrica({
  titulo,
  valor,
  detalle,
}: {
  titulo: string
  valor: string
  detalle: string
}) {
  return (
    <div className="rounded-xl border bg-bg p-4">
      <dt className="text-[13px] text-ink-2">{titulo}</dt>
      <dd className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">
        {valor}
      </dd>
      <dd className="mt-1 truncate text-xs text-ink-2">{detalle}</dd>
    </div>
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
  const { Icono, nombre } = CANALES[c.canal]
  const ultimo = c.mensajes.at(-1)
  return (
    <li>
      <Button
        onClick={onAbrir}
        data-variant="fila"
        className="grid grid-cols-[minmax(0,1fr)_72px_64px_88px] gap-4 px-4"
      >
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium">{c.cliente.nombre}</span>
            {c.enVivo && (
              <span className="rounded-full bg-green/15 px-1.5 text-[11px] font-medium text-green">
                En vivo
              </span>
            )}
          </span>
          <span className="block truncate text-[13px] text-ink-2">
            {ultimo?.texto}
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-[13px] text-ink-2">
          <Icono className="size-3.5 shrink-0" />
          <span className="sr-only">{nombre}, idioma </span>
          <span className="font-mono text-xs uppercase">{idiomaDe(c)}</span>
        </span>
        <span className="text-right text-[13px] text-ink-2 tabular-nums">
          {duracionCorta(primeraRespuesta(c))}
        </span>
        <span className="text-right text-[13px] text-ink-2 tabular-nums">
          {haceCuanto(ultimo?.at ?? c.inicio, ahora)}
        </span>
      </Button>
    </li>
  )
}

function PorHora({ estado }: { estado: EstadoNegocio }) {
  const horas = porHoraDeHoy(estado)
  const maximo = Math.max(1, ...horas.map((h) => h.cantidad))
  const total = horas.reduce((s, h) => s + h.cantidad, 0)
  return (
    <Tarjeta
      titulo="Conversaciones por hora"
      extra={<span className="tabular-nums">{entero(total)} hoy</span>}
    >
      <div className="p-4">
        <div
          role="img"
          aria-label={`Conversaciones por hora hoy: ${horas
            .filter((h) => h.cantidad)
            .map((h) => `${h.hora} h, ${h.cantidad}`)
            .join("; ")}`}
          className="flex h-28 items-end gap-[3px]"
        >
          {horas.map((h) => (
            <span
              key={h.hora}
              className={cn(
                "flex-1 rounded-[2px]",
                h.futura ? "bg-subtle" : h.cantidad ? "bg-blue" : "bg-line"
              )}
              style={{
                height: `${h.futura || !h.cantidad ? 3 : Math.max(6, (h.cantidad / maximo) * 100)}%`,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-2 tabular-nums">
          {["00", "06", "12", "18", "23"].map((e) => (
            <span key={e}>{e}h</span>
          ))}
        </div>
      </div>
    </Tarjeta>
  )
}

function Costos({ estado }: { estado: EstadoNegocio }) {
  const m = metricas(estado)
  const filas = [
    ["Por minuto", dolares(vozPorMinuto)],
    [
      "Llamada media",
      m.llamadaMedia ? dolares((m.llamadaMedia / 60_000) * vozPorMinuto) : "—",
    ],
    [
      "Créditos gratis",
      `${dolares(PRECIOS.creditosGratisCada30Dias, 0)} ≈ ${Math.floor(PRECIOS.creditosGratisCada30Dias / vozPorMinuto)} min`,
    ],
  ]
  return (
    <Tarjeta
      titulo="Costo de voz"
      extra={<span className="font-mono text-xs">grok-voice-3.0</span>}
    >
      <dl className="px-4 pt-2">
        {filas.map(([titulo, valor]) => (
          <div key={titulo} className="flex justify-between py-1.5 text-[13px]">
            <dt className="text-ink-2">{titulo}</dt>
            <dd className="tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>
      <Meter
        value={m.costeDeVoz}
        max={PRECIOS.creditosGratisCada30Dias}
        format={{ style: "percent", maximumFractionDigits: 0 }}
        className="w-full min-w-0 p-4 pt-3 text-xs"
      >
        <span className="flex justify-between text-ink-2">
          <MeterLabel>Créditos usados hoy</MeterLabel>
          <MeterValue />
        </span>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </Tarjeta>
  )
}

export function Resumen({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (id: string) => void
}) {
  const m = metricas(estado)
  const recientes = estado.conversaciones
    .filter((c) => c.mensajes.length)
    .sort(
      (a, b) =>
        Number(!!b.enVivo) - Number(!!a.enVivo) ||
        (b.mensajes.at(-1)?.at ?? 0) - (a.mensajes.at(-1)?.at ?? 0)
    )
    .slice(0, 8)

  return (
    <Desplazable nombre="Resumen">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
        <dl className="grid grid-cols-4 gap-4">
          <Metrica
            titulo="Conversaciones"
            valor={entero(m.conversaciones)}
            detalle={
              m.requierenAtencion
                ? `${m.requierenAtencion} esperan al equipo`
                : "Ninguna en espera"
            }
          />
          <Metrica
            titulo="Minutos en llamada"
            valor={entero(m.minutosDeVoz)}
            detalle={
              m.llamadaMedia
                ? `${minutosYSegundos(m.llamadaMedia)} por llamada`
                : "Sin llamadas"
            }
          />
          <Metrica
            titulo="Costo de voz hoy"
            valor={dolares(m.costeDeVoz)}
            detalle={`${dolares(vozPorMinuto)} por minuto`}
          />
          <Metrica
            titulo="Primera respuesta"
            valor={duracionCorta(m.respuestaMedia)}
            detalle={`En ${m.idiomas.map((i) => i.toUpperCase()).join(", ")}`}
          />
        </dl>

        <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-6">
          <Tarjeta
            titulo="Conversaciones recientes"
            extra={
              <span className="grid grid-cols-[72px_64px_88px] gap-4 text-xs">
                <span>Canal</span>
                <span className="text-right">Respuesta</span>
                <span className="text-right">Último</span>
              </span>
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
          <div className="flex flex-col gap-6">
            <PorHora estado={estado} />
            <Costos estado={estado} />
          </div>
        </div>
      </div>
    </Desplazable>
  )
}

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
import { dolares, duracionCorta, minutosYSegundos } from "@/lib/formato"
import { PRECIOS, vozPorMinuto } from "@/lib/precios"
import {
  duracion,
  idiomaDe,
  metricas,
  porHoraDeHoy,
  tiemposDeRespuesta,
} from "@/negocio/metricas"
import type {
  Accion,
  Conversacion,
  EstadoNegocio,
  Mensaje,
} from "@/negocio/modelo"
import { CANALES } from "./canal"

const BARRAS = 140
const MS_POR_LETRA = 55

function semilla(texto: string) {
  let h = 2166136261
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    return ((h ^= h >>> 13) >>> 0) / 4294967296
  }
}

function tramos(mensajes: Mensaje[]) {
  return mensajes.map((m) => {
    const largo = Math.max(1200, m.texto.length * MS_POR_LETRA)
    return m.autor === "cliente"
      ? {
          autor: m.autor,
          desde: m.at - largo,
          hasta: m.at,
          azar: semilla(m.id),
        }
      : {
          autor: m.autor,
          desde: m.at,
          hasta: m.at + largo,
          azar: semilla(m.id),
        }
  })
}

function lapso(mensajes: Mensaje[]) {
  const partes = tramos(mensajes)
  return {
    partes,
    inicio: Math.min(...partes.map((p) => p.desde)),
    fin: Math.max(...partes.map((p) => p.hasta)),
  }
}

function Turnos({ c }: { c: Conversacion }) {
  const { partes, inicio, fin } = lapso(c.mensajes)
  const paso = (fin - inicio) / BARRAS
  return (
    <div aria-hidden="true" className="flex h-7 items-center gap-[2px]">
      {Array.from({ length: BARRAS }, (_, i) => {
        const t = inicio + i * paso
        const tramo = partes.find((p) => t >= p.desde && t <= p.hasta)
        const alto = tramo ? 20 + tramo.azar() * 80 : 8
        return (
          <span
            key={i}
            className={cn(
              "min-w-px flex-1 rounded-full",
              !tramo && "bg-line",
              tramo?.autor === "cliente" && "bg-line-strong",
              tramo && tramo.autor !== "cliente" && "bg-ink"
            )}
            style={{ height: `${alto}%` }}
          />
        )
      })}
    </div>
  )
}

function Directo({
  c,
  acciones,
  ahora,
  onAbrir,
}: {
  c: Conversacion
  acciones: Accion[]
  ahora: number
  onAbrir: () => void
}) {
  const respuestas = tiemposDeRespuesta(c)
  const cliente = c.mensajes.findLast((m) => m.autor === "cliente")
  const agente = c.mensajes.findLast((m) => m.autor !== "cliente")
  const respuesta = agente && respuestas.get(agente.id)
  const herramientas = [...new Set(acciones.map((a) => a.herramienta))]
  return (
    <article className="space-y-3 border-b px-5 py-4">
      <header className="flex items-center gap-3">
        <span className="border px-1.5 font-mono text-[11px] text-ink-2 uppercase">
          {idiomaDe(c)}
        </span>
        <h4 className="min-w-0 truncate text-sm font-medium">
          {c.cliente.nombre} · {CANALES[c.canal].nombre}
        </h4>
        {c.enVivo && (
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-green motion-safe:animate-pulse"
          />
        )}
        <Button onClick={onAbrir} data-variant="ghost" className="ml-auto">
          Abrir
          <span className="sr-only"> conversación de {c.cliente.nombre}</span>
        </Button>
        <span className="font-mono text-xs text-ink-2 tabular-nums">
          {minutosYSegundos(
            c.enVivo
              ? ahora - c.inicio
              : Math.max(
                  duracion(c),
                  lapso(c.mensajes).fin - lapso(c.mensajes).inicio
                )
          )}
        </span>
      </header>
      <Turnos c={c} />
      <div className="space-y-1 text-[13px]">
        {cliente && (
          <p className="truncate">
            <span className="font-medium">Cliente:</span>{" "}
            <span className="text-ink-2">{cliente.texto}</span>
          </p>
        )}
        {agente && (
          <p className="truncate">
            <span className="font-medium">
              {agente.autor === "equipo" ? "Equipo" : "Agente"}:
            </span>{" "}
            {agente.texto}
          </p>
        )}
      </div>
      {(herramientas.length > 0 || respuesta !== undefined) && (
        <ul
          className="flex flex-wrap items-center gap-1.5"
          aria-label={`Acciones con ${c.cliente.nombre}`}
        >
          {respuesta !== undefined && (
            <li className="mr-1 font-mono text-[11px] text-ink-2 tabular-nums">
              ↳ responde en {duracionCorta(respuesta)}
            </li>
          )}
          {herramientas.map((h) => (
            <li key={h} className="border px-2 py-0.5 font-mono text-[11px]">
              {h}()
              {c.canal === "voz" && (
                <span className="ml-2 text-ink-2">mientras habla</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function PorHora({ estado }: { estado: EstadoNegocio }) {
  const horas = porHoraDeHoy(estado)
  const maximo = Math.max(1, ...horas.map((h) => h.cantidad))
  const pico = maximo * 0.6
  return (
    <section className="border-b p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">Conversaciones por hora</h3>
        <span className="text-xs text-ink-2">Hoy</span>
      </div>
      <div
        role="img"
        aria-label={`Conversaciones por hora hoy: ${horas
          .filter((h) => h.cantidad)
          .map((h) => `${h.hora} h, ${h.cantidad}`)
          .join("; ")}`}
        className="mt-4 flex h-32 items-end gap-0.5"
      >
        {horas.map((h) => (
          <span
            key={h.hora}
            className={cn(
              "flex-1",
              h.futura
                ? "bg-subtle"
                : h.cantidad >= pico
                  ? "bg-ink"
                  : "bg-line-strong"
            )}
            style={{
              height: `${h.futura ? 4 : Math.max(4, (h.cantidad / maximo) * 100)}%`,
            }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[11px] text-ink-2 tabular-nums">
        {["00h", "06h", "12h", "18h", "23h"].map((e) => (
          <span key={e}>{e}</span>
        ))}
      </div>
    </section>
  )
}

function Costos({ estado }: { estado: EstadoNegocio }) {
  const m = metricas(estado)
  const filas = [
    ["Precio por minuto", dolares(vozPorMinuto)],
    [
      "Llamada media",
      m.llamadaMedia ? dolares((m.llamadaMedia / 60_000) * vozPorMinuto) : "—",
    ],
    ["Mensaje de texto en llamada", dolares(PRECIOS.porMensajeDeTexto, 3)],
    [
      "Créditos gratis del Gateway",
      `${dolares(PRECIOS.creditosGratisCada30Dias, 0)} ≈ ${Math.floor(PRECIOS.creditosGratisCada30Dias / vozPorMinuto)} min`,
    ],
  ]
  return (
    <section className="p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">Costos de voz</h3>
        <span className="font-mono text-xs text-ink-2">grok-voice-3.0</span>
      </div>
      <dl className="mt-3 divide-y">
        {filas.map(([titulo, valor]) => (
          <div key={titulo} className="flex justify-between py-2 text-[13px]">
            <dt className="text-ink-2">{titulo}</dt>
            <dd className="font-medium tabular-nums">{valor}</dd>
          </div>
        ))}
      </dl>
      <Meter
        value={m.costeDeVoz}
        max={PRECIOS.creditosGratisCada30Dias}
        format={{ style: "percent", maximumFractionDigits: 0 }}
        className="mt-4 w-full min-w-0 text-xs"
      >
        <span className="flex justify-between text-ink-2">
          <MeterLabel>Créditos usados hoy</MeterLabel>
          <MeterValue />
        </span>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </section>
  )
}

export function Resumen({
  estado,
  onAbrir,
}: {
  estado: EstadoNegocio
  onAbrir: (id: string) => void
}) {
  const recientes = estado.conversaciones
    .filter((c) => c.mensajes.length)
    .sort(
      (a, b) =>
        Number(!!b.enVivo) - Number(!!a.enVivo) ||
        Number(b.canal === "voz") - Number(a.canal === "voz") ||
        (b.mensajes.at(-1)?.at ?? 0) - (a.mensajes.at(-1)?.at ?? 0)
    )
    .slice(0, 4)
  const enVivo = recientes.filter((c) => c.enVivo).length
  return (
    <div className="grid min-h-0 w-full flex-1 grid-cols-[minmax(0,1fr)_320px]">
      <section className="flex min-h-0 flex-col border-r">
        <div className="flex items-baseline justify-between border-b px-5 py-3">
          <h3 className="text-sm font-medium">
            {enVivo ? "En directo" : "Recientes"}
          </h3>
          <span className="text-xs text-ink-2">
            Las acciones corren mientras el cliente habla
          </span>
        </div>
        <Desplazable nombre="Conversaciones recientes">
          {recientes.map((c) => (
            <Directo
              key={c.id}
              c={c}
              acciones={estado.acciones.filter((a) => a.conversacion === c.id)}
              ahora={estado.ahora}
              onAbrir={() => onAbrir(c.id)}
            />
          ))}
        </Desplazable>
      </section>
      <div className="min-h-0">
        <PorHora estado={estado} />
        <Costos estado={estado} />
      </div>
    </div>
  )
}

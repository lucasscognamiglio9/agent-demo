import type { Metadata } from "next"

import { Orb, type EstadoOrb } from "@/components/orb"

export const metadata: Metadata = { title: "Estados del orb" }

const ESTADOS: EstadoOrb[] = ["inactivo", "conectando", "escuchando", "pensando", "hablando"]

/** Los estados del orb lado a lado, para revisarlos o grabarlos. */
export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center p-10">
      <div className="grid grid-cols-5 gap-10">
        {ESTADOS.map((e) => (
          <figure key={e} className="flex flex-col items-center gap-4">
            <Orb estado={e} className="size-44" />
            <figcaption className="text-sm text-ink-2 capitalize">{e}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  )
}

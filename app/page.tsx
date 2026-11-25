import { Demo } from "@/components/demo/demo"
import { MODELOS } from "@/lib/modelos"

export default function Page() {
  return (
    <Demo
      modeloTexto={MODELOS.texto}
      modeloVoz={MODELOS.voz}
      voz={MODELOS.vozNombre}
    />
  )
}

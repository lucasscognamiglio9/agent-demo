import { Demo } from "@/components/demo/demo"
import { MODELOS, textoEnUso } from "@/lib/modelos"

export default function Page() {
  return (
    <Demo
      modeloTexto={textoEnUso()}
      modeloVoz={MODELOS.voz}
      voz={MODELOS.vozNombre}
    />
  )
}

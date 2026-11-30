"use client"

// El vidrio de Liquid Glass es un shader de WebGL. Con GPU dibuja en un par de milisegundos;
// cuando WebGL corre en software (sin GPU, una máquina virtual, un driver bloqueado) cada
// cuadro tarda más de 100 ms y traba la página. Ahí estos componentes muestran la misma
// superficie en CSS, sin montar el motor. Es la mejora progresiva que el kit ya hace sin
// WebGL2: https://liquidglass.onemorethink.dev/docs/installation

import { Button } from "@ui-sdk/react/button"
import { useSyncExternalStore, type ComponentProps } from "react"

import {
  GlassButton,
  GlassCard,
  GlassLens,
  type GlassButtonProps,
  type GlassButtonSize,
} from "@/components/liquid-glass"
import { cn } from "@/lib/cn"

/** Renderizadores de WebGL por software: SwiftShader, Mesa llvmpipe y softpipe, WARP de Windows. */
const EN_SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i

let hayGpu: boolean | undefined

function detectar(): boolean {
  if (hayGpu !== undefined) return hayGpu
  // failIfMajorPerformanceCaveat es la forma estándar de pedirlo; no todos los navegadores
  // marcan el software así, por eso también se mira el nombre del renderizador.
  const gl = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true })
  if (!gl) return (hayGpu = false)
  const info = gl.getExtension("WEBGL_debug_renderer_info")
  const renderizador = String(
    gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  )
  gl.getExtension("WEBGL_lose_context")?.loseContext()
  return (hayGpu = !EN_SOFTWARE.test(renderizador))
}

const sinCambios = () => () => {}

/** Si el vidrio se dibuja acá. En el servidor no se sabe: sale la superficie en CSS. */
export function useVidrio() {
  return useSyncExternalStore(sinCambios, detectar, () => false)
}

/** `GlassCard`, o la misma superficie translúcida en CSS. Traé las esquinas en `className`. */
export function Tarjeta({
  className,
  material,
  tint,
  blur,
  live,
  optics,
  ...props
}: ComponentProps<typeof GlassCard>) {
  if (useVidrio())
    return (
      <GlassCard
        className={className}
        material={material}
        tint={tint}
        blur={blur}
        live={live}
        optics={optics}
        {...props}
      />
    )
  return (
    <div
      className={cn(
        "border border-white/60 bg-bg/70 shadow-lg backdrop-blur-sm dark:border-white/15",
        className
      )}
      {...props}
    />
  )
}

const TAMANOS: Record<GlassButtonSize, string> = {
  sm: "h-8 gap-1.5 px-4 text-ui [&_svg]:size-3.5",
  md: "h-10 gap-2 px-5 text-sm [&_svg]:size-4",
  lg: "h-12 gap-2 px-6 text-cuerpo [&_svg]:size-4.5",
  xl: "h-16 gap-2.5 px-8 text-lg [&_svg]:size-5",
}

/** `GlassButton`, o un botón de UI SDK con la misma forma. */
export function BotonDeVidrio(props: Omit<GlassButtonProps, "asChild">) {
  const vidrio = useVidrio()
  if (vidrio) return <GlassButton {...props} />
  const {
    children,
    material = "clear",
    size = "md",
    icon,
    iconPosition = "end",
    tint,
    pull,
    className,
    type = "button",
    ...rest
  } = props
  return (
    <Button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap select-none disabled:opacity-40 aria-disabled:opacity-40 [&_svg]:shrink-0",
        TAMANOS[size],
        material === "clear" &&
          "border border-black/10 bg-bg/60 shadow-sm backdrop-blur-md dark:border-white/15",
        className
      )}
      {...rest}
    >
      {iconPosition === "start" && icon}
      {children}
      {iconPosition === "end" && icon}
    </Button>
  )
}

/** `GlassLens` solo donde se dibuja. Sin ella queda el indicador de las pestañas. */
export function Lente(props: ComponentProps<typeof GlassLens>) {
  return <GlassLens {...props} disabled={!useVidrio() || props.disabled} />
}

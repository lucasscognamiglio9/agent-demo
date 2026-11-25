"use client"

import { cn } from "cn"
import { useEffect, useRef } from "react"

export type EstadoOrb = "inactivo" | "conectando" | "escuchando" | "pensando" | "hablando"

const MOVIMIENTO: Record<EstadoOrb, { velocidad: number; giro: number; energia: number }> = {
  inactivo: { velocidad: 0.22, giro: 0.03, energia: 0 },
  conectando: { velocidad: 0.6, giro: 0.4, energia: 0.1 },
  escuchando: { velocidad: 0.4, giro: 0.06, energia: 0.08 },
  pensando: { velocidad: 1.2, giro: 0.85, energia: 0.18 },
  hablando: { velocidad: 0.7, giro: 0.12, energia: 0.3 },
}

const VERTICES = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAGMENTOS = `
precision highp float;
uniform vec2 uRes;
uniform float uTiempo;
uniform float uEnergia;
uniform float uGiro;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;

// Ruido simplex 3D de Ian McEwan y Stefan Gustavson (Ashima Arts, MIT).
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float suma = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    suma += amp * snoise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return suma;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * min(uRes.x, uRes.y));
  float t = uTiempo;
  float largo = length(uv);
  vec2 dir = uv / max(largo, 1e-4);

  float borde = fbm(vec3(dir * 1.4, t * 0.35)) * (0.035 + uEnergia * 0.05)
    + uEnergia * 0.03 * sin(atan(uv.y, uv.x) * 3.0 + t * 2.4);
  float radio = 0.72 * (1.0 + borde + uEnergia * 0.06);
  float r = largo / radio;

  float halo = exp(-pow(max(r - 0.92, 0.0) * 3.2, 2.0)) * (0.16 + uEnergia * 0.22);
  float cuerpo = 1.0 - smoothstep(0.8, 1.02, r);
  if (cuerpo <= 0.0 && halo <= 0.004) { gl_FragColor = vec4(0.0); return; }

  float rc = min(r, 1.0);
  vec3 n = vec3(uv / radio, sqrt(max(0.0, 1.0 - rc * rc)));
  float c = cos(uGiro);
  float s = sin(uGiro);
  vec3 p = vec3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);

  vec3 q = vec3(
    snoise(p * 0.55 + vec3(0.0, 0.0, t * 0.11)),
    snoise(p * 0.55 + vec3(5.2, 1.3, -t * 0.09)),
    snoise(p * 0.55 + vec3(2.1, 7.7, t * 0.07))
  );
  float vetas = fbm(p * 0.5 + q * (0.55 + uEnergia * 0.9) + vec3(t * 0.04));
  float nubes = snoise(p * 0.75 - q * 0.5 + vec3(0.0, t * 0.06, 0.0));

  vec3 color = mix(uC1, uC2, smoothstep(-0.3, 0.65, vetas));
  color = mix(color, uC3, smoothstep(-0.1, 0.8, nubes) * 0.7);
  color = mix(color, vec3(1.0), smoothstep(0.05, 0.6, vetas * 0.7 + nubes * 0.35) * 0.65);

  float fresnel = pow(1.0 - n.z, 2.0);
  color = mix(color, vec3(1.0), fresnel * 0.35);
  color *= 0.94 + 0.08 * n.y;

  vec3 brillo = mix(uC2, vec3(1.0), 0.35);
  float alfa = clamp(cuerpo + halo * (1.0 - cuerpo), 0.0, 1.0);
  vec3 mezcla = (color * cuerpo + brillo * halo * (1.0 - cuerpo)) / max(alfa, 1e-4);
  gl_FragColor = vec4(mezcla * alfa, alfa);
}
`

const PALETA: [string, string, string] = ["#eef1ee", "#a9cbbd", "#ecc9bb"]

const aRgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]

function compilar(gl: WebGLRenderingContext, tipo: number, fuente: string) {
  const shader = gl.createShader(tipo)
  if (!shader) return null
  gl.shaderSource(shader, fuente)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader))
    return null
  }
  return shader
}

export function Orb({
  estado,
  nivel,
  colores = PALETA,
  className,
}: {
  estado: EstadoOrb
  nivel?: () => number
  colores?: [string, string, string]
  className?: string
}) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const estadoRef = useRef(estado)
  const nivelRef = useRef(nivel)

  useEffect(() => {
    estadoRef.current = estado
    nivelRef.current = nivel
  }, [estado, nivel])

  useEffect(() => {
    const canvas = lienzo.current
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, antialias: true, alpha: true })
    if (!canvas || !gl) return

    const vs = compilar(gl, gl.VERTEX_SHADER, VERTICES)
    const fs = compilar(gl, gl.FRAGMENT_SHADER, FRAGMENTOS)
    const programa = gl.createProgram()
    if (!vs || !fs || !programa) return
    gl.attachShader(programa, vs)
    gl.attachShader(programa, fs)
    gl.linkProgram(programa)
    gl.useProgram(programa)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(programa, "aPos")
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const u = (nombre: string) => gl.getUniformLocation(programa, nombre)
    const uRes = u("uRes")
    const uTiempo = u("uTiempo")
    const uEnergia = u("uEnergia")
    const uGiro = u("uGiro")
    gl.uniform3fv(u("uC1"), aRgb(colores[0]))
    gl.uniform3fv(u("uC2"), aRgb(colores[1]))
    gl.uniform3fv(u("uC3"), aRgb(colores[2]))
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
    }
    ajustar()
    const observador = new ResizeObserver(ajustar)
    observador.observe(canvas)

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let enPantalla = true
    let tiempo = Math.random() * 100
    let giro = 0
    let velocidad = MOVIMIENTO.inactivo.velocidad
    let energia = 0
    let anterior = performance.now()
    let cuadro = 0

    const dibujar = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - anterior) / 1000)
      anterior = ahora
      const m = MOVIMIENTO[estadoRef.current]
      const k = 1 - Math.exp(-dt * 4)
      velocidad += (m.velocidad * (quieto ? 0.2 : 1) - velocidad) * k
      let objetivo = m.energia
      const sonido = estadoRef.current === "escuchando" || estadoRef.current === "hablando"
      if (sonido && nivelRef.current) objetivo += Math.min(1, nivelRef.current() * 5) * 0.7
      else if (estadoRef.current === "hablando") objetivo += 0.25 * Math.abs(Math.sin(ahora / 180) * Math.sin(ahora / 410))
      energia += ((quieto ? objetivo * 0.3 : objetivo) - energia) * (1 - Math.exp(-dt * 10))
      tiempo += dt * velocidad
      giro += dt * m.giro * (quieto ? 0.2 : 1)
      gl.uniform1f(uTiempo, tiempo)
      gl.uniform1f(uEnergia, energia)
      gl.uniform1f(uGiro, giro)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      cuadro = requestAnimationFrame(dibujar)
    }

    const seguir = () => {
      cancelAnimationFrame(cuadro)
      if (!enPantalla || document.hidden) return
      anterior = performance.now()
      cuadro = requestAnimationFrame(dibujar)
    }
    const visor = new IntersectionObserver(([e]) => {
      enPantalla = e?.isIntersecting ?? true
      seguir()
    })
    visor.observe(canvas)
    document.addEventListener("visibilitychange", seguir)
    seguir()

    return () => {
      cancelAnimationFrame(cuadro)
      visor.disconnect()
      document.removeEventListener("visibilitychange", seguir)
      observador.disconnect()
      gl.deleteProgram(programa)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buffer)
    }
  }, [colores])

  return (
    <div className={cn("relative", className)}>
      <canvas ref={lienzo} aria-hidden="true" className="relative size-full" />
    </div>
  )
}

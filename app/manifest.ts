import type { MetadataRoute } from "next"

import { SITIO } from "@/lib/sitio"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITIO.nombre,
    short_name: "AI Agent",
    description: SITIO.descripcion,
    lang: "en-US",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  }
}

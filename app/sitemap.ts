import type { MetadataRoute } from "next"

import { URL_DEL_SITIO } from "@/lib/sitio"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: URL_DEL_SITIO.href, changeFrequency: "weekly", priority: 1 },
    { url: new URL("/llms.txt", URL_DEL_SITIO).href, priority: 0.5 },
  ]
}

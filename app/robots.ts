import type { MetadataRoute } from "next"

import { URL_DEL_SITIO } from "@/lib/sitio"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", URL_DEL_SITIO).href,
  }
}

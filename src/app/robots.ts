import type { MetadataRoute } from "next";
import { urlAbsoluta } from "@/lib/sitio";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // El area interna y las rutas operativas no deben indexarse. Ya emiten
        // X-Robots-Tag; esto lo declara tambien para los rastreadores que leen
        // robots.txt antes de pedir la pagina.
        disallow: ["/admin", "/acceso-nandegol", "/api"],
      },
    ],
    sitemap: urlAbsoluta("/sitemap.xml"),
  };
}

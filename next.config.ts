import type { NextConfig } from "next";

const esProduccion = process.env.NODE_ENV === "production";

/**
 * CSP en modo report-only. Las fuentes se autoalojan via next/font, asi que el
 * hay origenes externos para los escudos y Google Analytics cuando se acepta.
 *
 * Sigue haciendo falta 'unsafe-inline' porque Next inyecta scripts y estilos en
 * linea. Para eliminarlo hay que generar un nonce por peticion desde proxy.ts,
 * lo que obliga a render dinamico en todas las rutas; conviene hacerlo recien
 * despues de observar los reportes de esta politica.
 */
const politicaCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com" + (esProduccion ? "" : " 'unsafe-eval'"),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://media.api-sports.io https://*.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const cabecerasSeguridad = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Content-Security-Policy-Report-Only", value: politicaCsp },
];

const nextConfig: NextConfig = {
  // Evita anunciar el framework y su version en cada respuesta.
  poweredByHeader: false,
  experimental: {
    // Habilita forbidden(), que usa requerirPermiso() para devolver un 403
    // propio cuando el usuario esta autenticado pero no autorizado.
    authInterrupts: true,
    serverActions: {
      // Incluye el archivo y el overhead de multipart; la acción valida imágenes de hasta 6 MB.
      bodySizeLimit: "7mb",
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "media.api-sports.io" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...cabecerasSeguridad,
          // HSTS solo en produccion: sobre http el navegador la ignora, y en
          // desarrollo forzaria https contra localhost.
          ...(esProduccion
            ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
            : []),
        ],
      },
      {
        // El area interna completa queda fuera de los buscadores, no solo la
        // pagina de acceso que ya lo declaraba por metadata.
        source: "/:path(admin|acceso-nandegol)/:resto*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;

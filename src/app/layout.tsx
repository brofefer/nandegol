import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { urlSitio } from "@/lib/sitio";
import { AnalyticsConsent } from "@/components/analytics/AnalyticsConsent";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Sale de NANDEGOL_BASE_URL: con un dominio fijo, las URLs canonicas y las
  // de Open Graph apuntan al lugar equivocado en produccion.
  metadataBase: new URL(urlSitio()),
  title: {
    default: "Ñandegol | Fútbol paraguayo al instante",
    template: "%s | Ñandegol",
  },
  description: "Portal moderno de noticias, partidos, tabla, estadísticas, clubes y mercado de pases del fútbol paraguayo.",
  openGraph: {
    title: "Ñandegol",
    description: "Fútbol paraguayo al instante.",
    type: "website",
    locale: "es_PY",
    images: ["/brand/nandegol-logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ñandegol",
    description: "Fútbol paraguayo al instante.",
    images: ["/brand/nandegol-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-PY"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}<AnalyticsConsent /></body>
    </html>
  );
}

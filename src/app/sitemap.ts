import type { MetadataRoute } from "next";
import { obtenerNoticiasPublicadas } from "@/lib/news";
import { urlAbsoluta } from "@/lib/sitio";
import { obtenerClubes } from "@/lib/sports-data/provider";

// Se genera en cada peticion: las noticias se publican y se programan a lo largo
// del dia, y un sitemap cacheado dejaria fuera lo mas reciente, que es
// justamente lo que interesa que se indexe rapido.
export const dynamic = "force-dynamic";

const SECCIONES: Array<{ ruta: string; prioridad: number; frecuencia: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { ruta: "/", prioridad: 1, frecuencia: "hourly" },
  { ruta: "/noticias", prioridad: 0.9, frecuencia: "hourly" },
  { ruta: "/partidos", prioridad: 0.9, frecuencia: "hourly" },
  { ruta: "/tabla", prioridad: 0.8, frecuencia: "daily" },
  { ruta: "/estadisticas", prioridad: 0.8, frecuencia: "daily" },
  { ruta: "/mercado", prioridad: 0.7, frecuencia: "daily" },
  { ruta: "/clubes", prioridad: 0.7, frecuencia: "weekly" },
  { ruta: "/copa-de-primera", prioridad: 0.7, frecuencia: "daily" },
  { ruta: "/intermedia", prioridad: 0.6, frecuencia: "daily" },
  { ruta: "/copa-paraguay", prioridad: 0.6, frecuencia: "daily" },
  { ruta: "/libertadores", prioridad: 0.6, frecuencia: "daily" },
  { ruta: "/sudamericana", prioridad: 0.6, frecuencia: "daily" },
  { ruta: "/seleccion-paraguaya", prioridad: 0.7, frecuencia: "daily" },
  { ruta: "/opinion", prioridad: 0.5, frecuencia: "weekly" },
  { ruta: "/videos", prioridad: 0.5, frecuencia: "weekly" },
  { ruta: "/contacto", prioridad: 0.3, frecuencia: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ahora = new Date();

  const secciones = SECCIONES.map((seccion) => ({
    url: urlAbsoluta(seccion.ruta),
    lastModified: ahora,
    changeFrequency: seccion.frecuencia,
    priority: seccion.prioridad,
  }));

  // Si la base no responde, el sitemap sigue publicando las secciones fijas en
  // lugar de devolver un error: es preferible un sitemap incompleto a ninguno.
  let noticias: MetadataRoute.Sitemap = [];
  let clubes: MetadataRoute.Sitemap = [];

  try {
    const publicadas = await obtenerNoticiasPublicadas();
    noticias = publicadas.map((noticia) => ({
      url: urlAbsoluta(`/noticias/${noticia.slug}`),
      lastModified: noticia.publishedAt ? new Date(noticia.publishedAt) : ahora,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    noticias = [];
  }

  try {
    const listado = await obtenerClubes();
    clubes = listado.map((club) => ({
      url: urlAbsoluta(`/clubes/${club.slug}`),
      lastModified: ahora,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  } catch {
    clubes = [];
  }

  return [...secciones, ...noticias, ...clubes];
}

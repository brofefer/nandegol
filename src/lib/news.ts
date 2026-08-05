import type { Noticia } from "@prisma/client";
import { db } from "@/lib/db";
import type { NewsArticle } from "@/types/news";
import { connection } from "next/server";

function convertirCuerpo(cuerpo: string): NewsArticle["body"] {
  return cuerpo
    .split(/\r?\n\s*\r?\n/)
    .map((bloque) => bloque.trim())
    .filter(Boolean)
    .map((bloque) => {
      if (bloque.startsWith("## ")) return { type: "subtitle" as const, content: bloque.slice(3).trim() };
      if (bloque.startsWith("> ")) return { type: "quote" as const, content: bloque.slice(2).trim() };
      return { type: "paragraph" as const, content: bloque };
    });
}

function convertirNoticia(noticia: Noticia): NewsArticle {
  return {
    id: noticia.id,
    slug: noticia.slug,
    title: noticia.titulo,
    excerpt: noticia.bajada,
    category: noticia.categoria,
    author: noticia.autor,
    publishedAt: (noticia.publicarEn ?? noticia.createdAt).toISOString().slice(0, 10),
    imageUrl: noticia.imagenDestacada,
    imageCredit: noticia.creditoImagen ?? undefined,
    comments: 0,
    featured: noticia.destacada,
    breaking: noticia.ultimaHora,
    tags: noticia.etiquetas.split(",").map((etiqueta) => etiqueta.trim()).filter(Boolean),
    body: convertirCuerpo(noticia.cuerpo),
  };
}

export async function activarNoticiasProgramadas() {
  await db.noticia.updateMany({
    where: { estado: "PROGRAMADO", publicarEn: { lte: new Date() } },
    data: { estado: "PUBLICADO" },
  });
}

export async function obtenerNoticiasPublicadas(categoria?: string) {
  await connection();
  await activarNoticiasProgramadas();
  const ahora = new Date();
  const publicadas = await db.noticia.findMany({
    where: {
      OR: [
        { estado: "PUBLICADO" },
        { estado: "PROGRAMADO", publicarEn: { lte: ahora } },
      ],
      ...(categoria ? { categoria } : {}),
    },
    orderBy: [{ destacada: "desc" }, { publicarEn: "desc" }, { createdAt: "desc" }],
  });

  return publicadas.map(convertirNoticia);
}

export async function obtenerNoticiaPublicada(slug: string) {
  await connection();
  await activarNoticiasProgramadas();
  const noticia = await db.noticia.findFirst({
    where: {
      slug,
      OR: [
        { estado: "PUBLICADO" },
        { estado: "PROGRAMADO", publicarEn: { lte: new Date() } },
      ],
    },
  });
  return noticia ? convertirNoticia(noticia) : null;
}

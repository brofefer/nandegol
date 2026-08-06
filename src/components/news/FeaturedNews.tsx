"use client";

import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import type { NewsArticle } from "@/types/news";
import { formatearFecha } from "@/lib/fecha-hora";
import { ImagenNoticia } from "@/components/news/ImagenNoticia";

export function FeaturedNews({ article }: { article: NewsArticle }) {
  return (
    <motion.article
      className="shine-mask overflow-hidden rounded-lg bg-slate-950 text-white shadow-xl shadow-slate-900/15"
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -3 }}
    >
      <Link href={`/noticias/${article.slug}`} className="group relative grid md:grid-cols-[1.35fr_1fr]">
        <div className="shine-mask relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[400px]">
          <ImagenNoticia
            src={article.imageUrl}
            alt={article.title}
            prioridad
            sizes="(min-width: 768px) 58vw, 100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent md:bg-gradient-to-r md:from-transparent md:to-slate-950/40" />
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-black uppercase text-slate-950 backdrop-blur sm:left-4 sm:top-4 sm:text-xs">
            Portada
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-4 sm:p-5 md:relative md:inset-auto md:justify-center md:p-7">
          <Badge variant="gold">{article.category}</Badge>
          <h1 className="mt-3 line-clamp-3 text-2xl font-black leading-tight transition-colors group-hover:text-amber-200 sm:text-3xl md:mt-4 md:text-4xl">{article.title}</h1>
          <p className="mt-3 hidden text-sm leading-6 text-slate-200 md:mt-4 md:block md:text-base md:leading-7">{article.excerpt}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-slate-300 md:mt-6 md:text-sm">
            <span>{article.author}</span>
            <span>{formatearFecha(article.publishedAt)}</span>
            <span className="hidden items-center gap-1 sm:flex"><MessageCircle className="h-4 w-4" />{article.comments} comentarios</span>
          </div>
          <span className="mt-6 hidden w-fit items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-black text-slate-950 transition group-hover:bg-amber-300 md:inline-flex">
            Leer noticia <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

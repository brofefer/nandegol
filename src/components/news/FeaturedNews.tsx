"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import type { NewsArticle } from "@/types/news";
import { formatDate } from "@/lib/utils";

export function FeaturedNews({ article }: { article: NewsArticle }) {
  return (
    <motion.article
      className="shine-mask overflow-hidden rounded-lg bg-slate-950 text-white shadow-xl shadow-slate-900/15"
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -3 }}
    >
      <Link href={`/noticias/${article.slug}`} className="group grid md:grid-cols-[1.35fr_1fr]">
        <div className="relative min-h-72 overflow-hidden md:min-h-[440px]">
          <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-slate-950/40" />
          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black uppercase text-slate-950 backdrop-blur">
            Portada
          </div>
        </div>
        <div className="stadium-grid relative flex flex-col justify-center p-6 md:p-8">
          <Badge variant="gold">{article.category}</Badge>
          <h1 className="mt-4 text-3xl font-black leading-tight transition-colors group-hover:text-amber-200 md:text-5xl">{article.title}</h1>
          <p className="mt-4 text-base leading-7 text-slate-200">{article.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm font-bold text-slate-300">
            <span>{article.author}</span>
            <span>{formatDate(article.publishedAt)}</span>
            <span className="flex items-center gap-1"><MessageCircle className="h-4 w-4" />{article.comments} comentarios</span>
          </div>
          <span className="mt-7 inline-flex w-fit items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-black text-slate-950 transition group-hover:bg-amber-300">
            Leer noticia <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}


"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import type { NewsArticle } from "@/types/news";
import { formatearFecha } from "@/lib/fecha-hora";
import { ImagenNoticia } from "@/components/news/ImagenNoticia";

export function NewsCard({
  article,
  compact = false,
  variant = "standard",
}: {
  article: NewsArticle;
  compact?: boolean;
  variant?: "standard" | "home";
}) {
  const home = variant === "home";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -6 }}
    >
      <Link
        href={`/noticias/${article.slug}`}
        className={`group h-full overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-xl hover:shadow-slate-900/10 ${
          home ? "grid min-h-32 grid-cols-[120px_minmax(0,1fr)] sm:block" : "block"
        }`}
      >
        <div className={`${home ? "min-h-32 sm:aspect-[16/10] sm:min-h-0" : compact ? "aspect-[16/9]" : "aspect-[4/3]"} shine-mask relative overflow-hidden`}>
          <ImagenNoticia
            src={article.imageUrl}
            alt={article.title}
            sizes={home ? "(min-width: 640px) 33vw, 120px" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-700 via-amber-400 to-blue-800 opacity-0 transition group-hover:opacity-100" />
        </div>
        <div className={home ? "min-w-0 p-3 sm:p-4" : "p-4"}>
          <Badge variant="red">{article.category}</Badge>
          <h3 className={`mt-2 font-black leading-tight text-slate-950 transition-colors group-hover:text-red-700 ${home ? "line-clamp-3 text-base sm:mt-3 sm:text-lg" : "mt-3 text-lg"}`}>{article.title}</h3>
          {!compact && !home && <p className="mt-2 text-sm leading-6 text-slate-600">{article.excerpt}</p>}
          <div className={`${home ? "mt-3" : "mt-4"} flex items-center justify-between gap-3 text-xs font-bold text-slate-500`}>
            <span className="min-w-0 truncate">
              <span className={home ? "hidden sm:inline" : ""}>{article.author}{home && " · "}</span>
              {formatearFecha(article.publishedAt)}
            </span>
            <span className={`${home ? "hidden sm:flex" : "flex"} shrink-0 items-center gap-1`}><MessageCircle className="h-3.5 w-3.5" />{article.comments}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

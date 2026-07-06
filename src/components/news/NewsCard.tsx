"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import type { NewsArticle } from "@/types/news";
import { formatDate } from "@/lib/utils";

export function NewsCard({ article, compact = false }: { article: NewsArticle; compact?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -6 }}
    >
      <Link href={`/noticias/${article.slug}`} className="group block h-full overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200 transition hover:shadow-xl hover:shadow-slate-900/10">
        <div className={`${compact ? "aspect-[16/9]" : "aspect-[4/3]"} shine-mask relative overflow-hidden`}>
          <img src={article.imageUrl} alt={article.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-700 via-amber-400 to-blue-800 opacity-0 transition group-hover:opacity-100" />
        </div>
        <div className="p-4">
          <Badge variant="red">{article.category}</Badge>
          <h3 className="mt-3 text-lg font-black leading-tight text-slate-950 transition-colors group-hover:text-red-700">{article.title}</h3>
          {!compact && <p className="mt-2 text-sm leading-6 text-slate-600">{article.excerpt}</p>}
          <div className="mt-4 flex items-center justify-between gap-3 text-xs font-bold text-slate-500">
            <span className="min-w-0 truncate">{article.author} · {formatDate(article.publishedAt)}</span>
            <span className="flex shrink-0 items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{article.comments}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}


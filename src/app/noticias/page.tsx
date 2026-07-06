import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { NewsGrid } from "@/components/news/NewsGrid";
import { news } from "@/data/news";

export const metadata: Metadata = { title: "Noticias", description: "Todas las noticias del fútbol paraguayo en Ñandegol." };

export default function NoticiasPage() {
  return <SiteShell><section className="mx-auto max-w-7xl px-4 py-8"><h1 className="mb-6 text-4xl font-black">Noticias</h1><NewsGrid articles={news} /></section></SiteShell>;
}


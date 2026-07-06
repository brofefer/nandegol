/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { LinkIcon, MessageCircle, Send, Share2 } from "lucide-react";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/news/ArticleBody";
import { NewsCard } from "@/components/news/NewsCard";
import { SiteShell } from "@/components/layout/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { news } from "@/data/news";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return news.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = news.find((item) => item.slug === slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    authors: [{ name: article.author }],
    openGraph: { title: article.title, description: article.excerpt, images: [article.imageUrl], type: "article", publishedTime: article.publishedAt },
    twitter: { card: "summary_large_image", title: article.title, description: article.excerpt, images: [article.imageUrl] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = news.find((item) => item.slug === slug);
  if (!article) notFound();
  const related = news.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <SiteShell>
      <article className="mx-auto max-w-4xl px-4 py-8">
        <header>
          <div className="text-sm font-bold text-slate-500">Inicio / Noticias / {article.category}</div>
          <Badge variant="red" className="mt-5">{article.category}</Badge>
          <h1 className="mt-4 text-4xl font-black leading-tight text-slate-950 md:text-6xl">{article.title}</h1>
          <p className="mt-4 text-xl leading-8 text-slate-600">{article.excerpt}</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-slate-500">
            <span>{article.author}</span><span>{formatDate(article.publishedAt)}</span><span>4 min de lectura</span><span>{article.comments} comentarios</span>
          </div>
        </header>
        <figure className="my-8 overflow-hidden rounded-lg">
          <img src={article.imageUrl} alt={article.title} className="h-auto w-full" />
          <figcaption className="bg-white p-3 text-sm text-slate-500">Imagen destacada simulada para Ñandegol.</figcaption>
        </figure>
        <ArticleBody article={article} />
        <section className="mt-8 flex flex-wrap gap-2">
          {article.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
        </section>
        <aside className="mt-8 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary"><Share2 className="h-4 w-4" />Facebook</Button>
          <Button size="sm" variant="outline"><Send className="h-4 w-4" />X</Button>
          <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700"><MessageCircle className="h-4 w-4" />WhatsApp</Button>
          <Button size="sm" variant="outline"><LinkIcon className="h-4 w-4" />Copiar enlace</Button>
        </aside>
      </article>
      <section className="mx-auto max-w-7xl px-4 py-8"><h2 className="mb-4 text-2xl font-black">Noticias relacionadas</h2><div className="grid gap-5 md:grid-cols-3">{related.map((item) => <NewsCard key={item.id} article={item} compact />)}</div></section>
    </SiteShell>
  );
}

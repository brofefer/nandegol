/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/news/ArticleBody";
import { NewsCard } from "@/components/news/NewsCard";
import { ShareButtons } from "@/components/news/ShareButtons";
import { SiteShell } from "@/components/layout/SiteShell";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/seo/JsonLd";
import { obtenerNoticiaPublicada, obtenerNoticiasPublicadas } from "@/lib/news";
import { formatearFecha } from "@/lib/fecha-hora";
import { urlAbsoluta } from "@/lib/sitio";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await obtenerNoticiaPublicada(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    authors: [{ name: article.author }],
    // Canonical explicito: la nota es alcanzable desde varias secciones y sin
    // esto los buscadores eligen por su cuenta cual es la version principal.
    alternates: { canonical: `/noticias/${slug}` },
    openGraph: { title: article.title, description: article.excerpt, images: [article.imageUrl], type: "article", publishedTime: article.publishedAt },
    twitter: { card: "summary_large_image", title: article.title, description: article.excerpt, images: [article.imageUrl] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await obtenerNoticiaPublicada(slug);
  if (!article) notFound();
  const news = await obtenerNoticiasPublicadas();
  const related = news.filter((item) => item.slug !== slug).slice(0, 3);

  const datosEstructurados = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.excerpt,
    image: [article.imageUrl.startsWith("http") ? article.imageUrl : urlAbsoluta(article.imageUrl)],
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: [{ "@type": "Person", name: article.author }],
    publisher: {
      "@type": "Organization",
      name: "Ñandegol",
      logo: { "@type": "ImageObject", url: urlAbsoluta("/brand/nandegol-logo.png") },
    },
    articleSection: article.category,
    inLanguage: "es-PY",
    mainEntityOfPage: { "@type": "WebPage", "@id": urlAbsoluta(`/noticias/${slug}`) },
  };

  return (
    <SiteShell>
      <JsonLd datos={datosEstructurados} />
      <article className="mx-auto max-w-4xl px-4 py-8">
        <header>
          <div className="text-sm font-bold text-slate-500">Inicio / Noticias / {article.category}</div>
          <Badge variant="red" className="mt-5">{article.category}</Badge>
          <h1 className="mt-4 text-4xl font-black leading-tight text-slate-950 md:text-6xl">{article.title}</h1>
          <p className="mt-4 text-xl leading-8 text-slate-600">{article.excerpt}</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold text-slate-500">
            <span>{article.author}</span><span>{formatearFecha(article.publishedAt)}</span><span>4 min de lectura</span><span>{article.comments} comentarios</span>
          </div>
        </header>
        <figure className="my-8 overflow-hidden rounded-lg">
          <div className="flex justify-center bg-slate-100">
            <img src={article.imageUrl} alt={article.title} className="block h-auto max-h-[min(70vh,600px)] w-auto max-w-full object-contain" />
          </div>
          {article.imageCredit && <figcaption className="bg-white p-3 text-sm text-slate-500">Imagen: {article.imageCredit}</figcaption>}
        </figure>
        <ArticleBody article={article} />
        <section className="mt-8 flex flex-wrap gap-2">
          {article.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
        </section>
        <ShareButtons title={article.title} />
      </article>
      <section className="mx-auto max-w-7xl px-4 py-8"><h2 className="mb-4 text-2xl font-black">Noticias relacionadas</h2><div className="grid gap-5 md:grid-cols-3">{related.map((item) => <NewsCard key={item.id} article={item} compact />)}</div></section>
    </SiteShell>
  );
}

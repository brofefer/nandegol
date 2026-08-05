import type { NewsArticle } from "@/types/news";
import { NewsCard } from "@/components/news/NewsCard";
import { NewsEmptyState } from "@/components/news/NewsEmptyState";

export function NewsGrid({
  articles,
  busqueda,
  variant = "standard",
}: {
  articles: NewsArticle[];
  busqueda?: string;
  variant?: "standard" | "home";
}) {
  if (articles.length === 0) return <NewsEmptyState busqueda={busqueda} />;
  return (
    <div className={`grid ${variant === "home" ? "gap-3 sm:grid-cols-2 sm:gap-5" : "gap-5 sm:grid-cols-2 xl:grid-cols-3"}`}>
      {articles.map((article) => <NewsCard key={article.id} article={article} variant={variant} />)}
    </div>
  );
}

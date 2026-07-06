import type { NewsArticle } from "@/types/news";
import { NewsCard } from "@/components/news/NewsCard";

export function NewsGrid({ articles }: { articles: NewsArticle[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {articles.map((article) => <NewsCard key={article.id} article={article} />)}
    </div>
  );
}


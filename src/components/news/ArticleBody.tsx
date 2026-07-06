import type { NewsArticle } from "@/types/news";

export function ArticleBody({ article }: { article: NewsArticle }) {
  return (
    <section className="prose prose-slate max-w-none">
      {article.body.map((block, index) => {
        if (block.type === "subtitle") return <h2 key={index} className="mt-8 text-2xl font-black text-slate-950">{block.content}</h2>;
        if (block.type === "quote") return <blockquote key={index} className="my-6 border-l-4 border-red-700 bg-red-50 p-5 text-xl font-bold text-slate-900">{block.content}</blockquote>;
        return <p key={index} className="mt-5 text-lg leading-8 text-slate-700">{block.content}</p>;
      })}
    </section>
  );
}


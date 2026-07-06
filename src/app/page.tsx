import { Clock, Flame } from "lucide-react";
import { SportsSidebarServer } from "@/components/home/SportsSidebarServer";
import { AnimatedSection } from "@/components/layout/AnimatedSection";
import { SiteShell } from "@/components/layout/SiteShell";
import { MatchTicker } from "@/components/matches/MatchTicker";
import { FeaturedNews } from "@/components/news/FeaturedNews";
import { NewsGrid } from "@/components/news/NewsGrid";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { featuredNews, news } from "@/data/news";
import { obtenerPartidos } from "@/lib/sports-data/provider";

export default async function Home() {
  const partidos = await obtenerPartidos();

  return (
    <SiteShell>
      <MatchTicker matches={partidos} />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_390px]">
        <div className="grid gap-6">
          <AnimatedSection>
            <FeaturedNews article={featuredNews} />
          </AnimatedSection>
          <AnimatedSection>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-950">Últimas noticias</h2>
              <Badge variant="blue">Redacción nacional</Badge>
            </div>
            <NewsGrid articles={news.filter((item) => item.id !== featuredNews.id)} />
          </AnimatedSection>
        </div>
        <aside className="grid content-start gap-5">
          <SportsSidebarServer />
          <SidebarBlock title="Última hora" icon={<Flame className="h-5 w-5" />}>
            {news
              .filter((item) => item.breaking)
              .map((item) => (
                <p key={item.id} className="font-bold leading-6 text-slate-800">{item.title}</p>
              ))}
          </SidebarBlock>
          <SidebarBlock title="Lo más leído" icon={<Clock className="h-5 w-5" />}>
            {news.slice(0, 4).map((item, index) => (
              <p key={item.id} className="border-b border-slate-100 pb-2 text-sm font-bold">
                {index + 1}. {item.title}
              </p>
            ))}
          </SidebarBlock>
        </aside>
      </div>
    </SiteShell>
  );
}

function SidebarBlock({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-slate-950">{icon}{title}</h2>
      <div className="grid gap-3">{children}</div>
    </Card>
  );
}

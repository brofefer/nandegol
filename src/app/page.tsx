import { Clock, Flame } from "lucide-react";
import Link from "next/link";
import { AdSlot } from "@/components/ads/AdSlot";
import { ProveedorPublicidad } from "@/components/ads/ProveedorPublicidad";
import { SportsSidebarServer } from "@/components/home/SportsSidebarServer";
import { AnimatedSection } from "@/components/layout/AnimatedSection";
import { SiteShell } from "@/components/layout/SiteShell";
import { CampeonesTemporada } from "@/components/home/CampeonesTemporada";
import { FeaturedNews } from "@/components/news/FeaturedNews";
import { NewsGrid } from "@/components/news/NewsGrid";
import { NewsEmptyState } from "@/components/news/NewsEmptyState";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { obtenerNoticiasPublicadas } from "@/lib/news";
import { campanasActivas } from "@/lib/publicidad/datos";

export default async function Home() {
  const [news, campanas] = await Promise.all([obtenerNoticiasPublicadas(), campanasActivas(true).catch(() => ({} as Awaited<ReturnType<typeof campanasActivas>>))]);
  const featuredNews = news.find((item) => item.featured) ?? news[0];
  const noticiasSecundarias = news.filter((item) => item.id !== featuredNews?.id);
  const ultimaHora = news.filter((item) => item.breaking);

  return (
    <SiteShell>
      <ProveedorPublicidad inicial={campanas}>
      <CampeonesTemporada />
      <AdSlot ubicacion="portada-superior" formato="leaderboard" className="border-b border-slate-200 bg-white px-4 py-4" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1fr_390px]">
        <div className="grid gap-6">
          {featuredNews ? <AnimatedSection><FeaturedNews article={featuredNews} /></AnimatedSection> : <AnimatedSection><NewsEmptyState /></AnimatedSection>}
          <AdSlot ubicacion="portada-flujo-movil" formato="horizontal" className="sm:hidden" />
          {noticiasSecundarias.length > 0 && <AnimatedSection>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-950">Últimas noticias</h2>
              <Badge variant="blue">Redacción nacional</Badge>
            </div>
            <NewsGrid articles={noticiasSecundarias} variant="home" />
          </AnimatedSection>}
        </div>
        <aside className="grid content-start gap-5">
          <SportsSidebarServer />
          <AdSlot ubicacion="portada-lateral" formato="rectangle" />
          <AdSlot ubicacion="portada-lateral-vertical" formato="vertical" />
          {ultimaHora.length > 0 && <SidebarBlock title="Última hora" icon={<Flame className="h-5 w-5" />}>
            {ultimaHora.map((item) => <Link key={item.id} href={`/noticias/${item.slug}`} className="font-bold leading-6 text-slate-800 transition hover:text-red-700">{item.title}</Link>)}
          </SidebarBlock>}
          {news.length > 0 && <SidebarBlock title="Lo más reciente" icon={<Clock className="h-5 w-5" />}>
            {news.slice(0, 4).map((item, index) => (
              <Link href={`/noticias/${item.slug}`} key={item.id} className="border-b border-slate-100 pb-2 text-sm font-bold transition hover:text-red-700">
                {index + 1}. {item.title}
              </Link>
            ))}
          </SidebarBlock>}
        </aside>
      </div>
      </ProveedorPublicidad>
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

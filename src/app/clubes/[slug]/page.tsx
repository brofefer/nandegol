import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClubHeader } from "@/components/clubs/ClubHeader";
import { ClubSquad } from "@/components/clubs/ClubSquad";
import { MatchCard } from "@/components/matches/MatchCard";
import { NewsCard } from "@/components/news/NewsCard";
import { StandingsTable } from "@/components/standings/StandingsTable";
import { SiteShell } from "@/components/layout/SiteShell";
import { clubs } from "@/data/clubs";
import { matches } from "@/data/matches";
import { news } from "@/data/news";
import { standings } from "@/data/standings";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return clubs.map((club) => ({ slug: club.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const club = clubs.find((item) => item.slug === slug);
  return { title: club?.name ?? "Club", description: `Detalle de ${club?.name ?? "club"} en Ñandegol.` };
}

export default async function ClubPage({ params }: Props) {
  const { slug } = await params;
  const club = clubs.find((item) => item.slug === slug);
  if (!club) notFound();
  const clubMatches = matches.filter((match) => match.homeTeamId === club.id || match.awayTeamId === club.id);
  return (
    <SiteShell>
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8">
        <ClubHeader club={club} />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-6">
            <section><h2 className="mb-4 text-2xl font-black">Plantel</h2><ClubSquad clubId={club.id} /></section>
            <section><h2 className="mb-4 text-2xl font-black">Últimos y próximos partidos</h2><div className="grid gap-4 md:grid-cols-2">{clubMatches.map((match) => <MatchCard key={match.id} match={match} />)}</div></section>
            <section><h2 className="mb-4 text-2xl font-black">Noticias relacionadas</h2><div className="grid gap-4 md:grid-cols-3">{news.slice(0, 3).map((item) => <NewsCard key={item.id} article={item} compact />)}</div></section>
          </div>
          <aside className="grid content-start gap-6">
            <section><h2 className="mb-4 text-2xl font-black">Posición</h2><StandingsTable standings={standings.filter((row) => row.clubId === club.id)} compact /></section>
            <section className="rounded-lg bg-white p-5 shadow-sm"><h2 className="text-xl font-black">Goleadores y asistidores</h2><p className="mt-3 text-sm text-slate-600">Módulo listo para conectarse con estadísticas del backend.</p></section>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}


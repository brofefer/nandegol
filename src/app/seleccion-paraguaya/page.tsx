import type { Metadata } from "next";
import Image from "next/image";
import { Filter, Flag, Trophy } from "lucide-react";
import { FixtureList } from "@/components/matches/FixtureList";
import { SiteShell } from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { normalizarPartidoPersistido } from "@/lib/sports-data/base-normalizada";
import { NewsGrid } from "@/components/news/NewsGrid";
import { obtenerNoticiasPublicadas } from "@/lib/news";

export const metadata: Metadata = { title: "Selección Paraguaya", description: "Partidos, resultados y actualidad deportiva de la Albirroja." };

const ID_PARAGUAY = 2380;

export default async function SeleccionParaguayaPage({ searchParams }: { searchParams: Promise<{ temporada?: string }> }) {
  const filasTemporadas = await db.partidoExterno.findMany({
    where: { OR: [{ localExternoId: ID_PARAGUAY }, { visitanteExternoId: ID_PARAGUAY }] },
    distinct: ["temporada"], select: { temporada: true }, orderBy: { temporada: "desc" },
  });
  const temporadas = filasTemporadas.map((item) => item.temporada);
  const pedida = Number((await searchParams).temporada);
  const temporada = temporadas.includes(pedida) ? pedida : temporadas[0] ?? new Date().getFullYear();
  const [registros, noticias] = await Promise.all([
    db.partidoExterno.findMany({
      where: { temporada, OR: [{ localExternoId: ID_PARAGUAY }, { visitanteExternoId: ID_PARAGUAY }] },
      include: { ajusteEditorial: true }, orderBy: { fechaHora: "asc" },
    }),
    obtenerNoticiasPublicadas("Selección Paraguaya"),
  ]);
  const partidos = registros.map(normalizarPartidoPersistido);
  const finalizados = partidos.filter((item) => item.status === "finished" && item.homeScore !== null && item.awayScore !== null);
  const balance = finalizados.reduce((acc, partido) => {
    const local = registros.find((item) => `api-football-partido-${item.externoId}` === partido.id)?.localExternoId === ID_PARAGUAY;
    const gf = local ? partido.homeScore! : partido.awayScore!;
    const gc = local ? partido.awayScore! : partido.homeScore!;
    if (gf > gc) acc.ganados += 1; else if (gf === gc) acc.empatados += 1; else acc.perdidos += 1;
    return acc;
  }, { ganados: 0, empatados: 0, perdidos: 0 });

  return (
    <SiteShell>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:items-end md:justify-between md:py-12">
          <div className="flex items-center gap-5">
            <Image src="https://media.api-sports.io/football/teams/2380.png" alt="Selección Paraguaya" width={88} height={88} className="h-20 w-20 object-contain" />
            <header><p className="flex items-center gap-2 text-xs font-bold uppercase text-red-700"><Flag className="h-4 w-4" />La Albirroja</p><h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">Selección Paraguaya</h1><p className="mt-2 text-sm text-slate-500">Agenda y resultados oficiales disponibles en Ñandegol.</p></header>
          </div>
          <form method="get" className="flex items-end gap-2"><label className="grid gap-1 text-xs font-bold text-slate-500">Temporada<select name="temporada" defaultValue={temporada} className="h-10 rounded-md border border-slate-200 bg-white px-3">{temporadas.map((anio) => <option key={anio}>{anio}</option>)}</select></label><Button type="submit"><Filter className="h-4 w-4" />Ver</Button></form>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-7 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-slate-200 md:grid-cols-4">
          {[['Partidos',partidos.length],['Victorias',balance.ganados],['Empates',balance.empatados],['Derrotas',balance.perdidos]].map(([etiqueta, valor]) => <div key={etiqueta} className="bg-white p-4"><Trophy className="h-4 w-4 text-red-700" /><p className="mt-2 text-2xl font-black">{valor}</p><p className="text-xs font-bold text-slate-400">{etiqueta}</p></div>)}
        </div>
        <FixtureList matches={partidos} />
        {noticias.length > 0 && <section className="mt-12 border-t border-slate-200 pt-8"><h2 className="mb-5 text-2xl font-black">Noticias de la Albirroja</h2><NewsGrid articles={noticias} /></section>}
      </section>
    </SiteShell>
  );
}

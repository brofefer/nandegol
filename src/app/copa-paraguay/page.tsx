import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, Clock3, Filter, Trophy } from "lucide-react";
import { CopaParaguayFormat } from "@/components/competitions/CopaParaguayFormat";
import { SiteShell } from "@/components/layout/SiteShell";
import { FixtureList } from "@/components/matches/FixtureList";
import { NewsGrid } from "@/components/news/NewsGrid";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copaParaguay2026 } from "@/data/copa-paraguay-2026";
import { obtenerNoticiasPublicadas } from "@/lib/news";
import {
  obtenerPartidosNormalizados,
  obtenerTemporadasDeCompeticion,
} from "@/lib/sports-data/base-normalizada";
import type { Match } from "@/types/match";

export const metadata: Metadata = {
  title: "Copa Paraguay: resultados y ediciones",
  description: "Resultados, próximos partidos, formato, archivo histórico y noticias de la Copa Paraguay.",
};

export default async function CopaParaguayPage({
  searchParams,
}: {
  searchParams: Promise<{ temporada?: string }>;
}) {
  const parametros = await searchParams;
  const temporadas = await obtenerTemporadasDeCompeticion(501);
  const solicitada = Number(parametros.temporada);
  const temporada = temporadas.includes(solicitada) ? solicitada : temporadas[0] ?? 2026;
  const [noticias, partidosGuardados] = await Promise.all([
    obtenerNoticiasPublicadas("Copa Paraguay"),
    obtenerPartidosNormalizados({ ligaId: 501, temporada }),
  ]);
  const partidos = partidosGuardados.length > 0
    ? partidosGuardados
    : temporada === 2026 ? copaParaguay2026 : [];
  const finalizados = partidos
    .filter((partido) => partido.status === "finished")
    .sort((a, b) => b.date.localeCompare(a.date));
  const pendientes = partidos
    .filter((partido) => partido.status === "scheduled")
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  const fases = agruparPorFase(finalizados);

  return (
    <SiteShell>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
          <header className="max-w-3xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase text-red-700">
              <Trophy className="h-4 w-4" />La Copa de Todos
            </p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">Copa Paraguay {temporada}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
              Resultados confirmados, próximos cruces y recorrido del certamen nacional de eliminación directa.
            </p>
          </header>
          {temporadas.length > 0 && (
            <form method="get" className="mt-6 flex items-end gap-2 border-t border-slate-200 pt-5">
              <label className="grid gap-1 text-xs font-bold text-slate-500">
                Edición
                <select
                  name="temporada"
                  defaultValue={temporada}
                  className="h-10 min-w-32 rounded-md border border-slate-200 bg-white px-3 text-sm"
                >
                  {temporadas.map((anio) => <option key={anio} value={anio}>{anio}</option>)}
                </select>
              </label>
              <Button type="submit"><Filter className="h-4 w-4" />Ver edición</Button>
            </form>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-slate-200 md:grid-cols-4">
          <Metric label="Edición" value={temporada} icon={Trophy} />
          <Metric label="Partidos" value={partidos.length} icon={CalendarDays} />
          <Metric label="Finalizados" value={finalizados.length} icon={CheckCircle2} />
          <Metric label="Próximos" value={pendientes.length} icon={Clock3} />
        </div>

        <Tabs defaultValue="resultados">
          <div className="mb-6 overflow-x-auto border-b border-slate-200">
            <TabsList className="h-auto min-w-max rounded-none bg-transparent p-0">
              <Tab value="resultados">Resultados</Tab>
              {pendientes.length > 0 && <Tab value="proximos">Próximos</Tab>}
              <Tab value="formato">Formato 2026</Tab>
              <Tab value="noticias">Noticias</Tab>
            </TabsList>
          </div>

          <TabsContent value="resultados">
            <div className="grid gap-8">
              {fases.map(([fase, encuentros]) => (
                <section key={fase}>
                  <SectionHeader title={traducirFase(fase)} detail={`${encuentros.length} partidos`} />
                  <FixtureList matches={encuentros} linkDetails={temporada !== 2026} />
                </section>
              ))}
              {fases.length === 0 && <FixtureList matches={[]} linkDetails={false} />}
            </div>
          </TabsContent>
          {pendientes.length > 0 && (
            <TabsContent value="proximos">
              <SectionHeader title="Próximos partidos" detail={`${pendientes.length} cruces programados`} />
              <FixtureList matches={pendientes} linkDetails={false} />
            </TabsContent>
          )}
          <TabsContent value="formato"><CopaParaguayFormat /></TabsContent>
          <TabsContent value="noticias"><NewsGrid articles={noticias} /></TabsContent>
        </Tabs>
      </main>
    </SiteShell>
  );
}

function agruparPorFase(partidos: Match[]) {
  const grupos = new Map<string, Match[]>();
  for (const partido of partidos) {
    const ronda = partido.roundName ?? "Fase sin especificar";
    const fase = ronda.match(/^Fase\s+\d+/i)?.[0] ?? ronda;
    grupos.set(fase, [...(grupos.get(fase) ?? []), partido]);
  }
  return [...grupos.entries()].sort((a, b) => {
    const fechaA = a[1].map((partido) => partido.date).sort()[0] ?? "";
    const fechaB = b[1].map((partido) => partido.date).sort()[0] ?? "";
    return fechaB.localeCompare(fechaA);
  });
}

function traducirFase(fase: string) {
  const traducciones: Record<string, string> = {
    Final: "Final",
    "Semi-finals": "Semifinales",
    "Quarter-finals": "Cuartos de final",
    "Round of 16": "Octavos de final",
    "Round of 32": "Dieciseisavos de final",
    "Round of 64": "Treintaidosavos de final",
    "1st Round": "Primera ronda",
    "2nd Round": "Segunda ronda",
    "3rd Round": "Tercera ronda",
  };
  return traducciones[fase] ?? fase;
}

function SectionHeader({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <h2 className="text-xl font-black text-slate-950">{title}</h2>
      <p className="text-xs font-bold text-slate-400">{detail}</p>
    </div>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: typeof Trophy;
}) {
  return (
    <div className="flex items-center gap-3 bg-white p-4">
      <Icon className="h-5 w-5 text-red-700" />
      <div>
        <p className="text-2xl font-black text-slate-950">{value}</p>
        <p className="text-xs font-bold text-slate-400">{label}</p>
      </div>
    </div>
  );
}

function Tab({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <TabsTrigger
      value={value}
      className="rounded-none border-b-2 border-transparent px-5 py-3 data-[state=active]:border-red-700 data-[state=active]:bg-transparent"
    >
      {children}
    </TabsTrigger>
  );
}

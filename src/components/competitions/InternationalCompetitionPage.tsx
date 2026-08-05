import { BarChart3, CalendarDays, Filter, Trophy } from "lucide-react";
import { FixtureList } from "@/components/matches/FixtureList";
import { SiteShell } from "@/components/layout/SiteShell";
import { StandingsTable } from "@/components/standings/StandingsTable";
import { Button } from "@/components/ui/button";
import { NewsGrid } from "@/components/news/NewsGrid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  obtenerResumenCompeticionInternacional,
  obtenerTemporadasDeCompeticion,
} from "@/lib/sports-data/base-normalizada";
import { obtenerNoticiasPublicadas } from "@/lib/news";

export async function InternationalCompetitionPage({
  ligaId,
  nombre,
  descripcion,
  categoriaNoticias,
  temporadaSolicitada,
}: {
  ligaId: number;
  nombre: string;
  descripcion: string;
  categoriaNoticias: string;
  temporadaSolicitada?: string;
}) {
  const temporadas = await obtenerTemporadasDeCompeticion(ligaId);
  const pedida = Number(temporadaSolicitada);
  const temporada = temporadas.includes(pedida) ? pedida : temporadas[0] ?? new Date().getFullYear();
  const [{ partidos, rendimiento }, noticias] = await Promise.all([
    obtenerResumenCompeticionInternacional(ligaId, temporada),
    obtenerNoticiasPublicadas(categoriaNoticias),
  ]);
  const finalizados = partidos.filter((partido) => partido.status === "finished");
  const proximos = partidos.filter((partido) => partido.status !== "finished");

  return (
    <SiteShell>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:py-12 lg:flex-row lg:items-end lg:justify-between">
          <header className="max-w-3xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase text-red-700"><Trophy className="h-4 w-4" />Conmebol</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">{nombre}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">{descripcion}</p>
          </header>
          <form method="get" className="flex items-end gap-2 border-y border-slate-200 py-3">
            <label className="grid gap-1 text-xs font-bold text-slate-500">
              Temporada
              <select name="temporada" defaultValue={temporada} className="h-10 min-w-32 rounded-md border border-slate-200 bg-white px-3 text-sm">
                {temporadas.map((anio) => <option key={anio} value={anio}>{anio}</option>)}
              </select>
            </label>
            <Button type="submit"><Filter className="h-4 w-4" />Ver</Button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-slate-200 md:grid-cols-4">
          <Metrica etiqueta="Partidos" valor={partidos.length} icono={CalendarDays} />
          <Metrica etiqueta="Finalizados" valor={finalizados.length} icono={BarChart3} />
          <Metrica etiqueta="Próximos" valor={proximos.length} icono={CalendarDays} />
          <Metrica etiqueta="Clubes paraguayos" valor={rendimiento.length} icono={Trophy} />
        </div>

        <Tabs defaultValue="partidos">
          <div className="mb-6 overflow-x-auto border-b border-slate-200">
            <TabsList className="h-auto min-w-max rounded-none bg-transparent p-0">
              <TabsTrigger value="partidos" className="rounded-none border-b-2 border-transparent px-5 py-3 data-[state=active]:border-red-700 data-[state=active]:bg-transparent">Todos los partidos</TabsTrigger>
              <TabsTrigger value="proximos" className="rounded-none border-b-2 border-transparent px-5 py-3 data-[state=active]:border-red-700 data-[state=active]:bg-transparent">Próximos</TabsTrigger>
              <TabsTrigger value="rendimiento" className="rounded-none border-b-2 border-transparent px-5 py-3 data-[state=active]:border-red-700 data-[state=active]:bg-transparent">Rendimiento paraguayo</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="partidos"><FixtureList matches={partidos} /></TabsContent>
          <TabsContent value="proximos"><FixtureList matches={proximos} /></TabsContent>
          <TabsContent value="rendimiento">
            <p className="mb-4 text-sm text-slate-500">Resumen calculado con los partidos disponibles de clubes paraguayos; no reemplaza la tabla oficial por grupos.</p>
            <StandingsTable standings={rendimiento} compact />
          </TabsContent>
        </Tabs>
        {noticias.length > 0 && <section className="mt-12 border-t border-slate-200 pt-8"><h2 className="mb-5 text-2xl font-black">Noticias de {nombre}</h2><NewsGrid articles={noticias} /></section>}
      </section>
    </SiteShell>
  );
}

function Metrica({ etiqueta, valor, icono: Icono }: { etiqueta: string; valor: number; icono: typeof Trophy }) {
  return (
    <div className="flex items-center gap-3 bg-white p-4">
      <Icono className="h-5 w-5 text-red-700" />
      <div><p className="text-2xl font-black text-slate-950">{valor}</p><p className="text-xs font-bold text-slate-400">{etiqueta}</p></div>
    </div>
  );
}

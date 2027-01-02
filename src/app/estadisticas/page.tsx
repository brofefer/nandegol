import type { Metadata } from "next";
import { Filter } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { AssistantsTable } from "@/components/stats/AssistantsTable";
import { CardsTable } from "@/components/stats/CardsTable";
import { GoalkeepersTable } from "@/components/stats/GoalkeepersTable";
import { TopScorersTable } from "@/components/stats/TopScorersTable";
import { ActualizadorDeportivo } from "@/components/sports/ActualizadorDeportivo";
import { TablaAcumulativa, TablaPromedios } from "@/components/stats/TablasAnuales";
import { obtenerTablasAnuales } from "@/lib/sports-data/tablas-anuales";
import { obtenerEstadisticasArqueros } from "@/lib/sports-data/arqueros";
import { LIGAS_API_FOOTBALL, obtenerLigaClausura } from "@/lib/sports-data/api-football/config";
import { obtenerAsistidores, obtenerGoleadores, obtenerTarjetas, obtenerTemporadasDisponibles } from "@/lib/sports-data/provider";

export const metadata: Metadata = { title: "Estadísticas", description: "Goleadores, asistentes, tarjetas y arqueros del torneo." };

type ParametrosEstadisticas = Promise<{ temporada?: string; liga?: string; vista?: string }>;

export default async function EstadisticasPage({ searchParams }: { searchParams: ParametrosEstadisticas }) {
  const parametros = await searchParams;
  const temporadas = await obtenerTemporadasDisponibles();
  const solicitada = Number(parametros.temporada);
  const temporada = temporadas.some((item) => item.anio === solicitada) ? solicitada : temporadas[0]?.anio ?? new Date().getFullYear();
  const ligasDisponibles = temporadas.find((item) => item.anio === temporada)?.ligas ?? [];
  const ligaSolicitada = Number(parametros.liga);
  const clausura = obtenerLigaClausura();
  const ligaId = ligasDisponibles.includes(ligaSolicitada)
    ? ligaSolicitada
    : ligasDisponibles.includes(clausura.id) ? clausura.id : ligasDisponibles[0] ?? clausura.id;
  const liga = LIGAS_API_FOOTBALL.find((item) => item.id === ligaId) ?? clausura;
  const consulta = { temporada, ligaId };
  const vistas = ["goles", "asistencias", "tarjetas", "arqueros", "acumulativa", "promedios"];
  const vista = parametros.vista && vistas.includes(parametros.vista) ? parametros.vista : "goles";
  const [goleadores, asistidores, tarjetas, arqueros, tablasAnuales] = await Promise.all([
    obtenerGoleadores(consulta), obtenerAsistidores(consulta), obtenerTarjetas(consulta), obtenerEstadisticasArqueros(ligaId, temporada),
    obtenerTablasAnuales(temporada),
  ]);

  return (
    <SiteShell>
      <ActualizadorDeportivo />
      <section className="mx-auto max-w-7xl px-4 py-8 md:py-12">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <header>
            <p className="text-xs font-bold uppercase text-red-700">Rendimiento</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">Estadísticas</h1>
            <p className="mt-3 text-sm text-slate-500">{liga.nombre} · Temporada {temporada}</p>
          </header>
          <form method="get" className="flex flex-col gap-3 border-y border-slate-200 bg-white py-4 sm:flex-row sm:items-end sm:px-4">
            <CampoSelect nombre="temporada" etiqueta="Temporada" valor={String(temporada)}>
              {temporadas.map((item) => <option key={item.anio} value={item.anio}>{item.anio}</option>)}
            </CampoSelect>
            <CampoSelect nombre="liga" etiqueta="Competición" valor={String(ligaId)}>
              {LIGAS_API_FOOTBALL.filter((item) => ligasDisponibles.length === 0 || ligasDisponibles.includes(item.id)).map((item) => <option key={item.id} value={item.id}>{item.nombre.replace("Division Profesional - ", "")}</option>)}
            </CampoSelect>
            <Button type="submit"><Filter className="h-4 w-4" />Actualizar</Button>
          </form>
        </div>

        <Tabs key={`${temporada}-${ligaId}-${vista}`} defaultValue={vista}>
          <div className="overflow-x-auto border-b border-slate-200">
            <TabsList className="h-auto min-w-max rounded-none bg-transparent p-0">
              {[['goles','Goleadores'],['asistencias','Asistidores'],['tarjetas','Tarjetas'],['arqueros','Arqueros'],['acumulativa','Acumulativa'],['promedios','Promedios']].map(([valor, etiqueta]) => (
                <TabsTrigger key={valor} value={valor} className="rounded-none border-b-2 border-transparent px-4 py-3 data-[state=active]:border-red-700 data-[state=active]:bg-transparent data-[state=active]:shadow-none">{etiqueta}</TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value="goles"><TopScorersTable stats={goleadores} /></TabsContent>
          <TabsContent value="asistencias"><AssistantsTable stats={asistidores} /></TabsContent>
          <TabsContent value="tarjetas">
            <Tabs defaultValue="amarillas">
              <div className="mb-4 flex justify-end">
                <TabsList className="grid w-full grid-cols-2 rounded-md bg-slate-100 p-1 sm:w-72">
                  <TabsTrigger value="amarillas" className="gap-2">
                    <span className="h-3 w-2 rounded-sm bg-amber-400" />Amarillas
                  </TabsTrigger>
                  <TabsTrigger value="rojas" className="gap-2">
                    <span className="h-3 w-2 rounded-sm bg-red-600" />Rojas
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="amarillas" className="mt-0"><CardsTable stats={tarjetas} tipo="yellowCards" /></TabsContent>
              <TabsContent value="rojas" className="mt-0"><CardsTable stats={tarjetas} tipo="redCards" /></TabsContent>
            </Tabs>
          </TabsContent>
          <TabsContent value="arqueros"><GoalkeepersTable datos={arqueros} /></TabsContent>
          <TabsContent value="acumulativa"><TablaAcumulativa tablas={tablasAnuales} temporada={temporada} /></TabsContent>
          <TabsContent value="promedios"><TablaPromedios tablas={tablasAnuales} temporada={temporada} /></TabsContent>
        </Tabs>
      </section>
    </SiteShell>
  );
}

function CampoSelect({ nombre, etiqueta, valor, children }: { nombre: string; etiqueta: string; valor: string; children: React.ReactNode }) {
  return <label className="grid gap-1.5 text-xs font-bold text-slate-500">{etiqueta}<select name={nombre} defaultValue={valor} className="h-10 min-w-40 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100">{children}</select></label>;
}

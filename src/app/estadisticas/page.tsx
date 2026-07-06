import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssistantsTable } from "@/components/stats/AssistantsTable";
import { CardsTable } from "@/components/stats/CardsTable";
import { GoalkeepersTable } from "@/components/stats/GoalkeepersTable";
import { StatsTable, TopScorersTable } from "@/components/stats/TopScorersTable";
import { obtenerArqueros, obtenerAsistidores, obtenerEstadisticasJugadores, obtenerGoleadores, obtenerTarjetas } from "@/lib/sports-data/provider";

export const metadata: Metadata = { title: "Estadísticas", description: "Goleadores, asistentes, tarjetas y arqueros del torneo." };

export default async function EstadisticasPage() {
  const estadisticas = await obtenerEstadisticasJugadores();
  const goleadores = await obtenerGoleadores();
  const asistidores = await obtenerAsistidores();
  const tarjetas = await obtenerTarjetas();
  const arqueros = await obtenerArqueros();

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-4xl font-black">Estadísticas</h1>
        <Tabs defaultValue="goles">
          <TabsList className="flex w-full flex-wrap justify-start">
            <TabsTrigger value="goles">Goleadores</TabsTrigger>
            <TabsTrigger value="asistencias">Asistidores</TabsTrigger>
            <TabsTrigger value="amarillas">Amarillas</TabsTrigger>
            <TabsTrigger value="rojas">Rojas</TabsTrigger>
            <TabsTrigger value="arqueros">Arqueros</TabsTrigger>
            <TabsTrigger value="equipos-goles">Más goleadores</TabsTrigger>
            <TabsTrigger value="equipos-defensa">Menos vencidos</TabsTrigger>
          </TabsList>
          <TabsContent value="goles"><TopScorersTable stats={goleadores} /></TabsContent>
          <TabsContent value="asistencias"><AssistantsTable stats={asistidores} /></TabsContent>
          <TabsContent value="amarillas"><CardsTable stats={tarjetas} /></TabsContent>
          <TabsContent value="rojas"><CardsTable stats={tarjetas} /></TabsContent>
          <TabsContent value="arqueros"><GoalkeepersTable stats={arqueros} /></TabsContent>
          <TabsContent value="equipos-goles"><StatsTable rows={estadisticas.slice(0, 6)} metric="goals" label="Goles" /></TabsContent>
          <TabsContent value="equipos-defensa"><GoalkeepersTable stats={arqueros} /></TabsContent>
        </Tabs>
      </section>
    </SiteShell>
  );
}


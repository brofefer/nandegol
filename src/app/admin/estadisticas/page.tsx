import Form from "next/form";
import { AlertTriangle, BarChart3 } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AssistantsTable } from "@/components/stats/AssistantsTable";
import { CardsTable } from "@/components/stats/CardsTable";
import { GoalkeepersTable } from "@/components/stats/GoalkeepersTable";
import { TopScorersTable } from "@/components/stats/TopScorersTable";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requerirPermiso } from "@/lib/admin/auth";
import { LIGAS_API_FOOTBALL, obtenerLigaClausura } from "@/lib/sports-data/api-football/config";
import {
  obtenerArqueros,
  obtenerAsistidores,
  obtenerGoleadores,
  obtenerTarjetas,
  obtenerTemporadasDisponibles,
} from "@/lib/sports-data/provider";

export const dynamic = "force-dynamic";

type Parametros = Promise<{ temporada?: string; liga?: string }>;

export default async function AdminEstadisticasPage({ searchParams }: { searchParams: Parametros }) {
  await requerirPermiso("partidos.ajustar");

  const { temporada: temporadaParam, liga: ligaParam } = await searchParams;
  const temporadas = await obtenerTemporadasDisponibles();
  const solicitada = Number(temporadaParam);
  const temporada = temporadas.some((item) => item.anio === solicitada)
    ? solicitada
    : temporadas[0]?.anio ?? new Date().getFullYear();

  const ligasDisponibles = temporadas.find((item) => item.anio === temporada)?.ligas ?? [];
  const clausura = obtenerLigaClausura();
  const ligaSolicitada = Number(ligaParam);
  const ligaId = ligasDisponibles.includes(ligaSolicitada)
    ? ligaSolicitada
    : ligasDisponibles.includes(clausura.id)
      ? clausura.id
      : ligasDisponibles[0] ?? clausura.id;

  const consulta = { temporada, ligaId };
  const [goleadores, asistidores, tarjetas, arqueros] = await Promise.all([
    obtenerGoleadores(consulta),
    obtenerAsistidores(consulta),
    obtenerTarjetas(consulta),
    obtenerArqueros(consulta),
  ]);

  const cobertura = [
    { nombre: "Goleadores", cantidad: goleadores.length },
    { nombre: "Asistidores", cantidad: asistidores.length },
    { nombre: "Tarjetas", cantidad: tarjetas.length },
    { nombre: "Arqueros", cantidad: arqueros.length },
  ];
  const faltantes = cobertura.filter((item) => item.cantidad === 0);

  return (
    <AdminLayout title="Estadísticas">
      <Alert>
        Estas son las mismas cifras que ve el público, leídas de los rankings sincronizados. Todavía
        no se editan desde acá: si un dato está mal, hay que volver a sincronizar la competición.
      </Alert>

      <Card className="mt-4 p-5">
        <Form action="/admin/estadisticas" className="grid gap-3 sm:grid-cols-[160px_minmax(220px,1fr)_auto] sm:items-end">
          <label className="grid gap-1.5 text-xs font-bold text-slate-500">
            Temporada
            <select name="temporada" defaultValue={String(temporada)} className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-slate-900">
              {temporadas.map((item) => <option key={item.anio} value={item.anio}>{item.anio}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-bold text-slate-500">
            Competición
            <select name="liga" defaultValue={String(ligaId)} className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-slate-900">
              {ligasDisponibles.map((id) => (
                <option key={id} value={id}>
                  {LIGAS_API_FOOTBALL.find((liga) => liga.id === id)?.nombre ?? `Liga ${id}`}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit"><BarChart3 className="h-4 w-4" />Ver</Button>
        </Form>
      </Card>

      <section className="mt-4 grid gap-3 sm:grid-cols-4">
        {cobertura.map((item) => (
          <div key={item.nombre} className="border-l-2 border-red-700 bg-white px-4 py-3">
            <p className="text-xs font-bold uppercase text-slate-400">{item.nombre}</p>
            <p className="mt-1 text-2xl font-black text-slate-950">{item.cantidad}</p>
          </div>
        ))}
      </section>

      {faltantes.length > 0 && (
        <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4" />
            Sin datos: {faltantes.map((item) => item.nombre).join(", ")}
          </p>
          <p className="mt-1">
            API-Football no publica todos los rankings para todas las ligas y temporadas. Probá la
            operación “Estadísticas de jugadores” en Integración; si sigue vacío después de
            sincronizar, es que la competición no tiene esos datos disponibles y no hay nada que
            recuperar.
          </p>
        </div>
      )}

      <div className="mt-6">
        <Tabs defaultValue="goles">
          <TabsList>
            <TabsTrigger value="goles">Goleadores</TabsTrigger>
            <TabsTrigger value="asistencias">Asistidores</TabsTrigger>
            <TabsTrigger value="tarjetas">Tarjetas</TabsTrigger>
            <TabsTrigger value="arqueros">Arqueros</TabsTrigger>
          </TabsList>
          <TabsContent value="goles"><TopScorersTable stats={goleadores} /></TabsContent>
          <TabsContent value="asistencias"><AssistantsTable stats={asistidores} /></TabsContent>
          <TabsContent value="tarjetas"><CardsTable stats={tarjetas} /></TabsContent>
          <TabsContent value="arqueros"><GoalkeepersTable stats={arqueros} /></TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}

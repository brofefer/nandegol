import Form from "next/form";
import { AlertTriangle, Calculator } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { StandingsTable } from "@/components/standings/StandingsTable";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requerirPermiso } from "@/lib/admin/auth";
import { formatearFecha } from "@/lib/fecha-hora";
import {
  obtenerCompeticionesConPartidos,
  obtenerTemporadasConPartidos,
} from "@/lib/sports-data/base-normalizada";
import { calcularTablaDesdePartidos } from "@/lib/sports-data/tabla-calculada";

export const dynamic = "force-dynamic";

type Parametros = Promise<{ temporada?: string; liga?: string }>;

export default async function AdminTablaPage({ searchParams }: { searchParams: Parametros }) {
  await requerirPermiso("partidos.ajustar");

  const { temporada: temporadaParam, liga: ligaParam } = await searchParams;
  const temporadas = await obtenerTemporadasConPartidos();
  const temporada = Number(temporadaParam) || temporadas[0];

  if (!temporada) {
    return (
      <AdminLayout title="Tabla de posiciones">
        <Alert>Todavía no hay partidos guardados. Ejecutá una sincronización antes de calcular la tabla.</Alert>
      </AdminLayout>
    );
  }

  const competiciones = await obtenerCompeticionesConPartidos(temporada);
  const ligaId = Number(ligaParam) || competiciones[0]?.id;
  const tabla = ligaId ? await calcularTablaDesdePartidos({ temporada, ligaId }) : null;
  const competicion = competiciones.find((item) => item.id === ligaId);

  return (
    <AdminLayout title="Tabla de posiciones">
      <Alert>
        Esta tabla se calcula con los partidos finalizados que hay guardados, no con la tabla oficial
        de la API. Sirve para las competiciones donde la API no publica posiciones, y para contrastar
        si los resultados almacenados coinciden con lo publicado.
      </Alert>

      <Card className="mt-4 p-5">
        <Form action="/admin/tabla" className="grid gap-3 sm:grid-cols-[160px_minmax(220px,1fr)_auto] sm:items-end">
          <label className="grid gap-1.5 text-xs font-bold text-slate-500">
            Temporada
            <select
              name="temporada"
              defaultValue={String(temporada)}
              className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-slate-900"
            >
              {temporadas.map((valor) => (
                <option key={valor} value={valor}>{valor}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-bold text-slate-500">
            Competición
            <select
              name="liga"
              defaultValue={String(ligaId ?? "")}
              className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-slate-900"
            >
              {competiciones.map((item) => (
                <option key={item.id} value={item.id}>{item.nombre}</option>
              ))}
            </select>
          </label>
          <Button type="submit"><Calculator className="h-4 w-4" />Calcular</Button>
        </Form>
      </Card>

      {tabla && (
        <>
          <section className="mt-4 grid gap-3 sm:grid-cols-3">
            <Dato titulo="Partidos considerados" valor={`${tabla.partidosFinalizados} de ${tabla.partidosTotales}`} />
            <Dato titulo="Clubes en la tabla" valor={String(tabla.standings.length)} />
            <Dato
              titulo="Último partido contado"
              valor={tabla.ultimoPartido ? formatearFecha(tabla.ultimoPartido.slice(0, 10)) : "sin datos"}
            />
          </section>

          {tabla.partidosSinMarcador.length > 0 && (
            <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4" />
                {tabla.partidosSinMarcador.length} partido(s) finalizado(s) sin marcador cargado
              </p>
              <p className="mt-1">
                No se suman a la tabla: contarlos como 0-0 inventaría un empate. Completá el marcador
                desde la administración de partidos, o volvé a sincronizar la competición.
              </p>
              <ul className="mt-2 grid gap-1 text-xs">
                {tabla.partidosSinMarcador.slice(0, 10).map((partido) => (
                  <li key={partido.id}>• {formatearFecha(partido.date)} · jornada {partido.round}</li>
                ))}
              </ul>
            </div>
          )}

          {!tabla.completa && (
            <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-950">
              <p className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4" />
                Tabla parcial: faltan {tabla.clubesFaltantes} club(es) que disputaron partidos
              </p>
              <p className="mt-1">
                Pasa en las copas internacionales, donde se guardan los clubes paraguayos pero no sus
                rivales extranjeros. Los goles de esos partidos entran de un lado y no del otro, así
                que las columnas no cierran. Esto <strong>no es una tabla de posiciones válida</strong>:
                sirve para revisar el rendimiento de los clubes paraguayos, nada más.
              </p>
            </div>
          )}

          <Card className="mt-4 overflow-hidden">
            <div className="border-b border-slate-200 p-5">
              <h2 className="text-lg font-black">{competicion?.nombre} · {temporada}</h2>
              <p className="text-sm text-slate-600">
                {tabla.completa ? "Tabla completa: todos los clubes que jugaron están incluidos." : "Tabla parcial, ver advertencia."}
              </p>
            </div>
            {tabla.standings.length > 0 ? (
              <StandingsTable standings={tabla.standings} />
            ) : (
              <p className="p-6 text-center text-slate-500">
                {tabla.partidosFinalizados > 0
                  ? `Hay ${tabla.partidosFinalizados} partido(s) finalizado(s), pero ninguno de sus clubes está en el catálogo normalizado. Sincronizá el catálogo de la competición para poder calcular la tabla.`
                  : "No hay partidos finalizados en esta competición."}
              </p>
            )}
          </Card>
        </>
      )}
    </AdminLayout>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="border-l-2 border-red-700 bg-white px-4 py-3">
      <p className="text-xs font-bold uppercase text-slate-400">{titulo}</p>
      <p className="mt-1 text-xl font-black text-slate-950">{valor}</p>
    </div>
  );
}

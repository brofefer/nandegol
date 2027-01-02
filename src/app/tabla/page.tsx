import type { Metadata } from "next";
import Link from "next/link";
import { Filter } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { StandingsTable } from "@/components/standings/StandingsTable";
import { ActualizadorDeportivo } from "@/components/sports/ActualizadorDeportivo";
import { Button } from "@/components/ui/button";
import { LIGAS_API_FOOTBALL, obtenerLigaClausura } from "@/lib/sports-data/api-football/config";
import { obtenerTabla, obtenerTemporadasDisponibles } from "@/lib/sports-data/provider";

export const metadata: Metadata = { title: "Tabla de posiciones", description: "Tabla de posiciones del torneo seleccionado." };

type ParametrosTabla = Promise<{ temporada?: string; liga?: string }>;

export default async function TablaPage({ searchParams }: { searchParams: ParametrosTabla }) {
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
  const tabla = await obtenerTabla({ temporada, ligaId });

  return (
    <SiteShell>
      <ActualizadorDeportivo />
      <section className="mx-auto max-w-7xl px-4 py-8 md:py-12">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <header>
            <p className="text-xs font-bold uppercase text-red-700">Competición</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">Tabla de posiciones</h1>
            <p className="mt-3 text-sm text-slate-500">{liga.nombre} · Temporada {temporada}</p>
          </header>
          <form method="get" className="flex flex-col gap-3 border-y border-slate-200 bg-white py-4 sm:flex-row sm:items-end sm:px-4">
            <CampoSelect nombre="temporada" etiqueta="Temporada" valor={String(temporada)}>
              {temporadas.map((item) => <option key={item.anio} value={item.anio}>{item.anio}</option>)}
            </CampoSelect>
            <CampoSelect nombre="liga" etiqueta="Competición" valor={String(ligaId)}>
              {LIGAS_API_FOOTBALL.filter((item) => ligasDisponibles.length === 0 || ligasDisponibles.includes(item.id)).map((item) => (
                <option key={item.id} value={item.id}>{item.nombre.replace("Division Profesional - ", "")}</option>
              ))}
            </CampoSelect>
            <Button type="submit"><Filter className="h-4 w-4" />Ver tabla</Button>
          </form>
        </div>
        <StandingsTable standings={tabla} />
        <p className="mt-4 text-sm text-slate-500">Esta tabla corresponde al torneo seleccionado. Los cupos internacionales dependen de la <Link className="font-bold text-red-700 underline" href={`/estadisticas?temporada=${temporada}&vista=acumulativa`}>acumulativa anual</Link>, los títulos de liga y la Copa Paraguay; el descenso se determina por <Link className="font-bold text-red-700 underline" href={`/estadisticas?temporada=${temporada}&vista=promedios`}>promedios</Link>.</p>
      </section>
    </SiteShell>
  );
}

function CampoSelect({ nombre, etiqueta, valor, children }: { nombre: string; etiqueta: string; valor: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-xs font-bold text-slate-500">
      {etiqueta}
      <select name={nombre} defaultValue={valor} className="h-10 min-w-40 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100">{children}</select>
    </label>
  );
}

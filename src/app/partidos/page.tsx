import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Filter, RotateCcw } from "lucide-react";
import { FixtureList } from "@/components/matches/FixtureList";
import { SiteShell } from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { formatearFecha } from "@/lib/fecha-hora";
import { obtenerLigaClausura } from "@/lib/sports-data/api-football/config";
import { obtenerClubes, obtenerCompeticionesDisponibles, obtenerPartidos, obtenerTemporadasDisponibles } from "@/lib/sports-data/provider";
import type { Match } from "@/types/match";

export const metadata: Metadata = { title: "Partidos", description: "Fixture, resultados y próximos partidos del fútbol paraguayo." };

type ParametrosPartidos = Promise<{
  temporada?: string;
  liga?: string;
  club?: string;
  estado?: string;
  jornada?: string;
  fecha?: string;
}>;

function numeroSeguro(valor: string | undefined) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : undefined;
}

function coincideEstado(partido: Match, estado?: string) {
  if (!estado || estado === "todos") return true;
  if (estado === "resultados") return partido.status === "finished";
  if (estado === "proximos") return ["scheduled", "to_be_defined", "postponed"].includes(partido.status);
  if (estado === "en-vivo") return ["live", "halftime", "interrupted"].includes(partido.status);
  return true;
}

function fechaParaguay() {
  // Se reutiliza la utilidad del proyecto en lugar de formatear con la zona
  // IANA: el tzdata del runtime puede no incluir la abolicion del horario de
  // verano en Paraguay y devolver un dia corrido cerca de la medianoche.
  const [dia, mes, anio] = formatearFecha(new Date()).split("-");
  return `${anio}-${mes}-${dia}`;
}

function diaUtc(fecha: string) {
  const [anio, mes, dia] = fecha.slice(0, 10).split("-").map(Number);
  return Math.floor(Date.UTC(anio, mes - 1, dia) / 86_400_000);
}

function rangoSemana(fecha: string) {
  const dia = diaUtc(fecha);
  const diaSemana = new Date(dia * 86_400_000).getUTCDay();
  const inicio = dia - (diaSemana === 0 ? 6 : diaSemana - 1);
  return { inicio, fin: inicio + 6 };
}

function distanciaMasCercana(partidos: Match[], hoy: number) {
  if (partidos.length === 0) return Number.POSITIVE_INFINITY;
  return Math.min(...partidos.map((partido) => Math.abs(diaUtc(partido.date) - hoy)));
}

function elegirJornadaActual(partidos: Match[], hoy: number, inicioSemana: number, finSemana: number) {
  const enVivo = partidos.find((partido) => ["live", "halftime", "interrupted"].includes(partido.status));
  if (enVivo?.round) return enVivo.round;

  const estaSemana = partidos.find((partido) => {
    const fecha = diaUtc(partido.date);
    return fecha >= inicioSemana && fecha <= finSemana;
  });
  if (estaSemana?.round) return estaSemana.round;

  const proximo = partidos.find((partido) =>
    diaUtc(partido.date) >= hoy
    && ["scheduled", "to_be_defined", "postponed"].includes(partido.status),
  );
  if (proximo?.round) return proximo.round;

  return [...partidos].reverse().find((partido) => partido.round)?.round;
}

export default async function PartidosPage({ searchParams }: { searchParams: ParametrosPartidos }) {
  const parametros = await searchParams;
  const temporadas = await obtenerTemporadasDisponibles();
  const temporadaSolicitada = numeroSeguro(parametros.temporada);
  const temporada = temporadas.some((item) => item.anio === temporadaSolicitada)
    ? temporadaSolicitada!
    : temporadas[0]?.anio ?? new Date().getFullYear();
  const competiciones = await obtenerCompeticionesDisponibles(temporada);
  const ligasDisponibles = competiciones.map((item) => item.id);
  const ligaPedida = numeroSeguro(parametros.liga);
  const hoyFecha = fechaParaguay();
  const hoy = diaUtc(hoyFecha);
  const semana = rangoSemana(hoyFecha);
  const partidosPorLiga = await Promise.all(
    competiciones.map(async (competicion) => ({
      ligaId: competicion.id,
      partidos: await obtenerPartidos({ temporada, ligaId: competicion.id }),
    })),
  );
  const ligaAutomatica = [...partidosPorLiga].sort(
    (a, b) => distanciaMasCercana(a.partidos, hoy) - distanciaMasCercana(b.partidos, hoy),
  )[0]?.ligaId;
  const ligaClausuraId = obtenerLigaClausura().id;
  const ligaId = ligaPedida && ligasDisponibles.includes(ligaPedida)
    ? ligaPedida
    : ligasDisponibles.includes(ligaClausuraId)
      ? ligaClausuraId
      : ligaAutomatica ?? ligasDisponibles[0] ?? 0;
  const consulta = { temporada, ligaId };
  const partidos = partidosPorLiga.find((item) => item.ligaId === ligaId)?.partidos
    ?? await obtenerPartidos(consulta);
  const clubes = await obtenerClubes(consulta);
  const competicionActual = competiciones.find((item) => item.id === ligaId);

  const filtradosBase = partidos.filter((partido) => {
    const coincideClub = !parametros.club || partido.homeTeamId === parametros.club || partido.awayTeamId === parametros.club;
    const coincideFecha = !parametros.fecha || partido.date === parametros.fecha;
    return coincideClub && coincideFecha && coincideEstado(partido, parametros.estado);
  });
  const jornadas = [...new Set(filtradosBase.map((partido) => partido.round).filter(Boolean))].sort((a, b) => a - b);
  const jornadaPedida = numeroSeguro(parametros.jornada);
  const jornadaSugerida = elegirJornadaActual(filtradosBase, hoy, semana.inicio, semana.fin);
  const jornada = jornadaPedida && jornadas.includes(jornadaPedida) ? jornadaPedida : jornadaSugerida;
  const partidosVisibles = parametros.jornada === "todas" || parametros.fecha
    ? filtradosBase
    : filtradosBase.filter((partido) => partido.round === jornada);
  const indiceJornada = jornada ? jornadas.indexOf(jornada) : -1;

  const parametrosBase = new URLSearchParams();
  parametrosBase.set("temporada", String(temporada));
  if (ligaId) parametrosBase.set("liga", String(ligaId));
  if (parametros.club) parametrosBase.set("club", parametros.club);
  if (parametros.estado) parametrosBase.set("estado", parametros.estado);

  const enlaceJornada = (destino: number) => {
    const nuevos = new URLSearchParams(parametrosBase);
    nuevos.set("jornada", String(destino));
    return `/partidos?${nuevos.toString()}`;
  };

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8 md:py-12">
        <header className="mb-7 max-w-3xl">
          <p className="text-xs font-bold uppercase text-red-700">Centro de partidos</p>
          <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">Partidos y resultados</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">Fixture oficial, marcadores y agenda del fútbol paraguayo.</p>
        </header>

        <details className="group mb-8 border-y border-slate-200 bg-white md:rounded-md md:border">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 [&::-webkit-details-marker]:hidden md:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-slate-100 text-slate-600">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase text-slate-400">Competición seleccionada</p>
                <p className="truncate text-sm font-black text-slate-900">
                  {competicionActual?.nombre.replace("Division Profesional - ", "") ?? "Partidos"} · {temporada}
                </p>
              </div>
            </div>
            <span className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-bold text-slate-700 transition group-open:border-slate-300 group-open:bg-slate-50">
              <Filter className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Filtros</span>
              <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" />
            </span>
          </summary>

          <Form action="/partidos" className="grid gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-4 sm:grid-cols-2 lg:grid-cols-[0.7fr_1.15fr_1.15fr_0.9fr_1fr_auto] lg:items-end md:px-5">
            <CampoSelect nombre="temporada" etiqueta="Temporada" valor={String(temporada)}>
              {temporadas.map((item) => <option key={item.anio} value={item.anio}>{item.anio}</option>)}
            </CampoSelect>
            <CampoSelect nombre="liga" etiqueta="Competición" valor={String(ligaId)}>
              {competiciones.map((liga) => <option key={liga.id} value={liga.id}>{liga.nombre.replace("Division Profesional - ", "")}</option>)}
            </CampoSelect>
            <CampoSelect nombre="club" etiqueta="Club" valor={parametros.club ?? ""}>
              <option value="">Todos</option>
              {clubes.map((club) => <option key={club.id} value={club.id}>{club.name}</option>)}
            </CampoSelect>
            <CampoSelect nombre="estado" etiqueta="Estado" valor={parametros.estado ?? "todos"}>
              <option value="todos">Todos</option>
              <option value="resultados">Resultados</option>
              <option value="proximos">Próximos</option>
              <option value="en-vivo">En vivo</option>
            </CampoSelect>
            <label className="grid gap-1.5 text-xs font-bold text-slate-500">
              Fecha
              <input name="fecha" type="date" defaultValue={parametros.fecha} className="h-10 min-w-0 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100" />
            </label>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
              <Button type="submit" className="flex-1 lg:px-5"><Filter className="h-4 w-4" />Aplicar</Button>
              <Button asChild type="button" variant="outline" size="icon"><Link href="/partidos" aria-label="Limpiar filtros"><RotateCcw className="h-4 w-4" /></Link></Button>
            </div>
          </Form>
        </details>

        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400">{partidosVisibles.length} partidos</p>
            <h2 className="mt-1 text-xl font-black text-slate-900">{parametros.jornada === "todas" ? "Todas las fechas" : jornada ? `Fecha ${jornada}` : "Sin jornada"}</h2>
          </div>
          {indiceJornada >= 0 && (
            <nav className="flex items-center gap-1" aria-label="Navegación de jornadas">
              <Button asChild variant="outline" size="icon" disabled={indiceJornada <= 0}>
                <Link href={indiceJornada > 0 ? enlaceJornada(jornadas[indiceJornada - 1]) : "#"} aria-label="Jornada anterior"><ChevronLeft className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="icon" disabled={indiceJornada >= jornadas.length - 1}>
                <Link href={indiceJornada < jornadas.length - 1 ? enlaceJornada(jornadas[indiceJornada + 1]) : "#"} aria-label="Jornada siguiente"><ChevronRight className="h-4 w-4" /></Link>
              </Button>
            </nav>
          )}
        </div>
        <FixtureList matches={partidosVisibles} />
      </section>
    </SiteShell>
  );
}

function CampoSelect({ nombre, etiqueta, valor, children }: { nombre: string; etiqueta: string; valor: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-xs font-bold text-slate-500">
      {etiqueta}
      <select name={nombre} defaultValue={valor} className="h-10 min-w-0 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100">
        {children}
      </select>
    </label>
  );
}

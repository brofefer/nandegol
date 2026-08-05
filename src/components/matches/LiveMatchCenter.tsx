"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChevronLeft, Clock3, ExternalLink, MapPin, Shield, UserRound } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { LineupPitch } from "@/components/matches/LineupPitch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { formatearFecha } from "@/lib/fecha-hora";
import type {
  AlineacionApi,
  DetallePartidoPublico,
  EstadisticaEquipoApi,
} from "@/lib/sports-data/detalle-partido";
import type { EventoFixtureApi } from "@/lib/sports-data/api-football/types";

export function LiveMatchCenter({ initialData, matchId }: { initialData: DetallePartidoPublico; matchId: string }) {
  const [detalle, setDetalle] = useState(initialData);
  const partido = detalle.partido;
  const alineacionesCompletas = detalle.alineaciones.filter(
    (alineacion) => (alineacion.startXI?.length ?? 0) > 0,
  );

  useEffect(() => {
    let cancelado = false;
    const actualizar = async () => {
      if (document.visibilityState !== "visible") return;
      const respuesta = await fetch(`/api/partidos/${matchId}`, { cache: "no-store" }).catch(() => null);
      if (!respuesta?.ok) return;
      const nuevosDatos = await respuesta.json() as DetallePartidoPublico;
      if (!cancelado) setDetalle(nuevosDatos);
    };
    const estado = partido.status;
    const intervaloMs = ["live", "halftime", "interrupted"].includes(estado)
      ? 10_000
      : ["scheduled", "to_be_defined"].includes(estado) ? 30_000 : null;

    void actualizar();
    document.addEventListener("visibilitychange", actualizar);
    const intervalo = intervaloMs ? window.setInterval(actualizar, intervaloMs) : null;
    return () => {
      cancelado = true;
      if (intervalo) window.clearInterval(intervalo);
      document.removeEventListener("visibilitychange", actualizar);
    };
  }, [matchId, partido.status]);

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-950 text-white">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-5xl px-4 py-7 md:py-10">
          <Link href="/partidos" className="mb-6 inline-flex items-center gap-1 text-xs font-bold text-slate-300 transition hover:text-white">
            <ChevronLeft className="h-4 w-4" /> Volver al fixture
          </Link>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase text-red-400">{partido.competitionName} · Fecha {partido.round}</p>
              <p className="mt-1 text-sm text-slate-300">{formatearFecha(partido.date)} · {partido.time}</p>
            </div>
            <div className="flex items-center gap-2">
              {partido.elapsed !== null && partido.elapsed !== undefined && <span className="text-sm font-black tabular-nums">{partido.elapsed}&apos;</span>}
              <MatchStatusBadge status={partido.status} />
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-8">
            <Equipo nombre={partido.homeTeamName ?? "Local"} logo={partido.homeTeamLogoUrl} />
            <div className="text-center">
              <p className="whitespace-nowrap text-4xl font-black tabular-nums md:text-6xl">
                {partido.homeScore ?? "–"}<span className="px-2 text-slate-500">:</span>{partido.awayScore ?? "–"}
              </p>
            </div>
            <Equipo nombre={partido.awayTeamName ?? "Visitante"} logo={partido.awayTeamLogoUrl} />
          </div>

          <div className="mt-8 grid gap-3 border-t border-white/10 pt-5 text-sm text-slate-300 sm:grid-cols-3">
            <Dato icon={<MapPin />} texto={partido.stadium} />
            <Dato icon={<CalendarDays />} texto={detalle.ciudad ?? "Paraguay"} />
            <Dato icon={<UserRound />} texto={detalle.arbitro ?? "Árbitro a confirmar"} />
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 md:py-12">
        <Tabs defaultValue="eventos">
          <TabsList className="grid h-auto w-full grid-cols-3 rounded-none border-b border-slate-200 bg-transparent p-0">
            <TabsTrigger value="eventos" className="rounded-none border-b-2 border-transparent py-3 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Eventos</TabsTrigger>
            <TabsTrigger value="alineaciones" className="rounded-none border-b-2 border-transparent py-3 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Alineaciones</TabsTrigger>
            <TabsTrigger value="estadisticas" className="rounded-none border-b-2 border-transparent py-3 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Estadísticas</TabsTrigger>
          </TabsList>

          <TabsContent value="eventos" className="mt-6">
            {detalle.eventos.length > 0
              ? (
                  <ListaEventos
                    eventos={detalle.eventos}
                    localExternoId={partido.homeTeamExternalId}
                    localNombre={partido.homeTeamName}
                    visitanteNombre={partido.awayTeamName}
                  />
                )
              : <ModuloSinDatos disponible={detalle.cobertura.eventos} nombre="eventos minuto a minuto" />}
          </TabsContent>
          <TabsContent value="alineaciones" className="mt-6">
            {alineacionesCompletas.length > 0
              ? (
                <div>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs text-slate-500">
                    <span>
                      Fuente: <strong className="text-slate-800">
                        {detalle.origenAlineaciones === "editorial"
                          ? detalle.fuenteAlineaciones ?? "Información verificada"
                          : "Información oficial"}
                      </strong>
                      {detalle.origenAlineaciones === "editorial" && " · Verificación editorial"}
                    </span>
                    {detalle.referenciaAlineaciones && (
                      <a href={detalle.referenciaAlineaciones} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-blue-700 hover:text-red-700">
                        Ver referencia <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  <Alineaciones alineaciones={alineacionesCompletas} />
                </div>
              )
              : <ModuloSinDatos disponible={detalle.cobertura.alineaciones} nombre="alineaciones" />}
          </TabsContent>
          <TabsContent value="estadisticas" className="mt-6">
            {detalle.estadisticas.length > 0
              ? <Estadisticas estadisticas={detalle.estadisticas} />
              : <ModuloSinDatos disponible={detalle.cobertura.estadisticas} nombre="estadísticas detalladas" />}
          </TabsContent>
        </Tabs>

        <p className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Clock3 className="h-3.5 w-3.5" /> La información se actualiza automáticamente durante el partido.
        </p>
      </section>
    </div>
  );
}

function Equipo({ nombre, logo }: { nombre: string; logo?: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-3 text-center">
      {logo
        ? <Image src={logo} alt={`Escudo de ${nombre}`} width={88} height={88} className="h-16 w-16 object-contain md:h-24 md:w-24" priority />
        : <Shield className="h-16 w-16 text-slate-500 md:h-24 md:w-24" />}
      <h1 className="text-sm font-black leading-tight md:text-xl">{nombre}</h1>
    </div>
  );
}

function Dato({ icon, texto }: { icon: React.ReactNode; texto: string }) {
  return <span className="flex items-center gap-2 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0">{icon}{texto}</span>;
}

function ListaEventos({
  eventos,
  localExternoId,
  localNombre,
  visitanteNombre,
}: {
  eventos: EventoFixtureApi[];
  localExternoId?: number;
  localNombre?: string;
  visitanteNombre?: string;
}) {
  return (
    <div className="border-y border-slate-200">
      <div className="grid grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] items-center bg-slate-50 px-2 py-3 text-xs font-black text-slate-700 sm:grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] sm:px-4">
        <span className="truncate text-right">{localNombre ?? "Local"}</span>
        <span className="text-center text-[10px] uppercase text-slate-400">Min.</span>
        <span className="truncate">{visitanteNombre ?? "Visitante"}</span>
      </div>
      {eventos.map((evento, indice) => (
        <div
          key={`${evento.time.elapsed}-${evento.player.id}-${indice}`}
          className="grid min-h-20 grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] items-center border-t border-slate-100 px-2 py-3 sm:grid-cols-[minmax(0,1fr)_64px_minmax(0,1fr)] sm:px-4"
        >
          {evento.team.id === localExternoId
            ? <DetalleEvento evento={evento} alineacion="derecha" />
            : <span aria-hidden />}
          <strong className="text-center text-base tabular-nums text-red-700 sm:text-lg">
            {evento.time.elapsed ?? "–"}&apos;
          </strong>
          {evento.team.id !== localExternoId
            ? <DetalleEvento evento={evento} alineacion="izquierda" />
            : <span aria-hidden />}
        </div>
      ))}
    </div>
  );
}

function DetalleEvento({ evento, alineacion }: { evento: EventoFixtureApi; alineacion: "izquierda" | "derecha" }) {
  const esCambio = evento.type.toLowerCase().includes("subst");
  return (
    <div className={`min-w-0 ${alineacion === "derecha" ? "text-right" : "text-left"}`}>
      <p className="text-xs font-black leading-4 text-slate-950 sm:text-sm">{etiquetaEvento(evento)}</p>
      <p className="mt-1 truncate text-xs text-slate-600 sm:text-sm">
        {esCambio ? "Sale: " : ""}{evento.player.name ?? "Jugador sin identificar"}
      </p>
      {evento.assist.name && (
        <p className="mt-0.5 truncate text-[10px] text-slate-400 sm:text-xs">
          {esCambio ? "Ingresa" : "Asistencia"}: {evento.assist.name}
        </p>
      )}
    </div>
  );
}

function etiquetaEvento(evento: EventoFixtureApi) {
  const tipo = evento.type.toLowerCase();
  const detalle = traducirDetalleEvento(evento.detail);
  if (tipo.includes("goal")) return detalle;
  if (tipo.includes("card")) return detalle;
  if (tipo.includes("subst")) return "Cambio";
  if (tipo.includes("var")) return detalle;
  return "Incidencia del partido";
}

function Alineaciones({ alineaciones }: { alineaciones: AlineacionApi[] }) {
  const [indiceActivo, setIndiceActivo] = useState(0);
  const activa = alineaciones[indiceActivo] ?? alineaciones[0];

  return (
    <div className="mx-auto max-w-xl">
      <div
        className="mb-5 grid border border-slate-200 bg-slate-50 p-1"
        style={{ gridTemplateColumns: `repeat(${Math.min(2, alineaciones.length)}, minmax(0, 1fr))` }}
      >
        {alineaciones.slice(0, 2).map((alineacion, indice) => (
          <button
            key={alineacion.team?.id ?? indice}
            type="button"
            onClick={() => setIndiceActivo(indice)}
            className={`relative min-w-0 px-3 py-2.5 text-sm font-black transition ${
              indiceActivo === indice ? "text-red-700" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {indiceActivo === indice && (
              <motion.span layoutId="alineacion-activa" className="absolute inset-0 bg-white shadow-sm" />
            )}
            <span className="relative block truncate">{alineacion.team?.name ?? `Equipo ${indice + 1}`}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={activa.team?.id ?? indiceActivo}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          <LineupPitch alineacion={activa} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Estadisticas({ estadisticas }: { estadisticas: EstadisticaEquipoApi[] }) {
  const tipos = [...new Set(estadisticas.flatMap((equipo) => equipo.statistics?.map((item) => item.type).filter(Boolean) ?? []))];
  return (
    <div className="border-y border-slate-200">
      <div className="grid grid-cols-[minmax(64px,1fr)_minmax(120px,180px)_minmax(64px,1fr)] items-stretch bg-slate-50 px-2 py-3 text-center text-xs font-black sm:grid-cols-[minmax(90px,1fr)_minmax(180px,240px)_minmax(90px,1fr)] sm:px-4 sm:text-sm">
        <span className="flex items-center justify-center">{estadisticas[0]?.team?.name}</span>
        <span className="flex items-center justify-center text-slate-500">Dato</span>
        <span className="flex items-center justify-center">{estadisticas[1]?.team?.name}</span>
      </div>
      {tipos.map((tipo) => (
        <div key={tipo} className="grid grid-cols-[minmax(64px,1fr)_minmax(120px,180px)_minmax(64px,1fr)] items-stretch border-t border-slate-100 px-2 text-center text-sm sm:grid-cols-[minmax(90px,1fr)_minmax(180px,240px)_minmax(90px,1fr)] sm:px-4">
          <strong className="flex min-h-11 items-center justify-center tabular-nums">{valorEstadistica(estadisticas[0], tipo)}</strong>
          <span className="flex min-h-11 items-center justify-center border-x border-slate-100 px-2 text-xs font-semibold leading-4 text-slate-500">{traducirEstadistica(tipo)}</span>
          <strong className="flex min-h-11 items-center justify-center tabular-nums">{valorEstadistica(estadisticas[1], tipo)}</strong>
        </div>
      ))}
    </div>
  );
}

function valorEstadistica(equipo: EstadisticaEquipoApi | undefined, tipo: string | undefined) {
  return equipo?.statistics?.find((item) => item.type === tipo)?.value ?? "–";
}

function traducirDetalleEvento(detalle: string) {
  const traducciones: Record<string, string> = {
    "normal goal": "Gol de jugada",
    penalty: "Gol de penal",
    "penalty goal": "Gol de penal",
    "own goal": "Autogol",
    "missed penalty": "Penal fallado",
    "yellow card": "Tarjeta amarilla",
    "red card": "Tarjeta roja",
    "second yellow card": "Segunda amarilla y expulsión",
    "substitution 1": "Cambio",
    "substitution 2": "Cambio",
    "substitution 3": "Cambio",
    "goal cancelled": "Gol anulado",
    "penalty confirmed": "Penal confirmado",
  };
  return traducciones[detalle.trim().toLowerCase()] ?? "Incidencia del partido";
}

function traducirEstadistica(tipo?: string) {
  const clave = tipo?.trim().toLowerCase().replaceAll("_", " ") ?? "";
  const traducciones: Record<string, string> = {
    "shots on goal": "Remates al arco",
    "shots off goal": "Remates desviados",
    "total shots": "Remates totales",
    "blocked shots": "Remates bloqueados",
    "shots insidebox": "Remates dentro del área",
    "shots outsidebox": "Remates fuera del área",
    fouls: "Faltas",
    "corner kicks": "Tiros de esquina",
    offsides: "Posiciones adelantadas",
    "ball possession": "Posesión del balón",
    "yellow cards": "Tarjetas amarillas",
    "red cards": "Tarjetas rojas",
    "goalkeeper saves": "Atajadas",
    "total passes": "Pases totales",
    "passes accurate": "Pases acertados",
    "passes %": "Precisión de pases",
    "expected goals": "Goles esperados",
    "goals prevented": "Goles evitados",
  };
  return traducciones[clave] ?? "Otro dato";
}

function ModuloSinDatos({ disponible, nombre }: { disponible: boolean; nombre: string }) {
  return (
    <Alert className="border-slate-200 bg-slate-50 py-8 text-center text-slate-600">
      {disponible
        ? `Todavía no llegaron ${nombre} para este partido.`
        : `La información de ${nombre} no está disponible por el momento.`}
    </Alert>
  );
}

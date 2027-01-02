import "server-only";

import type { AjustePartidoExterno, PartidoExterno } from "@prisma/client";
import { db } from "@/lib/db";
import { fechaYHoraParaguay } from "@/lib/fecha-hora";
import { slugify } from "@/lib/slugify";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import { escudoEquipo } from "@/lib/sports-data/escudo-equipo";
import { asignarEscudosManuales } from "@/lib/sports-data/escudos-manuales";
import {
  idClubApi,
  normalizarEstadoPartido,
} from "@/lib/sports-data/api-football/normalizadores";
import type { Club } from "@/types/club";
import type { Match } from "@/types/match";
import type { Standing } from "@/types/standing";

type PartidoConAjuste = PartidoExterno & {
  ajusteEditorial: AjustePartidoExterno | null;
};

function numeroFecha(ronda: string | null) {
  const coincidencia = ronda?.match(/(\d+)(?!.*\d)/);
  return coincidencia ? Number(coincidencia[1]) : 0;
}

export function normalizarPartidoPersistido(partido: PartidoConAjuste): Match {
  const ajuste = partido.ajusteEditorial;
  const fechaHora = ajuste?.fechaHora ?? partido.fechaHora;
  const marcador = leerMarcadorPersistido(partido.datosMarcador);
  // Se convierte a hora paraguaya en lugar de recortar la cadena guardada: los
  // ajustes editoriales se guardan en UTC, y recortarlos mostraba tres horas de
  // mas.
  const enParaguay = fechaYHoraParaguay(fechaHora);
  return {
    id: `api-football-partido-${partido.externoId}`,
    competitionId: `api-football-liga-${partido.competicionExternoId}`,
    competitionName: partido.competicionNombre,
    round: numeroFecha(partido.ronda),
    roundName: partido.ronda ?? undefined,
    date: enParaguay.fecha,
    time: marcador.horaConfirmada === false ? "" : enParaguay.hora,
    stadium: ajuste?.estadio ?? partido.estadio ?? "Estadio a confirmar",
    homeTeamId: idClubApi(partido.localExternoId, partido.localNombre),
    awayTeamId: idClubApi(partido.visitanteExternoId, partido.visitanteNombre),
    homeTeamExternalId: partido.localExternoId,
    awayTeamExternalId: partido.visitanteExternoId,
    homeTeamName: nombreEquipo(partido.localExternoId, partido.localNombre),
    awayTeamName: nombreEquipo(partido.visitanteExternoId, partido.visitanteNombre),
    homeTeamLogoUrl: partido.localLogoUrl ?? undefined,
    awayTeamLogoUrl: partido.visitanteLogoUrl ?? undefined,
    homeScore: ajuste?.corregirMarcador ? ajuste.golesLocal : partido.golesLocal,
    awayScore: ajuste?.corregirMarcador ? ajuste.golesVisitante : partido.golesVisitante,
    homePenaltyScore: ajuste?.corregirMarcador ? ajuste.penalesLocal : marcador.penalesLocal,
    awayPenaltyScore: ajuste?.corregirMarcador ? ajuste.penalesVisitante : marcador.penalesVisitante,
    status: normalizarEstadoPartido(ajuste?.estado ?? partido.estado),
    elapsed: ajuste?.estado ? null : partido.minuto,
    events: [],
  };
}

function leerMarcadorPersistido(valor: string) {
  try {
    const datos = JSON.parse(valor) as {
      penalty?: { home?: number | null; away?: number | null };
      nandegol?: { horaConfirmada?: boolean };
    };
    return {
      penalesLocal: datos.penalty?.home,
      penalesVisitante: datos.penalty?.away,
      horaConfirmada: datos.nandegol?.horaConfirmada,
    };
  } catch {
    return {
      penalesLocal: undefined,
      penalesVisitante: undefined,
      horaConfirmada: undefined,
    };
  }
}

export async function obtenerPartidosNormalizados({
  temporada,
  ligaId,
}: {
  temporada: number;
  ligaId: number;
}) {
  const partidos = await db.partidoExterno.findMany({
    where: { temporada, competicionExternoId: ligaId },
    include: { ajusteEditorial: true },
    orderBy: { fechaHora: "asc" },
  });
  return completarEscudosManuales(partidos.map(normalizarPartidoPersistido));
}

export async function completarEscudosManuales(partidos: Match[]): Promise<Match[]> {
  const necesitaEscudo = partidos.some((partido) =>
    ((partido.homeTeamExternalId ?? 0) < 0 && !partido.homeTeamLogoUrl) ||
    ((partido.awayTeamExternalId ?? 0) < 0 && !partido.awayTeamLogoUrl),
  );
  if (!necesitaEscudo) return partidos;

  const equipos = await db.equipoExterno.findMany({
    where: { proveedor: "API_FOOTBALL", pais: "Paraguay", nacional: false },
    select: { nombre: true, logoUrl: true, ajusteEditorial: { select: { logoUrl: true } } },
  });
  return asignarEscudosManuales(partidos, equipos.map((equipo) => ({
    nombre: equipo.nombre,
    logoUrl: escudoEquipo(equipo.ajusteEditorial?.logoUrl, equipo.logoUrl),
  })));
}

export async function obtenerJornadaClausuraPortada(temporada = 2026) {
  const partidos = await obtenerPartidosNormalizados({ temporada, ligaId: 252 });
  const jornadas = new Map<number, Match[]>();
  for (const partido of partidos) {
    if (partido.round < 1) continue;
    jornadas.set(partido.round, [...(jornadas.get(partido.round) ?? []), partido]);
  }

  const ordenadas = [...jornadas.entries()].sort(([a], [b]) => a - b);
  const enJuego = ordenadas.find(([, fechas]) => fechas.some((partido) => partido.status === "live" || partido.status === "halftime"));
  const pendiente = ordenadas.find(([, fechas]) => fechas.some((partido) => ["scheduled", "to_be_defined"].includes(partido.status)));
  const seleccionada = enJuego ?? pendiente ?? ordenadas.at(-1);

  return {
    temporada,
    jornada: seleccionada?.[0] ?? 0,
    partidos: seleccionada?.[1] ?? [],
  };
}

export async function obtenerClubesNormalizados({
  temporada,
  ligaId,
}: {
  temporada: number;
  ligaId: number;
}): Promise<Club[]> {
  const partidos = await db.partidoExterno.findMany({
    where: { temporada, competicionExternoId: ligaId },
    select: { localExternoId: true, visitanteExternoId: true },
  });
  const idsParticipantes = [...new Set(partidos.flatMap((partido) => [partido.localExternoId, partido.visitanteExternoId]))];
  const equipos = await db.equipoExterno.findMany({
    where: { externoId: { in: idsParticipantes } },
    include: {
      ajusteEditorial: { include: { entrenador: true } },
      entrenadores: {
        where: { activo: true },
        include: { entrenador: true },
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { nombre: "asc" },
  });

  return equipos.map((equipo) => {
    const ajuste = equipo.ajusteEditorial;
    const entrenadorApi = equipo.entrenadores[0]?.entrenador.nombre;
    const entrenador = ajuste?.sinEntrenador
      ? "Sin entrenador confirmado"
      : ajuste?.entrenador?.nombre ?? entrenadorApi ?? "A confirmar";
    return {
      id: idClubApi(equipo.externoId, equipo.nombre),
      name: nombreEquipo(equipo.externoId, equipo.nombre),
      slug: slugify(equipo.nombre),
      city: ajuste?.ciudad ?? equipo.ciudad ?? "Paraguay",
      stadium: ajuste?.estadio ?? equipo.estadio ?? "A confirmar",
      coach: entrenador,
      logoUrl: escudoEquipo(ajuste?.logoUrl, equipo.logoUrl),
      colors: ["#0f172a", "#d4af37"],
      active: equipo.activo,
    };
  });
}

export async function obtenerCompeticionesConPartidos(temporada: number) {
  const ids = await db.partidoExterno.findMany({
    where: { temporada },
    distinct: ["competicionExternoId"],
    select: { competicionExternoId: true, competicionNombre: true },
    orderBy: { competicionNombre: "asc" },
  });
  return ids.map((item) => ({ id: item.competicionExternoId, nombre: item.competicionNombre }));
}

export async function obtenerTemporadasConPartidos() {
  const filas = await db.partidoExterno.findMany({
    distinct: ["temporada"],
    select: { temporada: true },
    orderBy: { temporada: "desc" },
  });
  return filas.map((fila) => fila.temporada);
}

export async function obtenerTemporadasDeCompeticion(ligaId: number) {
  const filas = await db.partidoExterno.findMany({
    where: { competicionExternoId: ligaId },
    distinct: ["temporada"],
    select: { temporada: true },
    orderBy: { temporada: "desc" },
  });
  return filas.map((fila) => fila.temporada);
}

export async function obtenerResumenCompeticionInternacional(ligaId: number, temporada: number) {
  const [partidos, equiposParaguayos] = await Promise.all([
    obtenerPartidosNormalizados({ ligaId, temporada }),
    db.equipoExterno.findMany({
      where: { pais: "Paraguay", nacional: false },
      select: { externoId: true, nombre: true, logoUrl: true },
    }),
  ]);
  const porId = new Map(equiposParaguayos.map((equipo) => [idClubApi(equipo.externoId, equipo.nombre), equipo]));
  const filas = new Map<string, Standing>();

  for (const partido of partidos.filter((item) => item.status === "finished")) {
    const local = porId.get(partido.homeTeamId);
    const visita = porId.get(partido.awayTeamId);
    for (const [id, equipo, esLocal] of [
      [partido.homeTeamId, local, true],
      [partido.awayTeamId, visita, false],
    ] as const) {
      if (!equipo || partido.homeScore === null || partido.awayScore === null) continue;
      const gf = esLocal ? partido.homeScore : partido.awayScore;
      const gc = esLocal ? partido.awayScore : partido.homeScore;
      const anterior = filas.get(id) ?? {
        clubId: id,
        clubName: nombreEquipo(equipo.externoId, equipo.nombre),
        clubLogoUrl: equipo.logoUrl ?? undefined,
        position: 0,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
        lastFive: [],
      };
      anterior.played += 1;
      anterior.goalsFor += gf;
      anterior.goalsAgainst += gc;
      anterior.goalDifference = anterior.goalsFor - anterior.goalsAgainst;
      if (gf > gc) {
        anterior.won += 1;
        anterior.points += 3;
        anterior.lastFive.push("W");
      } else if (gf === gc) {
        anterior.drawn += 1;
        anterior.points += 1;
        anterior.lastFive.push("D");
      } else {
        anterior.lost += 1;
        anterior.lastFive.push("L");
      }
      anterior.lastFive = anterior.lastFive.slice(-5);
      filas.set(id, anterior);
    }
  }

  const rendimiento = [...filas.values()]
    .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor)
    .map((fila, indice) => ({ ...fila, position: indice + 1 }));
  return { partidos, rendimiento };
}

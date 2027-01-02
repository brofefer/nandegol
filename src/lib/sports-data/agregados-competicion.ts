import "server-only";

import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { calcularTabla } from "@/lib/standings";
import { idClubApi } from "@/lib/sports-data/api-football/normalizadores";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import type { EventoFixtureApi } from "@/lib/sports-data/api-football/types";
import {
  obtenerClubesNormalizados,
  obtenerPartidosNormalizados,
} from "@/lib/sports-data/base-normalizada";
import type { EstadisticaJugador } from "@/lib/sports-data/types";
import type { Player } from "@/types/player";

type ConsultaAgregados = {
  temporada: number;
  ligaId: number;
};

function leerEventos(datos: string | null): EventoFixtureApi[] {
  if (!datos) return [];
  try {
    const eventos = JSON.parse(datos) as unknown;
    return Array.isArray(eventos) ? eventos as EventoFixtureApi[] : [];
  } catch {
    return [];
  }
}

function idJugadorApi(id: number) {
  return `api-football-jugador-${id}`;
}

function estadisticaVacia(
  jugadorId: number,
  jugadorNombre: string,
  clubId: string,
  clubNombre: string,
): EstadisticaJugador {
  return {
    playerId: idJugadorApi(jugadorId),
    playerName: jugadorNombre,
    clubId,
    clubName: clubNombre,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    cleanSheets: 0,
    goalsAgainst: 0,
    played: 0,
    goalAverage: 0,
  };
}

/**
 * Calcula la clasificación desde los partidos persistidos. Esto permite que
 * Ñandegol publique la tabla apenas un marcador queda finalizado, sin esperar
 * a que el endpoint agregado de API-Football renueve su caché.
 */
export async function obtenerTablaCalculada({
  temporada,
  ligaId,
}: ConsultaAgregados) {
  const [partidos, clubes] = await Promise.all([
    obtenerPartidosNormalizados({ temporada, ligaId }),
    obtenerClubesNormalizados({ temporada, ligaId }),
  ]);
  const tabla = calcularTabla(partidos, clubes);
  const clubesPorId = new Map(clubes.map((club) => [club.id, club]));

  return tabla.map((fila) => ({
    ...fila,
    clubName: clubesPorId.get(fila.clubId)?.name,
    clubLogoUrl: clubesPorId.get(fila.clubId)?.logoUrl,
  }));
}

/**
 * Reconstruye goles, asistencias y tarjetas desde los eventos de cada partido.
 * Los eventos son descargados por la tarea en vivo y permanecen en MySQL, por
 * lo que esta agregación no consume solicitudes adicionales del proveedor.
 */
export async function obtenerRankingsDesdeEventos({
  temporada,
  ligaId,
}: ConsultaAgregados) {
  const partidos = await db.partidoExterno.findMany({
    where: { temporada, competicionExternoId: ligaId, datosEventos: { not: null } },
    select: { externoId: true, datosEventos: true },
  });
  const estadisticas = new Map<string, EstadisticaJugador>();
  const jugadores = new Map<string, Player>();
  const apariciones = new Map<string, Set<number>>();

  for (const partido of partidos) {
    for (const evento of leerEventos(partido.datosEventos)) {
      const jugadorId = evento.player?.id;
      const jugadorNombre = evento.player?.name;
      const clubExternoId = evento.team?.id;
      const nombreOriginal = evento.team?.name;
      const clubNombre = nombreOriginal && nombreEquipo(clubExternoId, nombreOriginal);
      if (!jugadorId || !jugadorNombre || !clubExternoId || !clubNombre) continue;

      const playerId = idJugadorApi(jugadorId);
      const clubId = idClubApi(clubExternoId, clubNombre);
      const fila = estadisticas.get(playerId)
        ?? estadisticaVacia(jugadorId, jugadorNombre, clubId, clubNombre);
      const detalle = evento.detail?.toLowerCase() ?? "";

      if (evento.type === "Goal" && !detalle.includes("own goal") && !detalle.includes("missed penalty")) {
        fila.goals += 1;

        const asistidorId = evento.assist?.id;
        const asistidorNombre = evento.assist?.name;
        if (asistidorId && asistidorNombre) {
          const idAsistidor = idJugadorApi(asistidorId);
          const filaAsistidor = estadisticas.get(idAsistidor)
            ?? estadisticaVacia(asistidorId, asistidorNombre, clubId, clubNombre);
          filaAsistidor.assists += 1;
          estadisticas.set(idAsistidor, filaAsistidor);
          jugadores.set(idAsistidor, crearJugador(idAsistidor, asistidorNombre, clubId));
          registrarAparicion(apariciones, idAsistidor, partido.externoId);
        }
      } else if (evento.type === "Card") {
        if (detalle.includes("red") || detalle.includes("second yellow")) fila.redCards += 1;
        else if (detalle.includes("yellow")) fila.yellowCards += 1;
      }

      estadisticas.set(playerId, fila);
      jugadores.set(playerId, crearJugador(playerId, jugadorNombre, clubId));
      registrarAparicion(apariciones, playerId, partido.externoId);
    }
  }

  const filas = [...estadisticas.values()].map((fila) => {
    const played = apariciones.get(fila.playerId)?.size ?? 0;
    return {
      ...fila,
      played,
      goalAverage: fila.goals / Math.max(1, played),
    };
  });

  return { estadisticas: filas, jugadores: [...jugadores.values()] };
}

function registrarAparicion(
  apariciones: Map<string, Set<number>>,
  playerId: string,
  partidoId: number,
) {
  const partidos = apariciones.get(playerId) ?? new Set<number>();
  partidos.add(partidoId);
  apariciones.set(playerId, partidos);
}

function crearJugador(id: string, name: string, clubId: string): Player {
  return {
    id,
    clubId,
    name,
    slug: slugify(`${name}-${id.replace("api-football-jugador-", "")}`),
    position: "forward",
    nationality: "Sin dato",
    active: true,
  };
}

import "server-only";

import { obtenerSnapshot } from "@/lib/sports-data/api-football/cache";
import {
  LIGAS_API_FOOTBALL,
  obtenerLigaPrincipal,
} from "@/lib/sports-data/api-football/config";
import {
  combinarEstadisticas,
  combinarPorId,
  normalizarRankingJugadores,
  normalizarTabla,
} from "@/lib/sports-data/api-football/normalizadores";
import { crearClaveSnapshot, type RecursoApiFootball } from "@/lib/sports-data/api-football/recursos";
import type { JugadorRankingApi, TablaApi } from "@/lib/sports-data/api-football/types";
import type { ConsultaDeportiva, EstadisticaJugador } from "@/lib/sports-data/types";
import type { Player } from "@/types/player";
import {
  obtenerRankingsDesdeEventos,
  obtenerTablaCalculada,
} from "@/lib/sports-data/agregados-competicion";
import {
  obtenerClubesNormalizados,
  obtenerCompeticionesConPartidos,
  obtenerPartidosNormalizados,
  obtenerTemporadasConPartidos,
} from "@/lib/sports-data/base-normalizada";

const temporadaPredeterminada = () => Number(process.env.APISPORTS_TEMPORADA || 2026);

function resolverConsulta(consulta: ConsultaDeportiva = {}) {
  const temporada = consulta.temporada ?? temporadaPredeterminada();
  const ligaIds = [consulta.ligaId ?? obtenerLigaPrincipal().id];
  return { temporada, ligaIds };
}

async function respuestaSnapshot<T>(
  recurso: RecursoApiFootball,
  parametros: Record<string, string | number>,
  obligatorio = true,
) {
  const snapshot = await obtenerSnapshot<T>(crearClaveSnapshot(recurso, parametros));
  if (!snapshot) {
    if (obligatorio) throw new Error(`No existe un snapshot local para ${recurso}.`);
    return [];
  }
  return snapshot.datos.response ?? [];
}

async function partidosGuardados(consulta: ConsultaDeportiva = {}) {
  const { temporada, ligaIds } = resolverConsulta(consulta);
  const respuestas = await Promise.all(
    ligaIds.map((ligaId) => obtenerPartidosNormalizados({ ligaId, temporada })),
  );
  return combinarPorId(respuestas).sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`),
  );
}

async function clubesGuardados(consulta: ConsultaDeportiva = {}) {
  const { temporada, ligaIds } = resolverConsulta(consulta);
  const respuestas = await Promise.all(
    ligaIds.map((ligaId) => obtenerClubesNormalizados({ ligaId, temporada })),
  );
  return combinarPorId(respuestas);
}

async function rankingsGuardados(consulta: ConsultaDeportiva = {}) {
  const liga = consulta.ligaId
    ? LIGAS_API_FOOTBALL.find((item) => item.id === consulta.ligaId) ?? obtenerLigaPrincipal()
    : obtenerLigaPrincipal();
  const parametros = { league: liga.id, season: consulta.temporada ?? temporadaPredeterminada() };
  const recursos: RecursoApiFootball[] = [
    "goleadores",
    "asistidores",
    "tarjetas-amarillas",
    "tarjetas-rojas",
  ];
  const respuestas = await Promise.all(
    recursos.map((recurso) => respuestaSnapshot<JugadorRankingApi>(recurso, parametros, false)),
  );
  const normalizadas = respuestas.map(normalizarRankingJugadores);
  const desdeEventos = await obtenerRankingsDesdeEventos({
    temporada: parametros.season,
    ligaId: parametros.league,
  });
  const estadisticasOficiales = combinarEstadisticas(normalizadas.map((item) => item.estadisticas));
  const hayRendimientoEnEventos = desdeEventos.estadisticas.some((fila) =>
    fila.goals > 0 || fila.assists > 0 || fila.yellowCards > 0 || fila.redCards > 0,
  );

  return {
    jugadores: combinarPorId([
      desdeEventos.jugadores,
      ...normalizadas.map((item) => item.jugadores),
    ]),
    // Los eventos del Clausura son la fuente más reciente. El ranking agregado
    // del proveedor puede tardar en reiniciarse o conservar cifras del Apertura.
    estadisticas: hayRendimientoEnEventos
      ? desdeEventos.estadisticas
      : estadisticasOficiales,
  };
}

export async function obtenerPartidos(consulta?: ConsultaDeportiva) {
  return partidosGuardados(consulta);
}

export async function obtenerPartidosProximos(consulta?: ConsultaDeportiva) {
  const partidos = await partidosGuardados(consulta);
  return partidos.filter((partido) =>
    ["scheduled", "live", "halftime", "to_be_defined", "interrupted"].includes(partido.status),
  );
}

export async function obtenerResultadosRecientes(consulta?: ConsultaDeportiva) {
  const partidos = await partidosGuardados(consulta);
  return partidos.filter((partido) => partido.status === "finished").reverse();
}

export async function obtenerTabla(consulta: ConsultaDeportiva = {}) {
  const liga = consulta.ligaId
    ? LIGAS_API_FOOTBALL.find((item) => item.id === consulta.ligaId) ?? obtenerLigaPrincipal()
    : obtenerLigaPrincipal();
  const temporada = consulta.temporada ?? temporadaPredeterminada();
  const calculada = await obtenerTablaCalculada({ ligaId: liga.id, temporada });
  if (calculada.some((fila) => fila.played > 0)) return calculada;

  const respuesta = await respuestaSnapshot<TablaApi>("tabla", {
    league: liga.id,
    season: temporada,
  });
  return normalizarTabla(respuesta);
}

export async function obtenerClubes(consulta?: ConsultaDeportiva) {
  return clubesGuardados(consulta);
}

export async function obtenerJugadores(consulta?: ConsultaDeportiva): Promise<Player[]> {
  return (await rankingsGuardados(consulta)).jugadores;
}

export async function obtenerClubPorSlug(slug: string) {
  return (await clubesGuardados()).find((club) => club.slug === slug);
}

export async function obtenerJugadorPorSlug(slug: string) {
  return (await obtenerJugadores()).find((jugador) => jugador.slug === slug);
}

export async function obtenerEstadisticasJugadores(consulta?: ConsultaDeportiva): Promise<EstadisticaJugador[]> {
  // Evita publicar rankings heredados por el proveedor antes del inicio real.
  const partidos = await partidosGuardados(consulta);
  if (!partidos.some((partido) => partido.status === "finished")) return [];
  return (await rankingsGuardados(consulta)).estadisticas;
}

export async function obtenerGoleadores(consulta?: ConsultaDeportiva) {
  return [...(await obtenerEstadisticasJugadores(consulta))]
    .filter((fila) => fila.goals > 0)
    .sort((a, b) => b.goals - a.goals || a.playerName?.localeCompare(b.playerName ?? "", "es") || 0);
}

export async function obtenerAsistidores(consulta?: ConsultaDeportiva) {
  return [...(await obtenerEstadisticasJugadores(consulta))]
    .filter((fila) => fila.assists > 0)
    .sort((a, b) => b.assists - a.assists || a.playerName?.localeCompare(b.playerName ?? "", "es") || 0);
}

export async function obtenerTarjetas(consulta?: ConsultaDeportiva) {
  return [...(await obtenerEstadisticasJugadores(consulta))].sort(
    (a, b) => b.yellowCards + b.redCards - (a.yellowCards + a.redCards),
  );
}

export async function obtenerArqueros(consulta?: ConsultaDeportiva) {
  return (await obtenerEstadisticasJugadores(consulta)).filter((fila) => fila.position === "goalkeeper");
}

export async function obtenerTemporadasDisponibles() {
  const temporadas = await obtenerTemporadasConPartidos();
  return Promise.all(
    temporadas.map(async (anio) => ({
      anio,
      ligas: (await obtenerCompeticionesConPartidos(anio)).map((liga) => liga.id),
    })),
  );
}

export const obtenerCompeticionesDisponibles = obtenerCompeticionesConPartidos;

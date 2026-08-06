import "server-only";

import { calcularTabla } from "@/lib/standings";
import {
  obtenerClubesNormalizados,
  obtenerPartidosNormalizados,
} from "@/lib/sports-data/base-normalizada";
import type { Match } from "@/types/match";
import type { Standing } from "@/types/standing";

export type TablaCalculada = {
  temporada: number;
  ligaId: number;
  standings: Standing[];
  partidosFinalizados: number;
  partidosTotales: number;
  /**
   * Finalizados sin marcador cargado. No entran al calculo, y conviene
   * mostrarlos porque explican por que la tabla puede diferir de la oficial.
   */
  partidosSinMarcador: Match[];
  ultimoPartido: string | null;
  /**
   * Falso cuando hay partidos finalizados cuyos clubes no figuran en la tabla.
   *
   * Pasa en las copas internacionales, donde la base guarda los clubes
   * paraguayos pero no sus rivales extranjeros: la tabla resultante describe
   * media competicion. Presentarla como tabla de posiciones seria enganoso, asi
   * que se marca y la vista lo advierte.
   */
  completa: boolean;
  clubesFaltantes: number;
};

function sinMarcador(partido: Match) {
  return partido.status === "finished" && (partido.homeScore === null || partido.awayScore === null);
}

/**
 * Calcula la tabla a partir de los partidos guardados de una competicion.
 *
 * Sirve para las competiciones en las que API-Football no publica tabla, como
 * Copa Paraguay, y para contrastar la tabla oficial con lo que dicen los
 * resultados almacenados.
 */
export async function calcularTablaDesdePartidos({
  temporada,
  ligaId,
}: {
  temporada: number;
  ligaId: number;
}): Promise<TablaCalculada> {
  const [partidos, clubes] = await Promise.all([
    obtenerPartidosNormalizados({ temporada, ligaId }),
    obtenerClubesNormalizados({ temporada, ligaId }),
  ]);

  const finalizados = partidos.filter((partido) => partido.status === "finished");
  const standings = calcularTabla(partidos, clubes).map((fila) => ({
    ...fila,
    clubName: clubes.find((club) => club.id === fila.clubId)?.name ?? fila.clubId,
    clubLogoUrl: clubes.find((club) => club.id === fila.clubId)?.logoUrl,
  }));

  const conMarcador = finalizados.filter((partido) => !sinMarcador(partido));
  const ultimo = conMarcador.at(-1);

  // Un partido solo esta bien representado si ambos equipos figuran en la tabla.
  // Si falta alguno, sus goles entran de un lado y no del otro, y las columnas
  // dejan de cerrar.
  const enTabla = new Set(standings.map((fila) => fila.clubId));
  const faltantes = new Set<string>();
  for (const partido of conMarcador) {
    if (!enTabla.has(partido.homeTeamId)) faltantes.add(partido.homeTeamId);
    if (!enTabla.has(partido.awayTeamId)) faltantes.add(partido.awayTeamId);
  }

  return {
    temporada,
    ligaId,
    standings,
    partidosFinalizados: conMarcador.length,
    partidosTotales: partidos.length,
    partidosSinMarcador: finalizados.filter(sinMarcador),
    ultimoPartido: ultimo ? `${ultimo.date} ${ultimo.time}` : null,
    completa: faltantes.size === 0,
    clubesFaltantes: faltantes.size,
  };
}

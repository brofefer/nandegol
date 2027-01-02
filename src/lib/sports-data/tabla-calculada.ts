import "server-only";

import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { calcularTabla } from "@/lib/standings";
import {
  obtenerClubesNormalizados,
  obtenerPartidosNormalizados,
} from "@/lib/sports-data/base-normalizada";
import { idClubApi } from "@/lib/sports-data/api-football/normalizadores";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import type { Club } from "@/types/club";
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
  return ["finished", "awarded", "walkover"].includes(partido.status) && (partido.homeScore === null || partido.awayScore === null);
}

/**
 * Deriva los clubes participantes desde las propias filas de partidos.
 *
 * El catalogo EquipoExterno se llena sincronizando la API, y hay competiciones
 * que la API no cubre: Copa Paraguay se carga a mano, asi que sus partidos
 * existen pero sus equipos no estan en el catalogo. Cada fila de partido ya
 * guarda nombre y escudo de ambos lados, que es todo lo que la tabla necesita.
 *
 * Se usa el mismo idClubApi que el normalizador de partidos para que los
 * identificadores coincidan con homeTeamId y awayTeamId.
 */
async function clubesDesdePartidos(temporada: number, ligaId: number): Promise<Club[]> {
  const filas = await db.partidoExterno.findMany({
    where: { temporada, competicionExternoId: ligaId },
    select: {
      localExternoId: true,
      localNombre: true,
      localLogoUrl: true,
      visitanteExternoId: true,
      visitanteNombre: true,
      visitanteLogoUrl: true,
    },
  });

  const porId = new Map<string, Club>();
  for (const fila of filas) {
    for (const lado of [
      { id: fila.localExternoId, nombre: fila.localNombre, logo: fila.localLogoUrl },
      { id: fila.visitanteExternoId, nombre: fila.visitanteNombre, logo: fila.visitanteLogoUrl },
    ]) {
      const clubId = idClubApi(lado.id, lado.nombre);
      if (porId.has(clubId)) continue;
      porId.set(clubId, {
        id: clubId,
        name: nombreEquipo(lado.id, lado.nombre),
        slug: slugify(lado.nombre),
        city: "Paraguay",
        stadium: "A confirmar",
        coach: "A confirmar",
        logoUrl: lado.logo ?? undefined,
        colors: ["#0f172a", "#d4af37"],
        active: true,
      } as Club);
    }
  }

  return [...porId.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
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
  const [partidos, delCatalogo] = await Promise.all([
    obtenerPartidosNormalizados({ temporada, ligaId }),
    obtenerClubesNormalizados({ temporada, ligaId }),
  ]);

  // El catalogo se completa con lo que digan las filas de partidos, para cubrir
  // las competiciones que no vienen de la API. Los del catalogo tienen
  // prioridad: traen estadio, ciudad, entrenador y ajustes editoriales.
  const derivados = await clubesDesdePartidos(temporada, ligaId);
  const idsDelCatalogo = new Set(delCatalogo.map((club) => club.id));
  const clubes = [...delCatalogo, ...derivados.filter((club) => !idsDelCatalogo.has(club.id))];

  const finalizados = partidos.filter((partido) => ["finished", "awarded", "walkover"].includes(partido.status));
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

import "server-only";

import { db } from "@/lib/db";
import { completarEscudosManuales, normalizarPartidoPersistido } from "@/lib/sports-data/base-normalizada";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import type { CoberturaLigaApi, EventoFixtureApi } from "@/lib/sports-data/api-football/types";
import type { Match } from "@/types/match";

export type AlineacionApi = {
  team?: { id?: number; name?: string; logo?: string };
  formation?: string;
  coach?: { id?: number; name?: string; photo?: string };
  startXI?: Array<{ player?: { id?: number; name?: string; number?: number; pos?: string; grid?: string } }>;
  substitutes?: Array<{ player?: { id?: number; name?: string; number?: number; pos?: string } }>;
};

export type EstadisticaEquipoApi = {
  team?: { id?: number; name?: string; logo?: string };
  statistics?: Array<{ type?: string; value?: string | number | null }>;
};

export type DetallePartidoPublico = {
  partido: Match;
  arbitro: string | null;
  ciudad: string | null;
  eventos: EventoFixtureApi[];
  alineaciones: AlineacionApi[];
  estadisticas: EstadisticaEquipoApi[];
  cobertura: {
    eventos: boolean;
    alineaciones: boolean;
    estadisticas: boolean;
  };
  origenAlineaciones: "api-football" | "editorial" | null;
  fuenteAlineaciones: string | null;
  referenciaAlineaciones: string | null;
  actualizadoEn: string;
};

function extraerIdExterno(id: string) {
  const numero = Number(id.replace("api-football-partido-", ""));
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

function leerJson<T>(valor: string | null, respaldo: T): T {
  if (!valor) return respaldo;
  try {
    return JSON.parse(valor) as T;
  } catch {
    return respaldo;
  }
}

export async function obtenerDetallePartido(id: string): Promise<DetallePartidoPublico | null> {
  const externoId = extraerIdExterno(id);
  if (!externoId) return null;

  const registro = await db.partidoExterno.findUnique({
    where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId } },
    include: { ajusteEditorial: true },
  });
  if (!registro) return null;

  const competicion = await db.competicionExterna.findUnique({
    where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: registro.competicionExternoId } },
    include: { temporadas: { where: { anio: registro.temporada }, take: 1 } },
  });
  const cobertura = leerJson<CoberturaLigaApi>(competicion?.temporadas[0]?.cobertura ?? null, {});
  const alineacionesApi = leerJson<AlineacionApi[]>(registro.datosAlineaciones, []);
  const alineacionesEditoriales = leerJson<AlineacionApi[]>(
    registro.ajusteEditorial?.alineacionesManual ?? null,
    [],
  );
  const usarApi = alineacionesApi.length > 0;
  const usarEditorial = !usarApi && alineacionesEditoriales.length > 0;
  const [partido] = await completarEscudosManuales([normalizarPartidoPersistido(registro)]);

  return {
    partido,
    arbitro: registro.arbitro,
    ciudad: registro.ciudad,
    eventos: leerJson<EventoFixtureApi[]>(registro.datosEventos, []).map((evento) => ({
      ...evento,
      team: evento.team ? { ...evento.team, name: nombreEquipo(evento.team.id, evento.team.name) } : evento.team,
    })),
    alineaciones: (usarApi ? alineacionesApi : alineacionesEditoriales).map((fila) => ({
      ...fila,
      team: fila.team?.name ? { ...fila.team, name: nombreEquipo(fila.team.id, fila.team.name) } : fila.team,
    })),
    estadisticas: leerJson<EstadisticaEquipoApi[]>(registro.datosEstadisticas, []).map((fila) => ({
      ...fila,
      team: fila.team?.name ? { ...fila.team, name: nombreEquipo(fila.team.id, fila.team.name) } : fila.team,
    })),
    cobertura: {
      eventos: cobertura.fixtures?.events === true,
      alineaciones: cobertura.fixtures?.lineups === true,
      estadisticas: cobertura.fixtures?.statistics_fixtures === true,
    },
    origenAlineaciones: usarApi ? "api-football" : usarEditorial ? "editorial" : null,
    fuenteAlineaciones: usarEditorial ? registro.ajusteEditorial?.fuenteAlineaciones ?? null : "API-Football",
    referenciaAlineaciones: usarEditorial ? registro.ajusteEditorial?.referenciaAlineaciones ?? null : null,
    actualizadoEn: registro.updatedAt.toISOString(),
  };
}

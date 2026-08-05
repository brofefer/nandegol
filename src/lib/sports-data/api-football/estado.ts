import "server-only";

import { listarEstadoSnapshots, obtenerUltimasEjecuciones } from "@/lib/sports-data/api-football/cache";
import {
  apiFootballConfigurada,
  CONFIGURACION_API_FOOTBALL,
  LIGAS_API_FOOTBALL,
  obtenerModoProveedor,
} from "@/lib/sports-data/api-football/config";
import { db } from "@/lib/db";

export async function obtenerEstadoIntegracion() {
  try {
    const [snapshots, ejecuciones, competiciones, temporadas, equipos, selecciones, jugadores, entrenadores, transferencias, partidos, competicionesInternacionales] = await Promise.all([
      listarEstadoSnapshots(),
      obtenerUltimasEjecuciones(),
      db.competicionExterna.count({ where: { proveedor: "API_FOOTBALL", pais: "Paraguay" } }),
      db.temporadaCompeticionExterna.count({ where: { competicion: { proveedor: "API_FOOTBALL", pais: "Paraguay" } } }),
      db.equipoExterno.count({ where: { proveedor: "API_FOOTBALL", pais: "Paraguay" } }),
      db.equipoExterno.count({ where: { proveedor: "API_FOOTBALL", pais: "Paraguay", nacional: true } }),
      db.jugadorExterno.count({ where: { proveedor: "API_FOOTBALL" } }),
      db.entrenadorExterno.count({ where: { proveedor: "API_FOOTBALL" } }),
      db.transferenciaExterna.count({ where: { proveedor: "API_FOOTBALL" } }),
      db.partidoExterno.count({ where: { proveedor: "API_FOOTBALL" } }),
      db.competicionExterna.count({ where: { proveedor: "API_FOOTBALL", pais: { not: "Paraguay" } } }),
    ]);
    return {
      basePreparada: true,
      apiConfigurada: apiFootballConfigurada(),
      secretoConfigurado: CONFIGURACION_API_FOOTBALL.secretoSincronizacion.length >= 16,
      modoProveedor: obtenerModoProveedor(),
      temporada: CONFIGURACION_API_FOOTBALL.temporada,
      zonaHoraria: CONFIGURACION_API_FOOTBALL.zonaHoraria,
      desfaseHorario: CONFIGURACION_API_FOOTBALL.desfaseHorario,
      ligaPrincipalId: CONFIGURACION_API_FOOTBALL.ligaPrincipalId,
      ligas: LIGAS_API_FOOTBALL,
      snapshots,
      ejecuciones,
      catalogo: { competiciones, temporadas, equipos, selecciones, jugadores, entrenadores, transferencias, partidos, competicionesInternacionales },
      error: null,
    };
  } catch {
    return {
      basePreparada: false,
      apiConfigurada: apiFootballConfigurada(),
      secretoConfigurado: CONFIGURACION_API_FOOTBALL.secretoSincronizacion.length >= 16,
      modoProveedor: obtenerModoProveedor(),
      temporada: CONFIGURACION_API_FOOTBALL.temporada,
      zonaHoraria: CONFIGURACION_API_FOOTBALL.zonaHoraria,
      desfaseHorario: CONFIGURACION_API_FOOTBALL.desfaseHorario,
      ligaPrincipalId: CONFIGURACION_API_FOOTBALL.ligaPrincipalId,
      ligas: LIGAS_API_FOOTBALL,
      snapshots: [],
      ejecuciones: [],
      catalogo: { competiciones: 0, temporadas: 0, equipos: 0, selecciones: 0, jugadores: 0, entrenadores: 0, transferencias: 0, partidos: 0, competicionesInternacionales: 0 },
      error: "Ejecuta npm run db:prepare-api para crear la infraestructura local.",
    };
  }
}

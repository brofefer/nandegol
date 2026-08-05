import "server-only";

import {
  contarSnapshots,
  listarEstadoSnapshots,
  obtenerUltimasEjecuciones,
} from "@/lib/sports-data/api-football/cache";
import {
  apiFootballConfigurada,
  CONFIGURACION_API_FOOTBALL,
  LIGAS_API_FOOTBALL,
  obtenerModoProveedor,
} from "@/lib/sports-data/api-football/config";
import { db } from "@/lib/db";

export async function obtenerEstadoIntegracion() {
  try {
    const [snapshots, snapshotsTotal, ejecuciones, competiciones, temporadas, equipos, selecciones, jugadores, entrenadores, transferencias, partidos, competicionesInternacionales] = await Promise.all([
      listarEstadoSnapshots(),
      contarSnapshots(),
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
      snapshotsTotal,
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
      snapshotsTotal: 0,
      ejecuciones: [],
      catalogo: { competiciones: 0, temporadas: 0, equipos: 0, selecciones: 0, jugadores: 0, entrenadores: 0, transferencias: 0, partidos: 0, competicionesInternacionales: 0 },
      error: "Ejecuta npm run db:prepare-api para crear la infraestructura local.",
    };
  }
}

/**
 * Version reducida para /api/integracion/estado. Omite las claves internas de
 * cache, el detalle de las ejecuciones y los mensajes de error del proveedor:
 * ese material solo se consulta desde el panel, donde hay contexto para
 * interpretarlo y no queda expuesto a un cliente HTTP cualquiera.
 */
export async function obtenerResumenIntegracion() {
  const estado = await obtenerEstadoIntegracion();
  const ultima = estado.ejecuciones[0];

  return {
    basePreparada: estado.basePreparada,
    apiConfigurada: estado.apiConfigurada,
    secretoConfigurado: estado.secretoConfigurado,
    modoProveedor: estado.modoProveedor,
    temporada: estado.temporada,
    catalogo: estado.catalogo,
    snapshots: {
      total: estado.snapshotsTotal,
      vigentes: estado.snapshots.filter((snapshot) => snapshot.vigente).length,
      ultimoObtenidoEn: estado.snapshots[0]?.obtenidoEn ?? null,
    },
    ultimaEjecucion: ultima
      ? {
          modo: ultima.modo,
          estado: ultima.estado,
          iniciadaEn: ultima.iniciadaEn,
          finalizadaEn: ultima.finalizadaEn,
          solicitudesRealizadas: ultima.solicitudesRealizadas,
          recursosActualizados: ultima.recursosActualizados,
        }
      : null,
    error: estado.error,
  };
}

import "server-only";

import { db } from "@/lib/db";
import type { RespuestaApiFootball } from "@/lib/sports-data/api-football/types";

export type SnapshotApi<T> = {
  clave: string;
  recurso: string;
  parametros: Record<string, string | number>;
  datos: RespuestaApiFootball<T>;
  obtenidoEn: Date;
  expiraEn: Date;
  vigente: boolean;
};

export async function obtenerSnapshot<T>(clave: string): Promise<SnapshotApi<T> | null> {
  const fila = await db.cacheApi.findUnique({ where: { clave } });
  if (!fila) return null;

  try {
    return {
      clave: fila.clave,
      recurso: fila.recurso,
      parametros: JSON.parse(fila.parametros) as Record<string, string | number>,
      datos: JSON.parse(fila.datos) as RespuestaApiFootball<T>,
      obtenidoEn: fila.obtenidoEn,
      expiraEn: fila.expiraEn,
      vigente: fila.expiraEn.getTime() > Date.now(),
    };
  } catch {
    return null;
  }
}

export async function guardarSnapshot<T>({
  clave,
  recurso,
  parametros,
  datos,
  duracionSegundos,
  solicitudesRestantes,
}: {
  clave: string;
  recurso: string;
  parametros: Record<string, string | number>;
  datos: RespuestaApiFootball<T>;
  duracionSegundos: number;
  solicitudesRestantes: number | null;
}) {
  const ahora = new Date();
  const expiraEn = new Date(ahora.getTime() + duracionSegundos * 1000);
  const valores = {
    proveedor: "API_FOOTBALL",
    recurso,
    parametros: JSON.stringify(parametros),
    datos: JSON.stringify(datos),
    estado: "VIGENTE",
    resultados: datos.results,
    solicitudesRestantes,
    obtenidoEn: ahora,
    expiraEn,
    error: null,
  };

  return db.cacheApi.upsert({
    where: { clave },
    create: { clave, ...valores },
    update: valores,
  });
}

export async function contarSnapshots() {
  return db.cacheApi.count();
}

/**
 * Devuelve solo los snapshots mas recientes. Sin limite la tabla completa
 * supera el millar de filas, que ni la vista admin ni el endpoint necesitan.
 */
export async function listarEstadoSnapshots(limite = 50) {
  const filas = await db.cacheApi.findMany({
    take: limite,
    orderBy: { obtenidoEn: "desc" },
    select: {
      clave: true,
      recurso: true,
      resultados: true,
      estado: true,
      solicitudesRestantes: true,
      obtenidoEn: true,
      expiraEn: true,
      error: true,
    },
  });

  return filas.map((fila) => ({
    ...fila,
    vigente: fila.expiraEn.getTime() > Date.now(),
  }));
}

export async function listarTemporadasDisponibles() {
  const filas = await db.cacheApi.findMany({
    where: { proveedor: "API_FOOTBALL" },
    select: { parametros: true },
  });
  const temporadas = new Map<number, Set<number>>();

  for (const fila of filas) {
    try {
      const parametros = JSON.parse(fila.parametros) as Record<string, unknown>;
      const anio = Number(parametros.season);
      const liga = Number(parametros.league);
      if (!Number.isInteger(anio)) continue;
      if (!temporadas.has(anio)) temporadas.set(anio, new Set());
      if (Number.isInteger(liga)) temporadas.get(anio)?.add(liga);
    } catch {
      // Un snapshot antiguo mal formado no debe impedir mostrar los demás años.
    }
  }

  return [...temporadas.entries()]
    .map(([anio, ligas]) => ({ anio, ligas: [...ligas].sort((a, b) => a - b) }))
    .sort((a, b) => b.anio - a.anio);
}

export async function obtenerUltimasEjecuciones(limite = 10) {
  return db.ejecucionSincronizacion.findMany({
    take: limite,
    orderBy: { iniciadaEn: "desc" },
  });
}

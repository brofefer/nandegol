import "server-only";

import { db } from "@/lib/db";

/**
 * Consultas por encima de las cuales una operacion se considera costosa y pide
 * confirmacion explicita. La cuota de API-Football es diaria: gastar cientos de
 * consultas por error deja el sitio sin actualizaciones el resto del dia.
 */
export const CONSULTAS_PARA_CONFIRMAR = 100;

export type CostoModo = {
  modo: string;
  ejecuciones: number;
  ejecucionesCorrectas: number;
  promedioConsultas: number | null;
  maximoConsultas: number | null;
  ultimaEjecucion: Date | null;
  /**
   * Sin ejecuciones correctas registradas no hay base para estimar. Se informa
   * como tal en lugar de mostrar un cero, que se leeria como "gratis".
   */
  estimacionConfiable: boolean;
};

/**
 * Estima el costo de cada modo a partir de la bitacora, no de valores fijos.
 *
 * Una estimacion escrita a mano envejece con cada cambio del sincronizador y con
 * el volumen de datos ya guardados. El historial de ejecuciones describe lo que
 * de verdad cuesta en esta instalacion.
 */
export async function estimarCostoModos(): Promise<Record<string, CostoModo>> {
  const filas = await db.ejecucionSincronizacion.groupBy({
    by: ["modo"],
    _count: { _all: true },
    _avg: { solicitudesRealizadas: true },
    _max: { solicitudesRealizadas: true, iniciadaEn: true },
  });

  // Se cuentan aparte las correctas: promediar los errores, que suelen abortar
  // temprano con pocas consultas, subestimaria el costo real.
  const correctas = await db.ejecucionSincronizacion.groupBy({
    by: ["modo"],
    where: { estado: { in: ["COMPLETADA", "PARCIAL"] } },
    _count: { _all: true },
    _avg: { solicitudesRealizadas: true },
    _max: { solicitudesRealizadas: true },
  });

  const porModo = new Map(correctas.map((fila) => [fila.modo, fila]));
  const resultado: Record<string, CostoModo> = {};

  for (const fila of filas) {
    const exitosas = porModo.get(fila.modo);
    const promedio = exitosas?._avg.solicitudesRealizadas ?? null;

    resultado[fila.modo] = {
      modo: fila.modo,
      ejecuciones: fila._count._all,
      ejecucionesCorrectas: exitosas?._count._all ?? 0,
      promedioConsultas: promedio === null ? null : Math.round(promedio),
      maximoConsultas: exitosas?._max.solicitudesRealizadas ?? null,
      ultimaEjecucion: fila._max.iniciadaEn ?? null,
      estimacionConfiable: (exitosas?._count._all ?? 0) > 0,
    };
  }

  return resultado;
}

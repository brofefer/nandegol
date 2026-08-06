import "server-only";

import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { CONFIGURACION_API_FOOTBALL, LIGAS_API_FOOTBALL } from "@/lib/sports-data/api-football/config";
import { estimarCostoModos } from "@/lib/sports-data/api-football/costo-modos";
import {
  debeDetenerLote,
  esperaAntesDeReintentar,
  resumirLote,
  siguienteEstado,
  type ResultadoIntento,
} from "@/lib/sports-data/api-football/cola-estados";
import { ErrorApiFootball } from "@/lib/sports-data/api-football/cliente";
import {
  sincronizarApiFootball,
  type ModoSincronizacion,
} from "@/lib/sports-data/api-football/sincronizador";

/**
 * Encola un modo dividido por competicion.
 *
 * Un trabajo por liga es la unidad de checkpoint: si la tercera falla, las dos
 * primeras no se repiten. Los modos que no dependen de una liga se encolan como
 * un unico trabajo.
 */
export async function encolarLote({
  modo,
  ligaIds,
  temporada = CONFIGURACION_API_FOOTBALL.temporada,
  forzar = false,
}: {
  modo: ModoSincronizacion;
  ligaIds?: number[];
  temporada?: number;
  forzar?: boolean;
}) {
  const lote = randomUUID();
  const ligas = ligaIds?.length ? ligaIds : [undefined];

  await db.trabajoSincronizacion.createMany({
    data: ligas.map((ligaId, indice) => ({
      lote,
      modo,
      ligaId: ligaId ?? null,
      temporada,
      forzar,
      orden: indice,
    })),
  });

  return { lote, trabajos: ligas.length };
}

export async function encolarParaguayCompleto({
  temporada = CONFIGURACION_API_FOOTBALL.temporada,
  forzar = false,
}: { temporada?: number; forzar?: boolean } = {}) {
  return encolarLote({
    modo: "recuperar",
    ligaIds: LIGAS_API_FOOTBALL.map((liga) => liga.id),
    temporada,
    forzar,
  });
}

/**
 * Toma el siguiente trabajo pendiente marcandolo como propio.
 *
 * Se busca un candidato y se actualiza exigiendo que siga PENDIENTE. Si otro
 * proceso lo tomo en el medio, el update afecta cero filas y se reintenta con
 * otro candidato: es el mismo compare-and-swap del bloqueo global, aplicado por
 * fila.
 */
async function tomarSiguienteTrabajo() {
  for (let intento = 0; intento < 5; intento += 1) {
    const candidato = await db.trabajoSincronizacion.findFirst({
      where: { estado: "PENDIENTE" },
      orderBy: [{ creadoEn: "asc" }, { orden: "asc" }],
    });
    if (!candidato) return null;

    // Respeta la espera entre reintentos de un trabajo que ya fallo.
    if (candidato.intentos > 0 && candidato.actualizadoEn) {
      const listoEn = candidato.actualizadoEn.getTime() + esperaAntesDeReintentar(candidato.intentos);
      if (Date.now() < listoEn) return null;
    }

    const { count } = await db.trabajoSincronizacion.updateMany({
      where: { id: candidato.id, estado: "PENDIENTE" },
      data: { estado: "EJECUTANDO", iniciadoEn: new Date() },
    });
    if (count === 1) return candidato;
  }
  return null;
}

async function ejecutarTrabajo(trabajo: {
  id: string;
  modo: string;
  ligaId: number | null;
  temporada: number | null;
  forzar: boolean;
}): Promise<ResultadoIntento> {
  try {
    const resultado = await sincronizarApiFootball({
      modo: trabajo.modo as ModoSincronizacion,
      ligaId: trabajo.ligaId ?? undefined,
      temporada: trabajo.temporada ?? undefined,
      forzar: trabajo.forzar,
    });

    if (resultado.estado === "COMPLETADA") {
      return {
        tipo: "completo",
        recursosActualizados: resultado.recursosActualizados,
        solicitudes: resultado.solicitudesRealizadas,
      };
    }
    if (resultado.estado === "PARCIAL") {
      return {
        tipo: "parcial",
        recursosActualizados: resultado.recursosActualizados,
        solicitudes: resultado.solicitudesRealizadas,
        error: resultado.errores.join(" | ").slice(0, 2000),
      };
    }
    return {
      tipo: "error",
      error: resultado.errores.join(" | ").slice(0, 2000) || "La sincronizacion no actualizo recursos.",
      solicitudes: resultado.solicitudesRealizadas,
    };
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : String(error);
    // El bloqueo global lo puede tener una sincronizacion manual. No es un fallo
    // del trabajo, asi que vuelve a la cola sin gastar un intento.
    if (error instanceof ErrorApiFootball && /en progreso/i.test(mensaje)) {
      return { tipo: "ocupado" };
    }
    return { tipo: "error", error: mensaje.slice(0, 2000), solicitudes: 0 };
  }
}

/**
 * Procesa trabajos de la cola hasta agotar el limite, la cuota o los pendientes.
 *
 * Pensado para correr desde un timer. Es secuencial a proposito: el
 * sincronizador toma un bloqueo global, y dos trabajos en paralelo se
 * estorbarian sin acelerar nada.
 */
export async function procesarCola({ maxTrabajos = 5 }: { maxTrabajos?: number } = {}) {
  const costos = await estimarCostoModos();
  const procesados: Array<{ id: string; modo: string; ligaId: number | null; estado: string }> = [];
  let solicitudesRestantes: number | null = null;
  let detenido: string | null = null;

  for (let hechos = 0; hechos < maxTrabajos; hechos += 1) {
    const siguiente = await db.trabajoSincronizacion.findFirst({
      where: { estado: "PENDIENTE" },
      orderBy: [{ creadoEn: "asc" }, { orden: "asc" }],
      select: { modo: true },
    });
    if (!siguiente) break;

    const freno = debeDetenerLote({
      solicitudesRestantes,
      reserva: CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      costoEstimadoSiguiente: costos[siguiente.modo]?.promedioConsultas ?? null,
    });
    if (freno) {
      detenido = freno.motivo;
      break;
    }

    const trabajo = await tomarSiguienteTrabajo();
    if (!trabajo) break;

    const resultado = await ejecutarTrabajo(trabajo);
    const { estado, consumeIntento } = siguienteEstado(resultado, trabajo.intentos, trabajo.maxIntentos);
    const terminado = estado !== "PENDIENTE";

    await db.trabajoSincronizacion.update({
      where: { id: trabajo.id },
      data: {
        estado,
        intentos: consumeIntento ? trabajo.intentos + 1 : trabajo.intentos,
        finalizadoEn: terminado ? new Date() : null,
        iniciadoEn: terminado ? trabajo.iniciadoEn ?? new Date() : null,
        solicitudesRealizadas:
          resultado.tipo === "ocupado"
            ? trabajo.solicitudesRealizadas
            : trabajo.solicitudesRealizadas + resultado.solicitudes,
        recursosActualizados:
          resultado.tipo === "completo" || resultado.tipo === "parcial"
            ? trabajo.recursosActualizados + resultado.recursosActualizados
            : trabajo.recursosActualizados,
        error: resultado.tipo === "parcial" || resultado.tipo === "error" ? resultado.error : null,
      },
    });

    procesados.push({ id: trabajo.id, modo: trabajo.modo, ligaId: trabajo.ligaId, estado });

    if (resultado.tipo === "ocupado") {
      detenido = "Otra sincronizacion tiene el bloqueo. Los trabajos quedan pendientes.";
      break;
    }

    // La cuota se lee de la ultima ejecucion registrada, que es lo que informa la
    // API en sus cabeceras.
    const ultima = await db.ejecucionSincronizacion.findFirst({
      orderBy: { iniciadaEn: "desc" },
      select: { solicitudesRestantes: true },
    });
    solicitudesRestantes = ultima?.solicitudesRestantes ?? solicitudesRestantes;
  }

  return { procesados, solicitudesRestantes, detenido };
}

export async function obtenerEstadoCola() {
  const [trabajos, lotes] = await Promise.all([
    db.trabajoSincronizacion.findMany({
      orderBy: [{ creadoEn: "desc" }, { orden: "asc" }],
      take: 50,
    }),
    db.trabajoSincronizacion.groupBy({
      by: ["lote"],
      _count: { _all: true },
      _max: { creadoEn: true },
      orderBy: { _max: { creadoEn: "desc" } },
      take: 5,
    }),
  ]);

  const resumenPorLote = await Promise.all(
    lotes.map(async (grupo) => {
      const filas = await db.trabajoSincronizacion.findMany({
        where: { lote: grupo.lote },
        select: { estado: true, modo: true },
      });
      return {
        lote: grupo.lote,
        modo: filas[0]?.modo ?? "?",
        creadoEn: grupo._max.creadoEn,
        ...resumirLote(filas),
      };
    }),
  );

  return { trabajos, lotes: resumenPorLote };
}

export async function cancelarPendientes(lote?: string) {
  const { count } = await db.trabajoSincronizacion.updateMany({
    where: { estado: "PENDIENTE", ...(lote ? { lote } : {}) },
    data: { estado: "CANCELADO", finalizadoEn: new Date() },
  });
  return count;
}

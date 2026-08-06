// Maquina de estados de la cola, sin acceso a base ni a la API.
//
// Se separa para poder probar las decisiones —cuando reintentar, cuando rendirse,
// cuando detener el lote— sin montar una base de prueba ni gastar cuota.

export const ESTADOS_TRABAJO = [
  "PENDIENTE",
  "EJECUTANDO",
  "COMPLETO",
  "PARCIAL",
  "FALLIDO",
  "CANCELADO",
] as const;

export type EstadoTrabajo = (typeof ESTADOS_TRABAJO)[number];

/** Un trabajo terminado no vuelve a tomarse, con exito o sin el. */
export function esTerminal(estado: EstadoTrabajo) {
  return estado === "COMPLETO" || estado === "PARCIAL" || estado === "FALLIDO" || estado === "CANCELADO";
}

export type ResultadoIntento =
  | { tipo: "completo"; recursosActualizados: number; solicitudes: number }
  | { tipo: "parcial"; recursosActualizados: number; solicitudes: number; error: string }
  /**
   * El sincronizador rechaza la ejecucion porque otro proceso tiene el bloqueo.
   * No es culpa del trabajo, asi que no consume un intento.
   */
  | { tipo: "ocupado" }
  | { tipo: "error"; error: string; solicitudes: number };

/**
 * Decide en que estado queda un trabajo despues de un intento.
 *
 * Un fallo solo pasa a FALLIDO cuando se agotaron los reintentos; hasta
 * entonces vuelve a PENDIENTE, porque la causa habitual es transitoria: la API
 * no responde, la red se corta, la cuota se agoto por hoy.
 */
export function siguienteEstado(
  resultado: ResultadoIntento,
  intentosPrevios: number,
  maxIntentos: number,
): { estado: EstadoTrabajo; consumeIntento: boolean } {
  if (resultado.tipo === "completo") return { estado: "COMPLETO", consumeIntento: true };
  if (resultado.tipo === "parcial") return { estado: "PARCIAL", consumeIntento: true };
  if (resultado.tipo === "ocupado") return { estado: "PENDIENTE", consumeIntento: false };

  const agotado = intentosPrevios + 1 >= maxIntentos;
  return { estado: agotado ? "FALLIDO" : "PENDIENTE", consumeIntento: true };
}

/**
 * Espera antes del proximo intento, creciente y con tope.
 *
 * Reintentar de inmediato contra una API que esta fallando solo gasta cuota; y
 * si el motivo fue la cuota agotada, insistir no la devuelve.
 */
export function esperaAntesDeReintentar(intentos: number) {
  const base = 30_000;
  return Math.min(base * 2 ** Math.max(0, intentos - 1), 15 * 60_000);
}

/**
 * Determina si conviene seguir procesando el lote.
 *
 * La reserva protege la cuota diaria: si queda poco, se detiene y los trabajos
 * pendientes esperan la siguiente pasada, en lugar de agotarla y dejar el sitio
 * sin actualizaciones en vivo.
 */
export function debeDetenerLote({
  solicitudesRestantes,
  reserva,
  costoEstimadoSiguiente,
}: {
  solicitudesRestantes: number | null;
  reserva: number;
  costoEstimadoSiguiente: number | null;
}) {
  if (solicitudesRestantes === null) return false;
  if (solicitudesRestantes <= reserva) {
    return { motivo: `Cuota restante (${solicitudesRestantes}) por debajo de la reserva (${reserva}).` };
  }
  if (costoEstimadoSiguiente !== null && solicitudesRestantes - costoEstimadoSiguiente < reserva) {
    return {
      motivo:
        `El proximo trabajo cuesta unas ${costoEstimadoSiguiente} consultas y dejaria la cuota ` +
        `(${solicitudesRestantes}) por debajo de la reserva (${reserva}).`,
    };
  }
  return false;
}

export function resumirLote(trabajos: { estado: string }[]) {
  const conteo = (estado: string) => trabajos.filter((trabajo) => trabajo.estado === estado).length;
  const terminados = trabajos.filter((trabajo) => esTerminal(trabajo.estado as EstadoTrabajo)).length;

  return {
    total: trabajos.length,
    pendientes: conteo("PENDIENTE"),
    ejecutando: conteo("EJECUTANDO"),
    completos: conteo("COMPLETO"),
    parciales: conteo("PARCIAL"),
    fallidos: conteo("FALLIDO"),
    cancelados: conteo("CANCELADO"),
    terminados,
    porcentaje: trabajos.length === 0 ? 0 : Math.round((terminados / trabajos.length) * 100),
  };
}

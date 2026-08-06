// Decide que corresponde hacer con cada partido segun su estado y cuanto falta
// para que empiece. Sin base ni API, para poder probar las reglas.
//
// El ritmo real del dia es:
//   1. Hay partidos programados  -> conviene refrescar el fixture (reprogramaciones, sede).
//   2. Faltan 45 a 15 minutos    -> se confirman las alineaciones.
//   3. Desde el inicio           -> minuto a minuto.
// Fuera de eso no hay nada que consultar y no se gasta cuota.

/** Estados en los que API-Football considera el partido en curso. */
export const ESTADOS_EN_JUEGO = new Set(["1H", "HT", "2H", "ET", "BT", "P", "INT", "LIVE"]);
/** Estados de un partido que todavia no empezo. */
export const ESTADOS_PREVIOS = new Set(["NS", "TBD"]);

// Las alineaciones se publican entre 45 y 15 minutos antes del inicio.
export const MINUTOS_APERTURA_ALINEACIONES = 45;
export const MINUTOS_CIERRE_ALINEACIONES = 15;
// Desde el cierre de alineaciones se sigue el partido. El margen posterior cubre
// entretiempo largo, alargue y penales.
export const MINUTOS_SEGUIMIENTO_POSTERIOR = 210;
// Ventana en la que vale la pena refrescar el fixture del dia.
export const HORAS_PREPARACION_DIARIA = 12;

export type FasePartido =
  /** En curso, o el inicio ya paso: corresponde minuto a minuto. */
  | "en-juego"
  /** Entre 45 y 15 minutos antes: corresponde pedir alineaciones. */
  | "alineaciones"
  /** Programado para hoy pero todavia lejos: solo refrescar el fixture. */
  | "programado"
  /** Nada que hacer. */
  | "fuera";

export function faseDePartido({
  estado,
  inicio,
  ahora,
}: {
  estado: string;
  inicio: Date | string | null;
  ahora: number;
}): FasePartido {
  if (ESTADOS_EN_JUEGO.has(estado)) return "en-juego";
  if (!ESTADOS_PREVIOS.has(estado)) return "fuera";

  const inicioMs = inicio ? new Date(inicio).getTime() : NaN;
  if (!Number.isFinite(inicioMs)) return "fuera";

  const minutosParaInicio = (inicioMs - ahora) / 60_000;

  // Ya empezo segun el reloj aunque la API siga informando NS: puede tardar en
  // actualizar el estado, y perder esos minutos deja el marcador atrasado.
  if (minutosParaInicio <= MINUTOS_CIERRE_ALINEACIONES) {
    return minutosParaInicio >= -MINUTOS_SEGUIMIENTO_POSTERIOR ? "en-juego" : "fuera";
  }
  if (minutosParaInicio <= MINUTOS_APERTURA_ALINEACIONES) return "alineaciones";
  if (minutosParaInicio <= HORAS_PREPARACION_DIARIA * 60) return "programado";
  return "fuera";
}

export type ResumenVentanas = {
  enJuego: number;
  alineaciones: number;
  programados: number;
  /** Fase que manda: la mas urgente entre las presentes. */
  fase: "en-juego" | "alineaciones" | "programado" | "inactiva";
  /** Si corresponde consumir cuota en esta pasada. */
  activa: boolean;
};

export function resumirVentanas(fases: FasePartido[]): ResumenVentanas {
  const enJuego = fases.filter((fase) => fase === "en-juego").length;
  const alineaciones = fases.filter((fase) => fase === "alineaciones").length;
  const programados = fases.filter((fase) => fase === "programado").length;

  const fase = enJuego > 0 ? "en-juego" : alineaciones > 0 ? "alineaciones" : programados > 0 ? "programado" : "inactiva";
  return {
    enJuego,
    alineaciones,
    programados,
    fase,
    // Un partido meramente programado no justifica consultar la API en cada
    // pasada del minuto a minuto; si en el ciclo diario.
    activa: fase === "en-juego" || fase === "alineaciones",
  };
}

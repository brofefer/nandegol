import type { Club } from "@/types/club";
import type { Match } from "@/types/match";
import type { Player } from "@/types/player";
import type { Standing } from "@/types/standing";
import type { calculatePlayerStats } from "@/lib/stats";

export type EstadisticaJugador = ReturnType<typeof calculatePlayerStats>[number];

export type ResumenDatosDeportivos = {
  partidos: Match[];
  tabla: Standing[];
  clubes: Club[];
  jugadores: Player[];
  goleadores: EstadisticaJugador[];
  asistidores: EstadisticaJugador[];
  tarjetas: EstadisticaJugador[];
  arqueros: EstadisticaJugador[];
};


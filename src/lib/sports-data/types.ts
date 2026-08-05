import type { Club } from "@/types/club";
import type { Match } from "@/types/match";
import type { Player } from "@/types/player";
import type { Standing } from "@/types/standing";

export type ConsultaDeportiva = {
  temporada?: number;
  ligaId?: number;
};

export type TemporadaDisponible = {
  anio: number;
  ligas: number[];
};
export type EstadisticaJugador = {
  playerId: string;
  clubId: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  cleanSheets: number;
  goalsAgainst: number;
  played: number;
  goalAverage: number;
  playerName?: string;
  clubName?: string;
  position?: Player["position"];
  photoUrl?: string;
};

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

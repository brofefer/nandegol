export type MatchStatus =
  | "scheduled"
  | "live"
  | "halftime"
  | "finished"
  | "postponed"
  | "suspended"
  | "interrupted"
  | "cancelled"
  | "abandoned"
  | "awarded"
  | "walkover"
  | "to_be_defined";

export type MatchEvent = {
  id: string;
  matchId: string;
  minute: number;
  type:
    | "goal"
    | "assist"
    | "yellow_card"
    | "red_card"
    | "substitution"
    | "own_goal"
    | "penalty_goal"
    | "penalty_missed";
  teamId: string;
  playerId: string;
  relatedPlayerId?: string;
};

export type Match = {
  id: string;
  competitionId: string;
  round: number;
  roundName?: string;
  date: string;
  time: string;
  stadium: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamExternalId?: number;
  awayTeamExternalId?: number;
  homeScore: number | null;
  awayScore: number | null;
  homePenaltyScore?: number | null;
  awayPenaltyScore?: number | null;
  status: MatchStatus;
  events: MatchEvent[];
  // Estos campos permiten representar equipos externos antes de que exista
  // una relacion editorial completa en nuestra base de datos.
  competitionName?: string;
  homeTeamName?: string;
  awayTeamName?: string;
  homeTeamLogoUrl?: string;
  awayTeamLogoUrl?: string;
  elapsed?: number | null;
};

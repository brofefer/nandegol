import type { Match } from "@/types/match";

export const matches: Match[] = [
  { id: "m1", competitionId: "primera", round: 1, date: "2026-07-03", time: "19:30", stadium: "Defensores del Chaco", homeTeamId: "olimpia", awayTeamId: "cerro", homeScore: 2, awayScore: 1, status: "finished", events: [
    { id: "e1", matchId: "m1", minute: 18, type: "goal", teamId: "olimpia", playerId: "p1", relatedPlayerId: "p7" },
    { id: "e2", matchId: "m1", minute: 55, type: "goal", teamId: "cerro", playerId: "p2", relatedPlayerId: "p8" },
    { id: "e3", matchId: "m1", minute: 82, type: "penalty_goal", teamId: "olimpia", playerId: "p1" },
    { id: "e4", matchId: "m1", minute: 72, type: "yellow_card", teamId: "cerro", playerId: "p2" },
  ] },
  { id: "m2", competitionId: "primera", round: 1, date: "2026-07-04", time: "17:00", stadium: "La Huerta", homeTeamId: "libertad", awayTeamId: "guarani", homeScore: 1, awayScore: 1, status: "finished", events: [
    { id: "e5", matchId: "m2", minute: 21, type: "goal", teamId: "libertad", playerId: "p3" },
    { id: "e6", matchId: "m2", minute: 88, type: "goal", teamId: "guarani", playerId: "p4" },
  ] },
  { id: "m3", competitionId: "primera", round: 2, date: "2026-07-06", time: "20:00", stadium: "Feliciano Cáceres", homeTeamId: "luqueno", awayTeamId: "nacional", homeScore: 0, awayScore: 0, status: "live", events: [] },
  { id: "m4", competitionId: "primera", round: 2, date: "2026-07-07", time: "18:30", stadium: "Martín Torres", homeTeamId: "trinidense", awayTeamId: "ameliano", homeScore: null, awayScore: null, status: "scheduled", events: [] },
  { id: "m5", competitionId: "primera", round: 2, date: "2026-07-08", time: "19:00", stadium: "Ka'arendy", homeTeamId: "general-caballero", awayTeamId: "2-de-mayo", homeScore: null, awayScore: null, status: "scheduled", events: [] },
  { id: "m6", competitionId: "primera", round: 3, date: "2026-07-12", time: "17:00", stadium: "Luis Alfonso Giagni", homeTeamId: "tembetary", awayTeamId: "recoleta", homeScore: null, awayScore: null, status: "scheduled", events: [] },
];


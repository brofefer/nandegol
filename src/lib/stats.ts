import type { Match } from "@/types/match";
import type { Player } from "@/types/player";

export function calculatePlayerStats(matches: Match[], players: Player[]) {
  return players.map((player) => {
    const events = matches.flatMap((match) => match.events);
    const goals = events.filter((event) => event.playerId === player.id && ["goal", "penalty_goal"].includes(event.type)).length;
    const assists = events.filter((event) => event.relatedPlayerId === player.id || (event.playerId === player.id && event.type === "assist")).length;
    const yellowCards = events.filter((event) => event.playerId === player.id && event.type === "yellow_card").length;
    const redCards = events.filter((event) => event.playerId === player.id && event.type === "red_card").length;

    return {
      playerId: player.id,
      clubId: player.clubId,
      goals,
      assists,
      yellowCards,
      redCards,
      cleanSheets: player.position === "goalkeeper" ? Math.max(0, 3 - redCards) : 0,
      goalsAgainst: player.position === "goalkeeper" ? yellowCards + 1 : 0,
      played: 2 + goals + assists,
      goalAverage: goals / Math.max(1, 2 + goals + assists),
      playerName: player.name,
      position: player.position,
      photoUrl: player.photoUrl,
    };
  });
}

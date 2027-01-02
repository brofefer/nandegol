import type { Club } from "@/types/club";
import type { Match } from "@/types/match";
import type { Standing } from "@/types/standing";

const resultFor = (goalsFor: number, goalsAgainst: number): "W" | "D" | "L" => {
  if (goalsFor > goalsAgainst) return "W";
  if (goalsFor === goalsAgainst) return "D";
  return "L";
};

function addResult(row: Standing, goalsFor: number, goalsAgainst: number): Standing {
  // Cada partido finalizado suma una fila de rendimiento para el club:
  // victoria = 3 puntos, empate = 1 punto y derrota = 0 puntos.
  const won = goalsFor > goalsAgainst ? 1 : 0;
  const drawn = goalsFor === goalsAgainst ? 1 : 0;
  const lost = goalsFor < goalsAgainst ? 1 : 0;

  return {
    ...row,
    played: row.played + 1,
    won: row.won + won,
    drawn: row.drawn + drawn,
    lost: row.lost + lost,
    goalsFor: row.goalsFor + goalsFor,
    goalsAgainst: row.goalsAgainst + goalsAgainst,
    goalDifference: row.goalDifference + goalsFor - goalsAgainst,
    points: row.points + won * 3 + drawn,
    lastFive: [resultFor(goalsFor, goalsAgainst), ...row.lastFive].slice(0, 5),
  };
}

export function createEmptyStandings(clubs: Club[]): Standing[] {
  return clubs.map((club, index) => ({
    clubId: club.id,
    position: index + 1,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
    lastFive: [],
  }));
}

export function updateStandingsAfterMatch(match: Match, standings: Standing[], clubs: Club[] = []): Standing[] {
  // Incluye adjudicaciones y walkovers únicamente cuando tienen marcador.
  // Un partido programado o suspendido nunca altera posiciones.
  if (!(["finished", "awarded", "walkover"] as Match["status"][]).includes(match.status) || match.homeScore === null || match.awayScore === null) {
    return sortStandings(standings, clubs);
  }

  const updated = standings.map((row) => {
    if (row.clubId === match.homeTeamId) return addResult(row, match.homeScore!, match.awayScore!);
    if (row.clubId === match.awayTeamId) return addResult(row, match.awayScore!, match.homeScore!);
    return row;
  });

  return sortStandings(updated, clubs);
}

export function sortStandings(standings: Standing[], clubs: Club[] = []) {
  const clubName = (id: string) => clubs.find((club) => club.id === id)?.name ?? id;

  // Criterios de orden:
  // 1. más puntos, 2. mejor diferencia de gol, 3. más goles a favor,
  // 4. nombre del club para mantener un orden estable.
  return [...standings]
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      return clubName(a.clubId).localeCompare(clubName(b.clubId), "es");
    })
    .map((row, index) => ({ ...row, position: index + 1 }));
}

export function calculateStandings(matches: Match[], clubs: Club[]) {
  return matches
    .filter((match) => (["finished", "awarded", "walkover"] as Match["status"][]).includes(match.status))
    // El orden cronologico es obligatorio: lastFive se arma agregando cada
    // resultado al frente, asi que con la entrada desordenada la racha sale
    // invertida y el primer resultado mostrado no es el ultimo partido jugado.
    // Los partidos llegan de la base sin garantia de orden.
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .reduce((table, match) => updateStandingsAfterMatch(match, table, clubs), createEmptyStandings(clubs));
}

// Alias en español para usar en código nuevo de Ñandegol.
export const crearTablaVacia = createEmptyStandings;
export const actualizarTablaTrasPartido = updateStandingsAfterMatch;
export const ordenarTabla = sortStandings;
export const calcularTabla = calculateStandings;

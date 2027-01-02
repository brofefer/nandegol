import { clubs as clubesSimulados } from "@/data/clubs";
import { slugify } from "@/lib/slugify";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import type { EstadisticaJugador } from "@/lib/sports-data/types";
import type {
  EquipoApi,
  EventoFixtureApi,
  FilaTablaApi,
  FixtureApi,
  JugadorRankingApi,
  TablaApi,
} from "@/lib/sports-data/api-football/types";
import type { Club } from "@/types/club";
import type { Match, MatchEvent, MatchStatus } from "@/types/match";
import type { Player } from "@/types/player";
import type { Standing } from "@/types/standing";

const aliasClubes: Record<string, string> = {
  olimpia: "olimpia",
  "club-olimpia": "olimpia",
  "cerro-porteno": "cerro",
  libertad: "libertad",
  guarani: "guarani",
  "club-guarani": "guarani",
  nacional: "nacional",
  "nacional-asuncion": "nacional",
  "sportivo-luqueno": "luqueno",
  "sportivo-trinidense": "trinidense",
  "general-caballero-jlm": "general-caballero",
  "2-de-mayo": "2-de-mayo",
  tembetary: "tembetary",
  recoleta: "recoleta",
  "deportivo-recoleta": "recoleta",
  "sportivo-ameliano": "ameliano",
  "sp-ameliano": "ameliano",
};

export function idClubApi(id: number, nombre: string) {
  return aliasClubes[slugify(nombre)] ?? `api-football-equipo-${id}`;
}

function clubEditorial(nombre: string) {
  const id = aliasClubes[slugify(nombre)];
  return id ? clubesSimulados.find((club) => club.id === id) : undefined;
}

function idJugadorApi(id: number) {
  return `api-football-jugador-${id}`;
}

function numeroFecha(ronda: string | null | undefined) {
  const coincidencia = ronda?.match(/(\d+)(?!.*\d)/);
  return coincidencia ? Number(coincidencia[1]) : 0;
}

export function normalizarEstadoPartido(estado: string): MatchStatus {
  if (["1H", "2H", "ET", "BT", "P", "LIVE"].includes(estado)) return "live";
  if (estado === "HT") return "halftime";
  if (["FT", "AET", "PEN"].includes(estado)) return "finished";
  if (estado === "PST") return "postponed";
  if (estado === "SUSP") return "suspended";
  if (estado === "INT") return "interrupted";
  if (estado === "CANC") return "cancelled";
  if (estado === "ABD") return "abandoned";
  if (estado === "AWD") return "awarded";
  if (estado === "WO") return "walkover";
  if (estado === "TBD") return "to_be_defined";
  return "scheduled";
}

function tipoEvento(evento: EventoFixtureApi): MatchEvent["type"] | null {
  const detalle = evento.detail.toLowerCase();
  if (evento.type === "Goal") {
    if (detalle.includes("own goal")) return "own_goal";
    if (detalle.includes("missed penalty")) return "penalty_missed";
    if (detalle.includes("penalty")) return "penalty_goal";
    return "goal";
  }
  if (evento.type === "Card") {
    return detalle.includes("red") ? "red_card" : "yellow_card";
  }
  if (evento.type === "subst") return "substitution";
  return null;
}

function normalizarEventos(fixture: FixtureApi): MatchEvent[] {
  return (fixture.events ?? []).flatMap((evento, indice) => {
    const tipo = tipoEvento(evento);
    if (!tipo || !evento.player.id) return [];

    return [
      {
        id: `api-football-evento-${fixture.fixture.id}-${indice}`,
        matchId: `api-football-partido-${fixture.fixture.id}`,
        minute: evento.time.elapsed ?? 0,
        type: tipo,
        teamId: idClubApi(evento.team.id, evento.team.name),
        playerId: idJugadorApi(evento.player.id),
        relatedPlayerId: evento.assist.id ? idJugadorApi(evento.assist.id) : undefined,
      },
    ];
  });
}

export function normalizarPartidos(fixtures: FixtureApi[]): Match[] {
  return fixtures.map((item) => ({
    id: `api-football-partido-${item.fixture.id}`,
    competitionId: `api-football-liga-${item.league.id}`,
    competitionName: item.league.name,
    round: numeroFecha(item.league.round),
    date: item.fixture.date.slice(0, 10),
    time: item.fixture.date.slice(11, 16),
    stadium: item.fixture.venue?.name ?? "Estadio a confirmar",
    homeTeamId: idClubApi(item.teams.home.id, item.teams.home.name),
    awayTeamId: idClubApi(item.teams.away.id, item.teams.away.name),
    homeTeamName: nombreEquipo(item.teams.home.id, item.teams.home.name),
    awayTeamName: nombreEquipo(item.teams.away.id, item.teams.away.name),
    homeTeamLogoUrl: item.teams.home.logo,
    awayTeamLogoUrl: item.teams.away.logo,
    homeScore: item.goals.home ?? null,
    awayScore: item.goals.away ?? null,
    status: normalizarEstadoPartido(item.fixture.status.short),
    elapsed: item.fixture.status.elapsed ?? null,
    events: normalizarEventos(item),
  }));
}

function normalizarUltimosCinco(formulario: string | null | undefined): Standing["lastFive"] {
  if (!formulario) return [];
  return formulario
    .slice(-5)
    .split("")
    .filter((resultado): resultado is "W" | "D" | "L" => ["W", "D", "L"].includes(resultado));
}

function normalizarFilaTabla(fila: FilaTablaApi): Standing {
  return {
    clubId: idClubApi(fila.team.id, fila.team.name),
    clubName: nombreEquipo(fila.team.id, fila.team.name),
    clubLogoUrl: fila.team.logo,
    position: fila.rank,
    played: fila.all.played,
    won: fila.all.win,
    drawn: fila.all.draw,
    lost: fila.all.lose,
    goalsFor: fila.all.goals.for,
    goalsAgainst: fila.all.goals.against,
    goalDifference: fila.goalsDiff,
    points: fila.points,
    lastFive: normalizarUltimosCinco(fila.form),
    description: fila.description,
  };
}

export function normalizarTabla(respuestas: TablaApi[]): Standing[] {
  // La Copa de Primera usa una tabla unica. Si el proveedor entrega grupos,
  // conservamos el primero y dejamos el snapshot original disponible para una
  // futura vista de torneos con fases múltiples.
  const primerGrupo = respuestas[0]?.league.standings.find((grupo) => grupo.length > 0) ?? [];
  return primerGrupo.map(normalizarFilaTabla);
}

export function normalizarClubes(equipos: EquipoApi[]): Club[] {
  return equipos.map((item) => {
    const editorial = clubEditorial(item.team.name);
    const id = idClubApi(item.team.id, item.team.name);
    return {
      id,
      name: nombreEquipo(item.team.id, item.team.name),
      slug: editorial?.slug ?? slugify(item.team.name),
      city: item.venue?.city ?? editorial?.city ?? "Paraguay",
      stadium: item.venue?.name ?? editorial?.stadium ?? "A confirmar",
      coach: editorial?.coach ?? "A confirmar",
      logoUrl: item.team.logo ?? editorial?.logoUrl,
      colors: editorial?.colors ?? ["#0f172a", "#d4af37"],
      active: true,
    };
  });
}

function posicionJugador(valor: string | null | undefined): Player["position"] {
  const posicion = valor?.toLowerCase();
  if (posicion === "goalkeeper") return "goalkeeper";
  if (posicion === "defender") return "defender";
  if (posicion === "midfielder") return "midfielder";
  return "forward";
}

export function normalizarRankingJugadores(respuestas: JugadorRankingApi[]) {
  const jugadores: Player[] = [];
  const estadisticas: EstadisticaJugador[] = [];

  for (const item of respuestas) {
    const registro = item.statistics[0];
    if (!registro) continue;
    const posicion = posicionJugador(registro.games?.position);
    const playerId = idJugadorApi(item.player.id);
    const clubId = idClubApi(registro.team.id, registro.team.name);
    const goles = registro.goals?.total ?? 0;
    const jugados = registro.games?.appearences ?? 0;

    jugadores.push({
      id: playerId,
      clubId,
      name: item.player.name,
      slug: slugify(`${item.player.name}-${item.player.id}`),
      position: posicion,
      nationality: item.player.nationality ?? "Sin dato",
      photoUrl: item.player.photo,
      active: true,
    });
    estadisticas.push({
      playerId,
      clubId,
      playerName: item.player.name,
      clubName: nombreEquipo(registro.team.id, registro.team.name),
      position: posicion,
      photoUrl: item.player.photo,
      goals: goles,
      assists: registro.goals?.assists ?? 0,
      yellowCards: registro.cards?.yellow ?? 0,
      redCards: (registro.cards?.red ?? 0) + (registro.cards?.yellowred ?? 0),
      cleanSheets: 0,
      goalsAgainst: registro.goals?.conceded ?? 0,
      played: jugados,
      goalAverage: goles / Math.max(1, jugados),
    });
  }

  return { jugadores, estadisticas };
}

export function combinarPorId<T extends { id: string }>(listas: T[][]) {
  const mapa = new Map<string, T>();
  for (const elemento of listas.flat()) mapa.set(elemento.id, elemento);
  return [...mapa.values()];
}

export function combinarEstadisticas(listas: EstadisticaJugador[][]) {
  const mapa = new Map<string, EstadisticaJugador>();
  for (const fila of listas.flat()) mapa.set(fila.playerId, fila);
  return [...mapa.values()];
}

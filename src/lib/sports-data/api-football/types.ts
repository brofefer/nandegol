export type ErroresApiFootball = unknown[] | Record<string, unknown>;

export type RespuestaApiFootball<T> = {
  get: string;
  parameters: Record<string, string> | unknown[];
  errors: ErroresApiFootball;
  results: number;
  paging: { current: number; total: number };
  response: T[];
};

export type MetadatosConsultaApi = {
  intentos: number;
  limiteDiario: number | null;
  solicitudesRestantes: number | null;
  limitePorMinuto: number | null;
  restantesPorMinuto: number | null;
};

export type ResultadoConsultaApi<T> = {
  datos: RespuestaApiFootball<T>;
  metadatos: MetadatosConsultaApi;
};

export type EstadoCuentaApi = {
  subscription?: { plan?: string; active?: boolean; end?: string };
  requests?: { current?: number; limit_day?: number };
};

export type CoberturaLigaApi = {
  fixtures?: {
    events?: boolean;
    lineups?: boolean;
    statistics_fixtures?: boolean;
    statistics_players?: boolean;
  };
  standings?: boolean;
  players?: boolean;
  top_scorers?: boolean;
  top_assists?: boolean;
  top_cards?: boolean;
  injuries?: boolean;
};

export type LigaApi = {
  league: { id: number; name: string; type: string; logo?: string };
  country: { name: string; code?: string; flag?: string };
  seasons: Array<{
    year: number;
    start?: string;
    end?: string;
    current?: boolean;
    coverage?: CoberturaLigaApi;
  }>;
};

export type EquipoApi = {
  team: {
    id: number;
    name: string;
    code?: string | null;
    country?: string;
    founded?: number | null;
    national?: boolean;
    logo?: string;
  };
  venue?: {
    id?: number | null;
    name?: string | null;
    address?: string | null;
    city?: string | null;
    capacity?: number | null;
    image?: string | null;
  };
};

export type EventoFixtureApi = {
  time: { elapsed?: number | null; extra?: number | null };
  team: { id: number; name: string; logo?: string };
  player: { id?: number | null; name?: string | null };
  assist: { id?: number | null; name?: string | null };
  type: string;
  detail: string;
  comments?: string | null;
};

export type FixtureApi = {
  fixture: {
    id: number;
    referee?: string | null;
    timezone?: string;
    date: string;
    timestamp?: number;
    venue?: { id?: number | null; name?: string | null; city?: string | null };
    status: { long: string; short: string; elapsed?: number | null; extra?: number | null };
  };
  league: {
    id: number;
    name: string;
    country?: string;
    logo?: string;
    season: number;
    round?: string | null;
    standings?: boolean;
  };
  teams: {
    home: { id: number; name: string; logo?: string; winner?: boolean | null };
    away: { id: number; name: string; logo?: string; winner?: boolean | null };
  };
  goals: { home?: number | null; away?: number | null };
  score?: Record<string, unknown>;
  events?: EventoFixtureApi[];
  lineups?: unknown[];
  statistics?: unknown[];
};

export type FilaTablaApi = {
  rank: number;
  team: { id: number; name: string; logo?: string };
  points: number;
  goalsDiff: number;
  form?: string | null;
  status?: string;
  description?: string | null;
  all: {
    played: number;
    win: number;
    draw: number;
    lose: number;
    goals: { for: number; against: number };
  };
};

export type TablaApi = {
  league: {
    id: number;
    name: string;
    season: number;
    standings: FilaTablaApi[][];
  };
};

export type JugadorRankingApi = {
  player: {
    id: number;
    name: string;
    firstname?: string | null;
    lastname?: string | null;
    age?: number | null;
    birth?: { date?: string | null; place?: string | null; country?: string | null };
    nationality?: string | null;
    height?: string | null;
    weight?: string | null;
    photo?: string;
  };
  statistics: Array<{
    team: { id: number; name: string; logo?: string };
    league: { id: number; name: string; season: number };
    games?: { appearences?: number | null; position?: string | null; minutes?: number | null };
    goals?: { total?: number | null; assists?: number | null; conceded?: number | null; saves?: number | null };
    cards?: { yellow?: number | null; yellowred?: number | null; red?: number | null };
  }>;
};

export type PlantelApi = {
  team: { id: number; name: string; logo?: string };
  players: Array<{
    id: number;
    name: string;
    age?: number | null;
    number?: number | null;
    position?: string | null;
    photo?: string;
  }>;
};

export type EntrenadorApi = {
  id: number;
  name: string;
  firstname?: string | null;
  lastname?: string | null;
  age?: number | null;
  birth?: { date?: string | null; place?: string | null; country?: string | null };
  nationality?: string | null;
  height?: string | null;
  weight?: string | null;
  photo?: string;
  team?: { id?: number | null; name?: string | null; logo?: string | null };
};

export type TransferenciaApi = {
  player: { id?: number | null; name: string };
  update?: string | null;
  transfers: Array<{
    date: string;
    type?: string | null;
    teams: {
      in?: { id?: number | null; name?: string | null; logo?: string | null };
      out?: { id?: number | null; name?: string | null; logo?: string | null };
    };
  }>;
};

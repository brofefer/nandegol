import type { Match } from "@/types/match";

type PartidoCopa2026 = {
  llave: number;
  fecha: string;
  hora?: string;
  local: string;
  visitante: string;
  golesLocal?: number;
  golesVisitante?: number;
  penalesLocal?: number;
  penalesVisitante?: number;
  estado?: Match["status"];
};

const partidosFase2: PartidoCopa2026[] = [
  { llave: 1, fecha: "2026-07-14", local: "Deportivo Santa Mónica", visitante: "Resistencia", golesLocal: 1, golesVisitante: 2 },
  { llave: 2, fecha: "2026-07-14", local: "Sportivo Limpeño", visitante: "General Caballero JLM", golesLocal: 1, golesVisitante: 2 },
  { llave: 3, fecha: "2026-07-21", local: "29 de Setiembre FBC", visitante: "12 de Junio", golesLocal: 1, golesVisitante: 1, penalesLocal: 7, penalesVisitante: 6 },
  { llave: 4, fecha: "2026-07-15", local: "Club 4 de Mayo", visitante: "Sportivo Carapeguá", golesLocal: 2, golesVisitante: 1 },
  { llave: 5, fecha: "2026-07-16", local: "Fulgencio Yegros", visitante: "24 de Setiembre", golesLocal: 2, golesVisitante: 2, penalesLocal: 4, penalesVisitante: 2 },
  { llave: 6, fecha: "2026-07-22", local: "3 de Mayo de Guairá", visitante: "1.º de Marzo", golesLocal: 0, golesVisitante: 3 },
  { llave: 7, fecha: "2026-07-23", local: "Atlético Campo Florido", visitante: "Atlético Tembetary", golesLocal: 1, golesVisitante: 5 },
  { llave: 8, fecha: "2026-07-23", local: "Sportivo Iteño", visitante: "Deportivo Capiatá", golesLocal: 3, golesVisitante: 2 },
  { llave: 9, fecha: "2026-07-22", local: "Humaitá FBC", visitante: "Encarnación FC", golesLocal: 1, golesVisitante: 1, penalesLocal: 4, penalesVisitante: 2 },
  { llave: 10, fecha: "2026-07-29", hora: "18:00", local: "River Plate", visitante: "Sol de América", golesLocal: 0, golesVisitante: 2 },
  { llave: 11, fecha: "2026-07-14", local: "Cristóbal Colón JAS", visitante: "3 de Noviembre BSP", golesLocal: 3, golesVisitante: 2 },
  { llave: 12, fecha: "2026-07-15", local: "15 de Agosto", visitante: "Paraguarí AC", golesLocal: 1, golesVisitante: 1, penalesLocal: 1, penalesVisitante: 3 },
  { llave: 13, fecha: "2026-07-29", hora: "15:30", local: "Presidente Hayes", visitante: "Deportivo Santaní", golesLocal: 0, golesVisitante: 1 },
  { llave: 14, fecha: "2026-07-22", local: "Sport Colombia", visitante: "Guaireña FC", golesLocal: 1, golesVisitante: 3 },
  { llave: 15, fecha: "2026-07-16", local: "Juventud Ypanense", visitante: "12 de Octubre", golesLocal: 1, golesVisitante: 1, penalesLocal: 2, penalesVisitante: 4 },
  { llave: 16, fecha: "2026-07-21", local: "Olimpia de Itá", visitante: "Deportivo Obrero", golesLocal: 0, golesVisitante: 3 },
  { llave: 17, fecha: "2026-07-15", local: "Atlético Colegiales", visitante: "Fernando de la Mora", golesLocal: 0, golesVisitante: 11 },
  { llave: 18, fecha: "2026-07-29", hora: "13:00", local: "General Díaz", visitante: "Tacuary", golesLocal: 0, golesVisitante: 1 },
  { llave: 19, fecha: "2026-07-23", local: "Atlético Naciones Unidas", visitante: "Independiente CG", golesLocal: 0, golesVisitante: 10 },
  { llave: 20, fecha: "2026-07-21", local: "10 de Julio", visitante: "Benjamín Aceval", golesLocal: 0, golesVisitante: 4 },
];

export const copaParaguay2026: Match[] = partidosFase2.map((partido) => ({
  id: `copa-paraguay-2026-f2-${partido.llave}`,
  competitionId: "copa-paraguay",
  competitionName: `Copa Paraguay · Fase 2 · Llave ${partido.llave}`,
  round: 2,
  roundName: "Fase 2",
  date: partido.fecha,
  time: partido.hora ?? "",
  stadium: "Sede no informada",
  homeTeamId: `copa-py-${partido.llave}-local`,
  awayTeamId: `copa-py-${partido.llave}-visitante`,
  homeTeamName: partido.local,
  awayTeamName: partido.visitante,
  homeScore: partido.golesLocal ?? null,
  awayScore: partido.golesVisitante ?? null,
  homePenaltyScore: partido.penalesLocal,
  awayPenaltyScore: partido.penalesVisitante,
  status: partido.estado ?? "finished",
  events: [],
}));

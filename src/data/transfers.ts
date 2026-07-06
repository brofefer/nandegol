import type { Transfer } from "@/types/transfer";

export const transfers: Transfer[] = [
  { id: "t1", player: "Alexis Duarte", fromClub: "Agente libre", toClub: "Olimpia", type: "Defensor central", status: "Negociación", date: "2026-07-05", source: "Mesa Ñandegol" },
  { id: "t2", player: "Fernando Cardozo", fromClub: "Olimpia", toClub: "Libertad", type: "Extremo", status: "Rumor", date: "2026-07-04", source: "Entorno del jugador" },
  { id: "t3", player: "Rodrigo Melgarejo", fromClub: "Guaraní", toClub: "Cerro Porteño", type: "Préstamo", status: "Oficial", date: "2026-07-03", source: "Club destino" },
  { id: "t4", player: "Iván Torres", fromClub: "Sportivo Luqueño", toClub: "Sportivo Luqueño", type: "Contrato", status: "Renovación", date: "2026-07-02", source: "Comunicado oficial" },
  { id: "t5", player: "Mateo Gamarra", fromClub: "Libertad", toClub: "Exterior", type: "Venta", status: "Caído", date: "2026-07-01", source: "Representante" },
];


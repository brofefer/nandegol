import type { Player } from "@/types/player";

export const players: Player[] = [
  { id: "p1", clubId: "olimpia", name: "Derlis González", slug: "derlis-gonzalez", position: "forward", nationality: "Paraguaya", shirtNumber: 10, active: true },
  { id: "p2", clubId: "cerro", name: "Diego Churín", slug: "diego-churin", position: "forward", nationality: "Argentina", shirtNumber: 19, active: true },
  { id: "p3", clubId: "libertad", name: "Roque Santa Cruz", slug: "roque-santa-cruz", position: "forward", nationality: "Paraguaya", shirtNumber: 24, active: true },
  { id: "p4", clubId: "guarani", name: "Walter González", slug: "walter-gonzalez", position: "forward", nationality: "Paraguaya", shirtNumber: 9, active: true },
  { id: "p5", clubId: "nacional", name: "Santiago Rojas", slug: "santiago-rojas", position: "goalkeeper", nationality: "Paraguaya", shirtNumber: 1, active: true },
  { id: "p6", clubId: "luqueno", name: "Marcelo Ferreira", slug: "marcelo-ferreira", position: "forward", nationality: "Paraguaya", shirtNumber: 11, active: true },
  { id: "p7", clubId: "olimpia", name: "Richard Ortiz", slug: "richard-ortiz", position: "midfielder", nationality: "Paraguaya", shirtNumber: 6, active: true },
  { id: "p8", clubId: "cerro", name: "Juan Iturbe", slug: "juan-iturbe", position: "forward", nationality: "Paraguaya", shirtNumber: 11, active: true },
  { id: "p9", clubId: "libertad", name: "Martín Silva", slug: "martin-silva", position: "goalkeeper", nationality: "Uruguaya", shirtNumber: 1, active: true },
  { id: "p10", clubId: "guarani", name: "Gaspar Servio", slug: "gaspar-servio", position: "goalkeeper", nationality: "Argentina", shirtNumber: 23, active: true },
];

export const playerById = new Map(players.map((player) => [player.id, player]));


export const competitions = [
  { id: "primera", name: "Copa de Primera", season: "Clausura 2026" },
  { id: "copa-paraguay", name: "Copa Paraguay", season: "2025" },
  { id: "intermedia", name: "División Intermedia", season: "2026" },
  { id: "libertadores", name: "CONMEBOL Libertadores", season: "2026" },
  { id: "sudamericana", name: "CONMEBOL Sudamericana", season: "2026" },
];

export const competitionById = new Map(competitions.map((item) => [item.id, item]));

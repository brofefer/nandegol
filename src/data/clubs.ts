import type { Club } from "@/types/club";

export const clubs: Club[] = [
  ["olimpia", "Olimpia", "Asunción", "Manuel Ferreira", "Martín Palermo", ["#111111", "#ffffff"]],
  ["cerro", "Cerro Porteño", "Asunción", "La Nueva Olla", "Manolo Jiménez", ["#d71920", "#123c8c"]],
  ["libertad", "Libertad", "Asunción", "La Huerta", "Ariel Galeano", ["#111111", "#ffffff"]],
  ["guarani", "Guaraní", "Asunción", "Rogelio Livieres", "Francisco Arce", ["#f7d116", "#111111"]],
  ["nacional", "Nacional", "Asunción", "Arsenio Erico", "Víctor Bernay", ["#ffffff", "#1f56a8"]],
  ["luqueno", "Sportivo Luqueño", "Luque", "Feliciano Cáceres", "Julio César Cáceres", ["#f5c400", "#1d4ed8"]],
  ["trinidense", "Sportivo Trinidense", "Asunción", "Martín Torres", "José Arrúa", ["#ffd500", "#0050a4"]],
  ["general-caballero", "General Caballero JLM", "Juan León Mallorquín", "Ka'arendy", "Humberto Ovelar", ["#d71920", "#ffffff"]],
  ["2-de-mayo", "2 de Mayo", "Pedro Juan Caballero", "Río Parapití", "Felipe Giménez", ["#1e40af", "#ffffff"]],
  ["tembetary", "Tembetary", "Villa Elisa", "Luis Alfonso Giagni", "Jorge Núñez", ["#15803d", "#ffffff"]],
  ["recoleta", "Recoleta", "Asunción", "CARDIF", "Hernán Lisi", ["#1e3a8a", "#ffffff"]],
  ["ameliano", "Sportivo Ameliano", "Asunción", "Villa Alegre", "Pedro Sarabia", ["#0f766e", "#ffffff"]],
].map(([id, name, city, stadium, coach, colors]) => ({
  id: id as string,
  name: name as string,
  slug: id as string,
  city: city as string,
  stadium: stadium as string,
  coach: coach as string,
  colors: colors as string[],
  active: true,
  logoUrl: `/clubs/${id}.svg`,
}));

export const clubById = new Map(clubs.map((club) => [club.id, club]));

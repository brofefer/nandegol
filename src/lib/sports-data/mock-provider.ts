import { clubs } from "@/data/clubs";
import { matches } from "@/data/matches";
import { players } from "@/data/players";
import { calcularTabla } from "@/lib/standings";
import { calculatePlayerStats } from "@/lib/stats";

// Se calcula aca en lugar de importar una tabla pregenerada: asi el proveedor
// simulado usa el mismo calculo que el resto del sistema y no una copia
// congelada que puede quedar desalineada.
const standings = calcularTabla(matches, clubs);

// Este proveedor usa datos simulados de TypeScript.
// Más adelante puede ser reemplazado por un proveedor que consulte una API,
// una base de datos o una mezcla de ambas fuentes.
export async function obtenerPartidos() {
  return matches;
}

export async function obtenerPartidosProximos() {
  return matches.filter((partido) => partido.status === "scheduled" || partido.status === "live" || partido.status === "halftime");
}

export async function obtenerResultadosRecientes() {
  return matches.filter((partido) => partido.status === "finished");
}

export async function obtenerTabla() {
  return standings;
}

export async function obtenerClubes() {
  return clubs;
}

export async function obtenerJugadores() {
  return players;
}

export async function obtenerClubPorSlug(slug: string) {
  return clubs.find((club) => club.slug === slug);
}

export async function obtenerJugadorPorSlug(slug: string) {
  return players.find((jugador) => jugador.slug === slug);
}

export async function obtenerEstadisticasJugadores() {
  return calculatePlayerStats(matches, players);
}

export async function obtenerGoleadores() {
  const estadisticas = await obtenerEstadisticasJugadores();
  return [...estadisticas].sort((a, b) => b.goals - a.goals);
}

export async function obtenerAsistidores() {
  const estadisticas = await obtenerEstadisticasJugadores();
  return [...estadisticas].sort((a, b) => b.assists - a.assists);
}

export async function obtenerTarjetas() {
  const estadisticas = await obtenerEstadisticasJugadores();
  return [...estadisticas].sort((a, b) => b.yellowCards + b.redCards - (a.yellowCards + a.redCards));
}

export async function obtenerArqueros() {
  const estadisticas = await obtenerEstadisticasJugadores();
  return estadisticas.filter((fila) => players.find((jugador) => jugador.id === fila.playerId)?.position === "goalkeeper");
}


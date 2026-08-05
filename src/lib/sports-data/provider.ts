import "server-only";

import * as proveedorApiFootball from "@/lib/sports-data/api-football-provider";
import { obtenerModoProveedor } from "@/lib/sports-data/api-football/config";
import * as proveedorSimulado from "@/lib/sports-data/mock-provider";
import type { ConsultaDeportiva } from "@/lib/sports-data/types";

// Punto único de acceso a los datos deportivos de Ñandegol.
// Las páginas deben consumir estas funciones y no importar directamente
// archivos de `src/data`. Así podremos cambiar la fuente sin rediseñar el frontend.
async function resolverConRespaldo<T>(
  desdeApi: () => Promise<T>,
  simulado: () => Promise<T>,
): Promise<T> {
  const modo = obtenerModoProveedor();
  if (modo === "simulado") return simulado();

  try {
    const resultado = await desdeApi();
    if (modo === "api-football") return resultado;
    // Un arreglo vacío también es una respuesta válida: puede significar que
    // no hay partidos próximos o jugadores para esa categoría. El proveedor
    // API lanza un error cuando falta el snapshot, que es el único caso en el
    // que corresponde recurrir a los datos simulados.
    if (resultado !== undefined && resultado !== null) return resultado;
  } catch (error) {
    if (modo === "api-football") throw error;
  }

  return simulado();
}

export const obtenerPartidos = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerPartidos(consulta), proveedorSimulado.obtenerPartidos);
export const obtenerPartidosProximos = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerPartidosProximos(consulta), proveedorSimulado.obtenerPartidosProximos);
export const obtenerResultadosRecientes = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerResultadosRecientes(consulta), proveedorSimulado.obtenerResultadosRecientes);
export const obtenerTabla = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerTabla(consulta), proveedorSimulado.obtenerTabla);
export const obtenerClubes = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerClubes(consulta), proveedorSimulado.obtenerClubes);
export const obtenerJugadores = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerJugadores(consulta), proveedorSimulado.obtenerJugadores);
export const obtenerEstadisticasJugadores = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerEstadisticasJugadores(consulta), proveedorSimulado.obtenerEstadisticasJugadores);
export const obtenerGoleadores = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerGoleadores(consulta), proveedorSimulado.obtenerGoleadores);
export const obtenerAsistidores = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerAsistidores(consulta), proveedorSimulado.obtenerAsistidores);
export const obtenerTarjetas = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerTarjetas(consulta), proveedorSimulado.obtenerTarjetas);
export const obtenerArqueros = (consulta?: ConsultaDeportiva) => resolverConRespaldo(() => proveedorApiFootball.obtenerArqueros(consulta), proveedorSimulado.obtenerArqueros);

export async function obtenerTemporadasDisponibles() {
  const temporadas = await proveedorApiFootball.obtenerTemporadasDisponibles();
  if (temporadas.length > 0) return temporadas;
  return [{ anio: Number(process.env.APISPORTS_TEMPORADA || new Date().getFullYear()), ligas: [] }];
}

export async function obtenerCompeticionesDisponibles(temporada: number) {
  return proveedorApiFootball.obtenerCompeticionesDisponibles(temporada);
}

export const obtenerClubPorSlug = (slug: string) =>
  resolverConRespaldo(
    () => proveedorApiFootball.obtenerClubPorSlug(slug),
    () => proveedorSimulado.obtenerClubPorSlug(slug),
  );

export const obtenerJugadorPorSlug = (slug: string) =>
  resolverConRespaldo(
    () => proveedorApiFootball.obtenerJugadorPorSlug(slug),
    () => proveedorSimulado.obtenerJugadorPorSlug(slug),
  );

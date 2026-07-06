import * as proveedorSimulado from "@/lib/sports-data/mock-provider";

// Punto único de acceso a los datos deportivos de Ñandegol.
// Las páginas deben consumir estas funciones y no importar directamente
// archivos de `src/data`. Así podremos cambiar la fuente sin rediseñar el frontend.
export const obtenerPartidos = proveedorSimulado.obtenerPartidos;
export const obtenerPartidosProximos = proveedorSimulado.obtenerPartidosProximos;
export const obtenerResultadosRecientes = proveedorSimulado.obtenerResultadosRecientes;
export const obtenerTabla = proveedorSimulado.obtenerTabla;
export const obtenerClubes = proveedorSimulado.obtenerClubes;
export const obtenerJugadores = proveedorSimulado.obtenerJugadores;
export const obtenerClubPorSlug = proveedorSimulado.obtenerClubPorSlug;
export const obtenerJugadorPorSlug = proveedorSimulado.obtenerJugadorPorSlug;
export const obtenerEstadisticasJugadores = proveedorSimulado.obtenerEstadisticasJugadores;
export const obtenerGoleadores = proveedorSimulado.obtenerGoleadores;
export const obtenerAsistidores = proveedorSimulado.obtenerAsistidores;
export const obtenerTarjetas = proveedorSimulado.obtenerTarjetas;
export const obtenerArqueros = proveedorSimulado.obtenerArqueros;


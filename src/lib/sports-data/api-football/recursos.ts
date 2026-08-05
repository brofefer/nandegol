export type RecursoApiFootball =
  | "catalogo-ligas"
  | "catalogo-equipos"
  | "equipos-competicion"
  | "partidos-equipo"
  | "plantel-equipo"
  | "entrenador-equipo"
  | "transferencias-equipo"
  | "detalle-partidos"
  | "jugadores-estadisticas"
  | "lesiones"
  | "ligas"
  | "equipos"
  | "partidos"
  | "partidos-en-vivo"
  | "eventos-en-vivo"
  | "alineaciones-en-vivo"
  | "estadisticas-en-vivo"
  | "tabla"
  | "goleadores"
  | "asistidores"
  | "tarjetas-amarillas"
  | "tarjetas-rojas";

export function crearClaveSnapshot(
  recurso: RecursoApiFootball,
  parametros: Record<string, string | number>,
) {
  const consulta = Object.entries(parametros)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([clave, valor]) => `${clave}=${valor}`)
    .join("&");

  return `api-football:${recurso}:${consulta}`;
}

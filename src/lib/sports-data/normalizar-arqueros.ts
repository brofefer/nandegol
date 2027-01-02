import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";

export type PartidoConAlineaciones = {
  localId: number;
  visitanteId: number;
  localNombre: string;
  visitanteNombre: string;
  estado: string;
  alineaciones: unknown;
  alineacionesManuales: unknown;
};

type Alineacion = {
  team?: { id?: number };
  startXI?: Array<{ player?: { id?: number | null; name?: string | null; pos?: string | null } }>;
};

export function contarArquerosTitulares(partidos: PartidoConAlineaciones[]) {
  const filas = new Map<string, { jugadorId: number; equipoId: number; jugador: string; equipo: string; titularidades: number }>();
  let partidosJugados = 0;
  let alineacionesRegistradas = 0;
  for (const partido of partidos) {
    // Los resultados adjudicados o por walkover no prueban que se haya jugado.
    if (!["FT", "AET", "PEN"].includes(partido.estado)) continue;
    partidosJugados++;
    const api = Array.isArray(partido.alineaciones) ? partido.alineaciones as Alineacion[] : [];
    const manual = Array.isArray(partido.alineacionesManuales) ? partido.alineacionesManuales as Alineacion[] : [];
    for (const equipo of [{ id: partido.localId, nombre: partido.localNombre }, { id: partido.visitanteId, nombre: partido.visitanteNombre }]) {
      // Si una alineación de API está incompleta, se puede usar la editorial
      // de ese mismo equipo. No se cuenta una fila ambigua con dos arqueros.
      const elegirTitular = (lista: Alineacion[]) => {
        const alineacion = lista.find((item) => item?.team?.id === equipo.id);
        const titulares = Array.isArray(alineacion?.startXI) ? alineacion.startXI.filter((item) => item?.player?.pos === "G" && item.player.id && item.player.name) : [];
        return titulares.length === 1 ? titulares[0].player : undefined;
      };
      const titular = elegirTitular(api) ?? elegirTitular(manual);
      if (!titular?.id || !titular.name) continue;
      alineacionesRegistradas++;
      const clave = `${titular.id}:${equipo.id}`;
      const fila = filas.get(clave) ?? { jugadorId: titular.id, equipoId: equipo.id, jugador: titular.name, equipo: nombreEquipo(equipo.id, equipo.nombre), titularidades: 0 };
      fila.titularidades++;
      filas.set(clave, fila);
    }
  }
  return {
    filas: [...filas.values()].sort((a, b) => b.titularidades - a.titularidades || a.jugador.localeCompare(b.jugador, "es")),
    partidosJugados,
    alineacionesRegistradas,
    alineacionesEsperadas: partidosJugados * 2,
  };
}

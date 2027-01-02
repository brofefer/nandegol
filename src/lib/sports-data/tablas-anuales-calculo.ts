export type PartidoAnual = {
  temporada: number;
  ligaId: number;
  localId: number;
  visitanteId: number;
  estado: string;
  golesLocal: number | null;
  golesVisitante: number | null;
};

export type FilaAnual = {
  equipoId: number;
  jugados: number;
  ganados: number;
  empatados: number;
  perdidos: number;
  golesFavor: number;
  golesContra: number;
  puntos: number;
};

export type FilaPromedio = {
  equipoId: number;
  puntos: number;
  jugados: number;
  puntosPorAnio: Record<number, number>;
};

function vacia(equipoId: number): FilaAnual {
  return { equipoId, jugados: 0, ganados: 0, empatados: 0, perdidos: 0, golesFavor: 0, golesContra: 0, puntos: 0 };
}

export function tieneResultado(partido: PartidoAnual): boolean {
  return ["FT", "AET", "PEN", "AWD", "WO"].includes(partido.estado)
    && Number.isInteger(partido.golesLocal) && Number.isInteger(partido.golesVisitante)
    && partido.golesLocal! >= 0 && partido.golesVisitante! >= 0;
}

export function calcularTablasAnuales(partidos: PartidoAnual[], temporada: number) {
  const anios = [temporada, temporada - 1, temporada - 2];
  const validos = partidos.filter((partido) => anios.includes(partido.temporada) && [250, 252].includes(partido.ligaId));
  const participantes = new Set(validos.filter((partido) => partido.temporada === temporada).flatMap((partido) => [partido.localId, partido.visitanteId]));
  const porAnio = new Map<number, Map<number, FilaAnual>>(anios.map((anio) => [anio, new Map()]));

  for (const partido of validos) {
    if (!tieneResultado(partido)) continue;
    const filas = porAnio.get(partido.temporada)!;
    for (const [equipoId, favor, contra] of [[partido.localId, partido.golesLocal!, partido.golesVisitante!], [partido.visitanteId, partido.golesVisitante!, partido.golesLocal!]]) {
      const fila = filas.get(equipoId) ?? vacia(equipoId);
      fila.jugados++;
      fila.golesFavor += favor;
      fila.golesContra += contra;
      if (favor > contra) { fila.ganados++; fila.puntos += 3; }
      else if (favor === contra) { fila.empatados++; fila.puntos++; }
      else fila.perdidos++;
      filas.set(equipoId, fila);
    }
  }

  const acumulada = [...participantes].map((id) => porAnio.get(temporada)!.get(id) ?? vacia(id));
  acumulada.sort((a, b) => b.puntos - a.puntos || (b.golesFavor - b.golesContra) - (a.golesFavor - a.golesContra) || b.golesFavor - a.golesFavor || a.equipoId - b.equipoId);
  const promedios: FilaPromedio[] = [...participantes].map((equipoId) => {
    const filas = anios.map((anio) => porAnio.get(anio)!.get(equipoId));
    return {
      equipoId,
      puntos: filas.reduce((suma, fila) => suma + (fila?.puntos ?? 0), 0),
      jugados: filas.reduce((suma, fila) => suma + (fila?.jugados ?? 0), 0),
      puntosPorAnio: Object.fromEntries(anios.map((anio, i) => [anio, filas[i]?.puntos ?? 0])),
    };
  });
  promedios.sort((a, b) => {
    if (!a.jugados || !b.jugados) return Number(b.jugados > 0) - Number(a.jugados > 0) || a.equipoId - b.equipoId;
    return b.puntos * a.jugados - a.puntos * b.jugados || a.equipoId - b.equipoId;
  });
  const cobertura = anios.map((anio) => {
    const registros = validos.filter((partido) => partido.temporada === anio);
    return { anio, registrados: registros.length, conResultado: registros.filter(tieneResultado).length, faltanTorneos: [250, 252].some((liga) => !registros.some((partido) => partido.ligaId === liga)) };
  });
  return { anios, acumulada, promedios, cobertura };
}

// La referencia de APF presenta el promedio truncado, no redondeado.
export function formatearPromedio(puntos: number, jugados: number): string {
  return jugados ? (Math.floor(puntos * 1000 / jugados) / 1000).toFixed(3).replace(".", ",") : "—";
}

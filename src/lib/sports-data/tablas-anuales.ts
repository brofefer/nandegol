import "server-only";

import { db } from "@/lib/db";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import { escudoEquipo } from "@/lib/sports-data/escudo-equipo";
import { calcularTablasAnuales } from "@/lib/sports-data/tablas-anuales-calculo";

export async function obtenerTablasAnuales(temporada: number) {
  const registros = await db.partidoExterno.findMany({
    where: { proveedor: "API_FOOTBALL", competicionExternoId: { in: [250, 252] }, temporada: { gte: temporada - 2, lte: temporada } },
    select: { temporada: true, competicionExternoId: true, localExternoId: true, visitanteExternoId: true, localNombre: true, visitanteNombre: true, localLogoUrl: true, visitanteLogoUrl: true, estado: true, golesLocal: true, golesVisitante: true, ajusteEditorial: { select: { estado: true, corregirMarcador: true, golesLocal: true, golesVisitante: true } } },
  });
  const identidad = new Map<number, { nombre: string; logoUrl?: string }>();
  for (const registro of registros) {
    for (const [id, nombre, logo] of [[registro.localExternoId, registro.localNombre, registro.localLogoUrl], [registro.visitanteExternoId, registro.visitanteNombre, registro.visitanteLogoUrl]] as const) {
      if (!identidad.has(id)) identidad.set(id, { nombre: nombreEquipo(id, nombre), logoUrl: logo ?? undefined });
    }
  }
  const equipos = await db.equipoExterno.findMany({
    where: { proveedor: "API_FOOTBALL", externoId: { in: [...identidad.keys()] } },
    select: { externoId: true, nombre: true, logoUrl: true, ajusteEditorial: { select: { logoUrl: true } } },
  });
  for (const equipo of equipos) identidad.set(equipo.externoId, { nombre: nombreEquipo(equipo.externoId, equipo.nombre), logoUrl: escudoEquipo(equipo.ajusteEditorial?.logoUrl, equipo.logoUrl) });
  const resultado = calcularTablasAnuales(registros.map((p) => ({
    temporada: p.temporada, ligaId: p.competicionExternoId, localId: p.localExternoId, visitanteId: p.visitanteExternoId,
    estado: p.ajusteEditorial?.estado ?? p.estado,
    golesLocal: p.ajusteEditorial?.corregirMarcador ? p.ajusteEditorial.golesLocal : p.golesLocal,
    golesVisitante: p.ajusteEditorial?.corregirMarcador ? p.ajusteEditorial.golesVisitante : p.golesVisitante,
  })), temporada);
  const completar = (equipoId: number) => identidad.get(equipoId) ?? { nombre: `Equipo ${equipoId}` };
  return {
    ...resultado,
    acumulada: resultado.acumulada.map((fila) => ({ ...fila, ...completar(fila.equipoId) })),
    promedios: resultado.promedios.map((fila) => ({ ...fila, ...completar(fila.equipoId) })),
  };
}

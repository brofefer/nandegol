import "server-only";

import { db } from "@/lib/db";
import { contarArquerosTitulares } from "@/lib/sports-data/normalizar-arqueros";

export async function obtenerEstadisticasArqueros(ligaId: number, temporada: number) {
  const partidos = await db.partidoExterno.findMany({
    where: { proveedor: "API_FOOTBALL", competicionExternoId: ligaId, temporada },
    select: { localExternoId: true, visitanteExternoId: true, localNombre: true, visitanteNombre: true, estado: true, datosAlineaciones: true, ajusteEditorial: { select: { estado: true, alineacionesManual: true } } },
  });
  const leer = (valor: string | null | undefined): unknown => {
    try { return valor ? JSON.parse(valor) as unknown : null; }
    catch { return null; }
  };
  return contarArquerosTitulares(partidos.map((partido) => ({
    localId: partido.localExternoId, visitanteId: partido.visitanteExternoId,
    localNombre: partido.localNombre, visitanteNombre: partido.visitanteNombre,
    estado: partido.ajusteEditorial?.estado ?? partido.estado,
    alineaciones: leer(partido.datosAlineaciones), alineacionesManuales: leer(partido.ajusteEditorial?.alineacionesManual),
  })));
}

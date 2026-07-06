import { db } from "@/lib/db";

// Catálogos que alimentan selects del panel administrador.
// La intención es evitar tipeo libre en campos sensibles como clubes,
// jugadores, competiciones y partidos.
export async function obtenerCatalogosAdmin() {
  const [clubes, jugadores, competiciones, partidos] = await Promise.all([
    db.club.findMany({ orderBy: { nombre: "asc" } }),
    db.jugador.findMany({ include: { club: true }, orderBy: { nombre: "asc" } }),
    db.competicion.findMany({ orderBy: { nombre: "asc" } }),
    db.partido.findMany({
      include: { local: true, visitante: true, competicion: true },
      orderBy: [{ dia: "asc" }, { hora: "asc" }],
    }),
  ]);

  return { clubes, jugadores, competiciones, partidos };
}

export async function obtenerResumenAdminDesdeBD() {
  const [
    noticiasPublicadas,
    partidosCargados,
    partidosPendientes,
    partidosFinalizados,
    clubesRegistrados,
    jugadoresRegistrados,
    golesCargados,
    asistenciasCargadas,
  ] = await Promise.all([
    db.noticia.count({ where: { estado: "PUBLICADO" } }),
    db.partido.count(),
    db.partido.count({ where: { estado: { not: "FINALIZADO" } } }),
    db.partido.count({ where: { estado: "FINALIZADO" } }),
    db.club.count(),
    db.jugador.count(),
    db.eventoPartido.count({ where: { tipo: { in: ["GOL", "GOL_PENAL"] } } }),
    db.eventoPartido.count({ where: { jugadorRelacionadoId: { not: null } } }),
  ]);

  return {
    noticiasPublicadas,
    partidosCargados,
    partidosPendientes,
    partidosFinalizados,
    clubesRegistrados,
    jugadoresRegistrados,
    golesCargados,
    asistenciasCargadas,
  };
}


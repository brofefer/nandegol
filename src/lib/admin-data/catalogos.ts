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
    ajustesPartidos,
    ajustesEquipos,
    ultimosCambios,
  ] = await Promise.all([
    db.noticia.count({ where: { estado: "PUBLICADO" } }),
    db.partidoExterno.count(),
    db.partidoExterno.count({ where: { estado: { notIn: ["FT", "AET", "PEN"] } } }),
    db.partidoExterno.count({ where: { estado: { in: ["FT", "AET", "PEN"] } } }),
    db.equipoExterno.count({ where: { pais: "Paraguay", nacional: false } }),
    db.jugadorExterno.count(),
    db.partidoExterno.aggregate({ _sum: { golesLocal: true, golesVisitante: true } }),
    db.cacheApi.count({ where: { recurso: "asistidores" } }),
    db.ajustePartidoExterno.count(),
    db.ajusteEquipoExterno.count(),
    db.cambioEditorial.findMany({ include: { usuario: true }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  return {
    noticiasPublicadas,
    partidosCargados,
    partidosPendientes,
    partidosFinalizados,
    clubesRegistrados,
    jugadoresRegistrados,
    golesCargados: (golesCargados._sum.golesLocal ?? 0) + (golesCargados._sum.golesVisitante ?? 0),
    asistenciasCargadas,
    ajustesActivos: ajustesPartidos + ajustesEquipos,
    ultimosCambios,
  };
}

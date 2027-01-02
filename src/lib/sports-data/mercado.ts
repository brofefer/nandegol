import "server-only";

import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import type { MarketClub, Transfer } from "@/types/transfer";

export type MarketData = {
  movements: Transfer[];
  clubs: MarketClub[];
};

function traducirTipo(tipo: string | null): string {
  const normalizado = tipo?.trim().toLowerCase();
  if (!normalizado || normalizado === "-") return "Movimiento";
  if (normalizado === "transfer") return "Traspaso";
  if (normalizado === "loan") return "Préstamo";
  if (normalizado === "free agent") return "Libre";
  if (normalizado === "n/a") return "Sin especificar";
  return tipo!.trim();
}

function normalizarEstado(estado: string): Transfer["status"] {
  const estados: Record<string, Transfer["status"]> = {
    OFICIAL: "Oficial",
    RUMOR: "Rumor",
    NEGOCIACION: "Negociación",
    CAIDO: "Caído",
    RENOVACION: "Renovación",
    PRESTAMO: "Préstamo",
    LIBRE: "Libre",
  };
  return estados[estado.toUpperCase()] ?? "Oficial";
}

function eliminarDuplicados(movimientos: Transfer[]) {
  const ultimaFecha = new Map<string, number>();
  return movimientos.filter((movimiento) => {
    const clave = [
      movimiento.playerId ?? movimiento.player.toLowerCase(),
      movimiento.fromClub.toLowerCase(),
      movimiento.toClub.toLowerCase(),
      movimiento.type.toLowerCase(),
    ].join(":");
    const fecha = new Date(`${movimiento.date}T12:00:00Z`).getTime();
    const anterior = ultimaFecha.get(clave);
    ultimaFecha.set(clave, fecha);

    // El proveedor puede publicar el mismo movimiento con uno o dos días de
    // diferencia. Conservamos la fecha más reciente dentro de esa ventana.
    return anterior === undefined || Math.abs(anterior - fecha) > 7 * 24 * 60 * 60_000;
  });
}

export async function obtenerDatosMercado(limite = 200): Promise<MarketData> {
  const anio = new Date().getFullYear();
  const equiposParaguayos = await db.equipoExterno.findMany({
    where: { proveedor: "API_FOOTBALL", pais: "Paraguay", nacional: false },
    select: { externoId: true, nombre: true, logoUrl: true },
  });
  const ids = equiposParaguayos.map((equipo) => equipo.externoId);
  const idsParaguayos = new Set(ids);
  const clubIdPorExternoId = new Map(
    equiposParaguayos.map((equipo) => [equipo.externoId, slugify(equipo.nombre)]),
  );

  const [externos, editoriales] = await Promise.all([
    db.transferenciaExterna.findMany({
      where: {
        fecha: { gte: `${anio}-01-01` },
        OR: [
          { equipoOrigenId: { in: ids } },
          { equipoDestinoId: { in: ids } },
        ],
      },
      orderBy: [{ fecha: "desc" }, { updatedAt: "desc" }],
      take: Math.max(limite * 4, 100),
    }),
    db.transferencia.findMany({
      include: { clubOrigen: true, clubDestino: true },
      orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
      take: limite,
    }),
  ]);

  const movimientosApi: Transfer[] = externos.map((item) => ({
    id: `api-${item.id}`,
    playerId: item.jugadorExternoId ?? undefined,
    player: item.jugadorNombre,
    fromClub: nombreEquipo(item.equipoOrigenId, item.equipoOrigen ?? "Sin club informado"),
    toClub: nombreEquipo(item.equipoDestinoId, item.equipoDestino ?? "Sin destino informado"),
    fromClubLogoUrl: item.logoOrigen ?? undefined,
    toClubLogoUrl: item.logoDestino ?? undefined,
    paraguayanClubIds: [
      idsParaguayos.has(item.equipoOrigenId ?? -1)
        ? clubIdPorExternoId.get(item.equipoOrigenId ?? -1) ?? ""
        : "",
      idsParaguayos.has(item.equipoDestinoId ?? -1)
        ? clubIdPorExternoId.get(item.equipoDestinoId ?? -1) ?? ""
        : "",
    ].filter(Boolean),
    type: traducirTipo(item.tipo),
    status: "Oficial",
    date: item.fecha,
    source: "Registro oficial",
  }));
  const movimientosEditoriales: Transfer[] = editoriales.map((item) => ({
    id: `editorial-${item.id}`,
    player: item.jugadorNombre,
    fromClub: item.clubOrigen?.nombre ?? "Agente libre",
    toClub: item.clubDestino?.nombre ?? "Sin destino definido",
    fromClubLogoUrl: item.clubOrigen?.logoUrl ?? undefined,
    toClubLogoUrl: item.clubDestino?.logoUrl ?? undefined,
    paraguayanClubIds: [
      item.clubOrigen ? slugify(item.clubOrigen.nombre) : "",
      item.clubDestino ? slugify(item.clubDestino.nombre) : "",
    ].filter(Boolean),
    type: item.tipo,
    status: normalizarEstado(item.estado),
    date: item.fecha,
    source: item.fuente,
  }));

  const movements = eliminarDuplicados(
    [...movimientosEditoriales, ...movimientosApi]
      .sort((a, b) => b.date.localeCompare(a.date)),
  ).slice(0, limite);

  const idsConMovimientos = new Set(movements.flatMap((movimiento) => movimiento.paraguayanClubIds ?? []));
  const clubesPorId = new Map<string, MarketClub>();

  for (const equipo of equiposParaguayos) {
    const id = slugify(equipo.nombre);
    if (idsConMovimientos.has(id) && !clubesPorId.has(id)) {
      clubesPorId.set(id, {
        id,
        name: nombreEquipo(equipo.externoId, equipo.nombre),
        logoUrl: equipo.logoUrl ?? undefined,
      });
    }
  }

  for (const movimiento of movimientosEditoriales) {
    const clubes = [
      { name: movimiento.fromClub, logoUrl: movimiento.fromClubLogoUrl },
      { name: movimiento.toClub, logoUrl: movimiento.toClubLogoUrl },
    ];
    for (const club of clubes) {
      const id = slugify(club.name);
      if (idsConMovimientos.has(id) && !clubesPorId.has(id)) {
        clubesPorId.set(id, { id, name: club.name, logoUrl: club.logoUrl });
      }
    }
  }

  return {
    movements,
    clubs: [...clubesPorId.values()].sort((a, b) => a.name.localeCompare(b.name, "es")),
  };
}

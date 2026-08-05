import { db } from "@/lib/db";

export type EstadioParaguayo = {
  externoId: number;
  nombre: string;
  ciudad: string | null;
};

export async function obtenerEstadiosParaguayos(): Promise<EstadioParaguayo[]> {
  const equipos = await db.equipoExterno.findMany({
    where: {
      pais: "Paraguay",
      estadioId: { not: null },
      estadio: { not: null },
    },
    select: { estadioId: true, estadio: true, ciudad: true },
    orderBy: { estadio: "asc" },
  });

  const unicos = new Map<number, EstadioParaguayo>();
  for (const equipo of equipos) {
    if (equipo.estadioId === null || !equipo.estadio) continue;
    const existente = unicos.get(equipo.estadioId);
    unicos.set(equipo.estadioId, {
      externoId: equipo.estadioId,
      nombre: existente?.nombre ?? equipo.estadio,
      ciudad: existente?.ciudad ?? equipo.ciudad,
    });
  }

  return [...unicos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export async function buscarEstadioParaguayo(externoId: number) {
  if (!Number.isInteger(externoId)) return null;
  return db.equipoExterno.findFirst({
    where: { pais: "Paraguay", estadioId: externoId, estadio: { not: null } },
    select: { estadioId: true, estadio: true, ciudad: true },
  });
}


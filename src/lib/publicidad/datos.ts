import "server-only";
import { db } from "@/lib/db";

export const UBICACIONES = {
  "portada-superior": "Portada superior · horizontal",
  "portada-flujo-movil": "Portada en contenido · celular",
  "portada-lateral": "Portada lateral · cuadrado o rectangular",
  "portada-lateral-vertical": "Portada lateral · vertical",
} as const;
export type Ubicacion = keyof typeof UBICACIONES;
export type EspacioCampana = { campanaId: string; ubicacion: Ubicacion; imagenEscritorio: string; imagenMovil: string | null };
export type Campana = { id: string; nombre: string; anunciante: string; destino: string; inicio: Date; fin: Date; activa: boolean | number; creadaEn: Date };
export type CampanaConTotales = Campana & { cargas: bigint; visibles: bigint; clics: bigint; espacios: EspacioCampana[] };
export type AnuncioPublico = { id: string; nombre: string; destino: string; imagenEscritorio: string; imagenMovil: string | null; inicio: string; fin: string };
export type AnunciosPorUbicacion = Partial<Record<Ubicacion, AnuncioPublico[]>>;

export async function listarCampanas(desde = "1000-01-01", hasta = "9999-12-31") {
  const [campanas, espacios] = await Promise.all([
    db.$queryRaw<(Campana & { cargas: bigint; visibles: bigint; clics: bigint })[]>`SELECT c.*, COALESCE(SUM(e.cargas), 0) cargas, COALESCE(SUM(e.visibles), 0) visibles, COALESCE(SUM(e.clics), 0) clics FROM PublicidadCampana c LEFT JOIN PublicidadEstadisticaDiaria e ON e.campanaId = c.id AND e.fecha >= ${desde} AND e.fecha <= ${hasta} GROUP BY c.id ORDER BY c.creadaEn DESC`,
    db.$queryRaw<EspacioCampana[]>`SELECT campanaId, ubicacion, imagenEscritorio, imagenMovil FROM PublicidadUbicacion`,
  ]);
  return campanas.map(c => ({ ...c, espacios: espacios.filter(e => e.campanaId === c.id) }));
}

export async function campanasActivas(aleatorizar = false) {
  const ahora = new Date();
  const filas = await db.$queryRaw<(Campana & EspacioCampana)[]>`SELECT c.id, c.nombre, c.destino, c.inicio, c.fin, u.ubicacion, u.imagenEscritorio, u.imagenMovil FROM PublicidadCampana c INNER JOIN PublicidadUbicacion u ON u.campanaId=c.id WHERE c.activa=TRUE AND c.inicio <= ${ahora} AND c.fin > ${ahora} ORDER BY c.creadaEn ASC, c.id ASC`;
  const anuncios: AnunciosPorUbicacion = {};
  for (const c of filas) {
    if (!Object.hasOwn(UBICACIONES, c.ubicacion)) continue;
    (anuncios[c.ubicacion] ??= []).push({ id: c.id, nombre: c.nombre, destino: c.destino, imagenEscritorio: c.imagenEscritorio, imagenMovil: c.imagenMovil, inicio: c.inicio.toISOString(), fin: c.fin.toISOString() });
  }
  // Solo se cambia el orden inicial; las actualizaciones periódicas son
  // estables para que un espacio fuera de pantalla no rote por una recarga.
  if (aleatorizar) for (const lista of Object.values(anuncios)) {
    if (lista && lista.length > 1) { const comienzo = Math.floor(Math.random() * lista.length); lista.push(...lista.splice(0, comienzo)); }
  }
  return anuncios;
}

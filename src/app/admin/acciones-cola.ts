"use server";

import { revalidatePath } from "next/cache";
import { requerirPermiso } from "@/lib/admin/auth";
import { LIGAS_API_FOOTBALL } from "@/lib/sports-data/api-football/config";
import {
  cancelarPendientes,
  encolarLote,
  procesarCola,
} from "@/lib/sports-data/api-football/cola";
import type { ModoSincronizacion } from "@/lib/sports-data/api-football/sincronizador";

const MODOS_POR_COMPETICION = ["recuperar", "prueba", "detalles", "jugadores", "historico"];

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

export async function encolarDesdePanel(formData: FormData) {
  await requerirPermiso("integracion.ejecutar");

  const modo = texto(formData, "modo") as ModoSincronizacion;
  const temporada = Number(texto(formData, "temporada")) || undefined;
  // Los modos que dependen de una liga se dividen en un trabajo por
  // competicion; esa granularidad es la que permite reintentar solo lo que
  // fallo.
  const ligaIds = MODOS_POR_COMPETICION.includes(modo)
    ? LIGAS_API_FOOTBALL.map((liga) => liga.id)
    : undefined;

  await encolarLote({
    modo,
    ligaIds,
    temporada,
    forzar: formData.get("forzar") === "on",
  });

  revalidatePath("/admin/integracion");
}

/**
 * Procesa unos pocos trabajos desde el panel.
 *
 * El limite es bajo a proposito: una Server Action sigue siendo una peticion
 * HTTP y no conviene sostenerla mucho. El trabajo sostenido lo hace el timer que
 * ejecuta scripts/procesar-cola.mjs.
 */
export async function procesarColaDesdePanel() {
  await requerirPermiso("integracion.ejecutar");
  await procesarCola({ maxTrabajos: 2 });
  revalidatePath("/admin/integracion");
}

export async function cancelarColaDesdePanel(formData: FormData) {
  await requerirPermiso("integracion.ejecutar");
  const lote = texto(formData, "lote");
  await cancelarPendientes(lote || undefined);
  revalidatePath("/admin/integracion");
}

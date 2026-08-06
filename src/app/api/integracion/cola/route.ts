import { autorizadoOperativo } from "@/lib/admin/autorizacion-operativa";
import { LIGAS_API_FOOTBALL } from "@/lib/sports-data/api-football/config";
import {
  cancelarPendientes,
  encolarLote,
  obtenerEstadoCola,
  procesarCola,
} from "@/lib/sports-data/api-football/cola";
import type { ModoSincronizacion } from "@/lib/sports-data/api-football/sincronizador";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODOS: ModoSincronizacion[] = [
  "recuperar", "prueba", "diaria", "en-vivo", "catalogo", "selecciones",
  "planteles", "internacional", "detalles", "jugadores", "historico", "paraguay",
];

function modoValido(valor: unknown): valor is ModoSincronizacion {
  return typeof valor === "string" && (MODOS as string[]).includes(valor);
}

export async function GET(request: Request) {
  if (!(await autorizadoOperativo(request, "integracion.ejecutar"))) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }
  return Response.json(await obtenerEstadoCola(), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

/**
 * Encola o procesa, segun la accion.
 *
 * Encolar responde de inmediato: el trabajo largo lo hace el worker, no la
 * peticion. Asi una recuperacion de varias competiciones no depende de que el
 * navegador mantenga la conexion abierta.
 */
export async function POST(request: Request) {
  if (!(await autorizadoOperativo(request, "integracion.ejecutar"))) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }

  const cuerpo = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const accion = typeof cuerpo.accion === "string" ? cuerpo.accion : "encolar";

  try {
    if (accion === "procesar") {
      const max = typeof cuerpo.maxTrabajos === "number" ? Math.min(cuerpo.maxTrabajos, 20) : 5;
      return Response.json(await procesarCola({ maxTrabajos: max }));
    }

    if (accion === "cancelar") {
      const lote = typeof cuerpo.lote === "string" ? cuerpo.lote : undefined;
      return Response.json({ cancelados: await cancelarPendientes(lote) });
    }

    if (!modoValido(cuerpo.modo)) {
      return Response.json({ error: "Modo de sincronizacion invalido." }, { status: 400 });
    }

    // Cuando no se indican ligas y el modo depende de una, se encola una por
    // competicion configurada: esa division es el checkpoint.
    const ligasPedidas = Array.isArray(cuerpo.ligaIds)
      ? cuerpo.ligaIds.filter((valor): valor is number => typeof valor === "number")
      : undefined;
    const porCompeticion = ["recuperar", "prueba", "detalles", "jugadores", "historico"].includes(cuerpo.modo);
    const ligaIds = ligasPedidas?.length
      ? ligasPedidas
      : porCompeticion
        ? LIGAS_API_FOOTBALL.map((liga) => liga.id)
        : undefined;

    const resultado = await encolarLote({
      modo: cuerpo.modo,
      ligaIds,
      temporada: typeof cuerpo.temporada === "number" ? cuerpo.temporada : undefined,
      forzar: cuerpo.forzar === true,
    });

    return Response.json(resultado, { status: 202 });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "No se pudo operar sobre la cola.";
    return Response.json({ error: mensaje }, { status: 503 });
  }
}

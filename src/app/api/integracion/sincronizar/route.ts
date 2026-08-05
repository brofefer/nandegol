import { timingSafeEqual } from "node:crypto";
import { obtenerSesionAdmin } from "@/lib/admin/auth";
import { CONFIGURACION_API_FOOTBALL } from "@/lib/sports-data/api-football/config";
import {
  sincronizarApiFootball,
  type ModoSincronizacion,
} from "@/lib/sports-data/api-football/sincronizador";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function autorizado(request: Request) {
  const esperado = CONFIGURACION_API_FOOTBALL.secretoSincronizacion;
  const recibido = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const bearerValido = esperado.length >= 16
    && recibido.length === esperado.length
    && timingSafeEqual(Buffer.from(recibido), Buffer.from(esperado));
  if (bearerValido) return true;

  // El programador del servidor continúa usando Bearer. Un administrador con
  // sesión válida puede sincronizar desde el panel sin conocer ese secreto.
  return Boolean(await obtenerSesionAdmin());
}

function modoValido(valor: unknown): valor is ModoSincronizacion {
  return valor === "recuperar" || valor === "prueba" || valor === "diaria" || valor === "en-vivo" || valor === "catalogo" || valor === "selecciones" || valor === "planteles" || valor === "internacional" || valor === "detalles" || valor === "jugadores" || valor === "historico" || valor === "paraguay";
}

export async function POST(request: Request) {
  if (!(await autorizado(request))) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const cuerpo = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const modo = modoValido(cuerpo.modo) ? cuerpo.modo : "prueba";
    const ligaId = typeof cuerpo.ligaId === "number" ? cuerpo.ligaId : undefined;
    const temporada = typeof cuerpo.temporada === "number" ? cuerpo.temporada : undefined;
    const resultado = await sincronizarApiFootball({
      modo,
      ligaId,
      temporada,
      forzar: cuerpo.forzar === true,
    });
    return Response.json(resultado, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "No se pudo sincronizar.";
    return Response.json({ error: mensaje }, { status: 503 });
  }
}

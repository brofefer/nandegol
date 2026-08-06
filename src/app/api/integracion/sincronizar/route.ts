import { autorizadoOperativo } from "@/lib/admin/autorizacion-operativa";
import {
  sincronizarApiFootball,
  type ModoSincronizacion,
} from "@/lib/sports-data/api-football/sincronizador";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function modoValido(valor: unknown): valor is ModoSincronizacion {
  return valor === "recuperar" || valor === "prueba" || valor === "diaria" || valor === "en-vivo" || valor === "catalogo" || valor === "selecciones" || valor === "planteles" || valor === "internacional" || valor === "detalles" || valor === "jugadores" || valor === "historico" || valor === "paraguay";
}

export async function POST(request: Request) {
  if (!(await autorizadoOperativo(request, "integracion.ejecutar"))) {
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

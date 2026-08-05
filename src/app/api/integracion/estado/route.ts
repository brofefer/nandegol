import { obtenerSesionAdmin } from "@/lib/admin/auth";
import { obtenerResumenIntegracion } from "@/lib/sports-data/api-football/estado";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  // A diferencia de una pagina, aqui no se redirige: un cliente HTTP necesita
  // el codigo de estado, no el HTML del formulario de acceso.
  const sesion = await obtenerSesionAdmin();
  if (!sesion) {
    return Response.json(
      { error: "No autorizado." },
      { status: 401, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }

  const estado = await obtenerResumenIntegracion();
  return Response.json(estado, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

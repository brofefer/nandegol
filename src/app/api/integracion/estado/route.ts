import { obtenerEstadoIntegracion } from "@/lib/sports-data/api-football/estado";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const estado = await obtenerEstadoIntegracion();
  return Response.json(estado, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

import { obtenerJornadaClausuraPortada } from "@/lib/sports-data/base-normalizada";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const marcador = await obtenerJornadaClausuraPortada(2026);
  return Response.json(marcador, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

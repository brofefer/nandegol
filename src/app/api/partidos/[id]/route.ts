import { obtenerDetallePartido } from "@/lib/sports-data/detalle-partido";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detalle = await obtenerDetallePartido(id);
  if (!detalle) return Response.json({ error: "Partido no encontrado." }, { status: 404 });

  return Response.json(detalle, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}

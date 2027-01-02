import { campanasActivas } from "@/lib/publicidad/datos";

export const dynamic = "force-dynamic";
export async function GET() {
  try { return Response.json(await campanasActivas(), { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "No se pudo actualizar la publicidad." }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}

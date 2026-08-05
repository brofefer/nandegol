import {
  obtenerAsistidores,
  obtenerClubes,
  obtenerGoleadores,
  obtenerJugadores,
  obtenerTabla,
} from "@/lib/sports-data/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const consulta = { temporada: 2026, ligaId: 252 };
  const [tabla, goleadores, asistidores, clubes, jugadores] = await Promise.all([
    obtenerTabla(consulta),
    obtenerGoleadores(consulta),
    obtenerAsistidores(consulta),
    obtenerClubes(consulta),
    obtenerJugadores(consulta),
  ]);

  return Response.json(
    {
      tabla: tabla.slice(0, 12),
      goleadores: goleadores.slice(0, 6),
      asistidores: asistidores.slice(0, 6),
      clubes,
      jugadores,
      actualizadoEn: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}

import { SportsSidebar } from "@/components/home/SportsSidebar";
import { obtenerAsistidores, obtenerClubes, obtenerGoleadores, obtenerJugadores, obtenerTabla } from "@/lib/sports-data/provider";

export async function SportsSidebarServer() {
  const clausura2026 = { temporada: 2026, ligaId: 252 };
  const [tabla, goleadores, asistidores, clubes, jugadores] = await Promise.all([
    obtenerTabla(clausura2026),
    obtenerGoleadores(clausura2026),
    obtenerAsistidores(clausura2026),
    obtenerClubes(clausura2026),
    obtenerJugadores(clausura2026),
  ]);

  return (
    <SportsSidebar
      tabla={tabla.slice(0, 12)}
      goleadores={goleadores.slice(0, 6)}
      asistidores={asistidores.slice(0, 6)}
      clubes={clubes}
      jugadores={jugadores}
    />
  );
}

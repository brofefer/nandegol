import { SportsSidebar } from "@/components/home/SportsSidebar";
import { obtenerAsistidores, obtenerClubes, obtenerGoleadores, obtenerJugadores, obtenerPartidosProximos, obtenerTabla } from "@/lib/sports-data/provider";

export async function SportsSidebarServer() {
  const [partidosProximos, tabla, goleadores, asistidores, clubes, jugadores] = await Promise.all([
    obtenerPartidosProximos(),
    obtenerTabla(),
    obtenerGoleadores(),
    obtenerAsistidores(),
    obtenerClubes(),
    obtenerJugadores(),
  ]);

  return (
    <SportsSidebar
      partidosProximos={partidosProximos.slice(0, 5)}
      tabla={tabla.slice(0, 12)}
      goleadores={goleadores.slice(0, 6)}
      asistidores={asistidores.slice(0, 6)}
      clubes={clubes}
      jugadores={jugadores}
    />
  );
}

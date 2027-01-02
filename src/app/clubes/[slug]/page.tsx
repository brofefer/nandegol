import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClubHeader } from "@/components/clubs/ClubHeader";
import { ClubSquad } from "@/components/clubs/ClubSquad";
import { FixtureList } from "@/components/matches/FixtureList";
import { NewsGrid } from "@/components/news/NewsGrid";
import { SiteShell } from "@/components/layout/SiteShell";
import { db } from "@/lib/db";
import { obtenerNoticiasPublicadas } from "@/lib/news";
import { slugify } from "@/lib/slugify";
import { normalizarPartidoPersistido } from "@/lib/sports-data/base-normalizada";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import { escudoEquipo } from "@/lib/sports-data/escudo-equipo";
import type { Club } from "@/types/club";

type Props = { params: Promise<{ slug: string }> };

async function buscarClub(slug: string) {
  const equipos = await db.equipoExterno.findMany({
    where: { pais: "Paraguay", nacional: false },
    include: {
      ajusteEditorial: { include: { entrenador: true } },
      entrenadores: { where: { activo: true }, include: { entrenador: true }, orderBy: { updatedAt: "desc" }, take: 1 },
      plantel: { where: { activo: true }, include: { jugador: true }, orderBy: [{ posicion: "asc" }, { numero: "asc" }] },
    },
  });
  return equipos.find((equipo) => slugify(equipo.nombre) === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const club = await buscarClub((await params).slug);
  const nombre = club ? nombreEquipo(club.externoId, club.nombre) : "Club";
  return { title: nombre, description: `Plantel y partidos de ${nombre} en Ñandegol.` };
}

export default async function ClubPage({ params }: Props) {
  const equipo = await buscarClub((await params).slug);
  if (!equipo) notFound();
  const ajuste = equipo.ajusteEditorial;
  const club: Club = {
    id: equipo.id,
    name: nombreEquipo(equipo.externoId, equipo.nombre),
    slug: slugify(equipo.nombre),
    city: ajuste?.ciudad ?? equipo.ciudad ?? "Paraguay",
    stadium: ajuste?.estadio ?? equipo.estadio ?? "A confirmar",
    coach: ajuste?.sinEntrenador ? "Sin entrenador confirmado" : ajuste?.entrenador?.nombre ?? equipo.entrenadores[0]?.entrenador.nombre ?? "A confirmar",
    logoUrl: escudoEquipo(ajuste?.logoUrl, equipo.logoUrl),
    colors: ["#061d38", "#d4af37"],
    active: equipo.activo,
  };
  const [registros, noticiasPublicadas] = await Promise.all([
    db.partidoExterno.findMany({
      where: { OR: [{ localExternoId: equipo.externoId }, { visitanteExternoId: equipo.externoId }] },
      include: { ajusteEditorial: true }, orderBy: { fechaHora: "desc" }, take: 12,
    }),
    obtenerNoticiasPublicadas(),
  ]);
  const nombreClub = equipo.nombre.toLocaleLowerCase("es");
  const noticiasRelacionadas = noticiasPublicadas.filter((noticia) => [noticia.title, noticia.excerpt, ...noticia.tags].join(" ").toLocaleLowerCase("es").includes(nombreClub)).slice(0, 3);
  const jugadores = equipo.plantel.map((item) => ({ id: item.jugador.id, nombre: item.jugador.nombre, posicion: item.posicion, numero: item.numero, nacionalidad: item.jugador.nacionalidad, fotoUrl: item.jugador.fotoUrl }));

  return (
    <SiteShell>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8">
        <ClubHeader club={club} />
        <section><h2 className="mb-4 text-2xl font-black">Plantel</h2><ClubSquad jugadores={jugadores} /></section>
        <section><h2 className="mb-4 text-2xl font-black">Últimos y próximos partidos</h2><FixtureList matches={registros.map(normalizarPartidoPersistido).reverse()} /></section>
        <section><h2 className="mb-4 text-2xl font-black">Noticias relacionadas</h2><NewsGrid articles={noticiasRelacionadas} /></section>
      </section>
    </SiteShell>
  );
}

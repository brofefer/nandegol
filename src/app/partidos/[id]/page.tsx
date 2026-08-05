import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import { LiveMatchCenter } from "@/components/matches/LiveMatchCenter";
import { obtenerDetallePartido } from "@/lib/sports-data/detalle-partido";

type Parametros = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Parametros): Promise<Metadata> {
  const { id } = await params;
  const detalle = await obtenerDetallePartido(id);
  if (!detalle) return { title: "Partido no encontrado" };
  const partido = detalle.partido;
  const titulo = `${partido.homeTeamName} vs. ${partido.awayTeamName}`;
  return {
    title: titulo,
    description: `Marcador, eventos, alineaciones y estadísticas de ${titulo}.`,
    openGraph: { title: titulo, description: `Seguimiento del partido en Ñandegol.`, type: "article" },
  };
}

export default async function DetallePartidoPage({ params }: Parametros) {
  const { id } = await params;
  const detalle = await obtenerDetallePartido(id);
  if (!detalle) notFound();

  return (
    <SiteShell>
      <LiveMatchCenter initialData={detalle} matchId={id} />
    </SiteShell>
  );
}

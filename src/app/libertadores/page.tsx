import type { Metadata } from "next";
import { InternationalCompetitionPage } from "@/components/competitions/InternationalCompetitionPage";

export const metadata: Metadata = { title: "Copa Libertadores", description: "Partidos y rendimiento de clubes paraguayos en la Copa Libertadores." };

export default async function LibertadoresPage({ searchParams }: { searchParams: Promise<{ temporada?: string }> }) {
  const parametros = await searchParams;
  return <InternationalCompetitionPage ligaId={13} nombre="Copa Libertadores" categoriaNoticias="Libertadores" descripcion="Agenda, resultados y rendimiento de los representantes paraguayos en la máxima competencia continental." temporadaSolicitada={parametros.temporada} />;
}

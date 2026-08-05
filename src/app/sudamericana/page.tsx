import type { Metadata } from "next";
import { InternationalCompetitionPage } from "@/components/competitions/InternationalCompetitionPage";

export const metadata: Metadata = { title: "Copa Sudamericana", description: "Partidos y rendimiento de clubes paraguayos en la Copa Sudamericana." };

export default async function SudamericanaPage({ searchParams }: { searchParams: Promise<{ temporada?: string }> }) {
  const parametros = await searchParams;
  return <InternationalCompetitionPage ligaId={11} nombre="Copa Sudamericana" categoriaNoticias="Sudamericana" descripcion="Fixture, marcadores y desempeño de los equipos paraguayos en la competencia continental." temporadaSolicitada={parametros.temporada} />;
}

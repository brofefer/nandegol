import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import { Card } from "@/components/ui/card";
import { clubById } from "@/data/clubs";
import { players } from "@/data/players";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return players.map((player) => ({ slug: player.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const player = players.find((item) => item.slug === slug);
  return { title: player?.name ?? "Jugador" };
}

export default async function PlayerPage({ params }: Props) {
  const { slug } = await params;
  const player = players.find((item) => item.slug === slug);
  if (!player) notFound();
  return <SiteShell><section className="mx-auto max-w-3xl px-4 py-8"><Card className="p-8"><h1 className="text-4xl font-black">{player.name}</h1><p className="mt-3 text-slate-600">{clubById.get(player.clubId)?.name} · {player.position} · #{player.shirtNumber ?? "-"} · {player.nationality}</p></Card></section></SiteShell>;
}


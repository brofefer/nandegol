import type { Metadata } from "next";
import { connection } from "next/server";
import { ClubCard } from "@/components/clubs/ClubCard";
import { SiteShell } from "@/components/layout/SiteShell";
import { obtenerClubes, obtenerTabla } from "@/lib/sports-data/provider";

export const metadata: Metadata = { title: "Clubes", description: "Clubes de la Copa de Primera paraguaya." };

export default async function ClubesPage() {
  await connection();
  const clubes = await obtenerClubes();
  const tabla = await obtenerTabla();

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-4xl font-black">Clubes</h1>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {clubes.map((club) => <ClubCard key={club.id} club={club} standing={tabla.find((row) => row.clubId === club.id)} />)}
        </div>
      </section>
    </SiteShell>
  );
}


import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { StandingsTable } from "@/components/standings/StandingsTable";
import { obtenerTabla } from "@/lib/sports-data/provider";

export const metadata: Metadata = { title: "Tabla de posiciones", description: "Tabla de posiciones con zonas de copas y descenso." };

export default async function TablaPage() {
  const tabla = await obtenerTabla();

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-4xl font-black">Tabla de posiciones</h1>
        <StandingsTable standings={tabla} />
      </section>
    </SiteShell>
  );
}


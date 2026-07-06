import type { Metadata } from "next";
import { Filter } from "lucide-react";
import { FixtureList } from "@/components/matches/FixtureList";
import { SiteShell } from "@/components/layout/SiteShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { obtenerPartidos } from "@/lib/sports-data/provider";

export const metadata: Metadata = { title: "Partidos", description: "Fixture, resultados y próximos partidos del fútbol paraguayo." };

export default async function PartidosPage() {
  const partidos = await obtenerPartidos();

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="text-4xl font-black">Partidos</h1>
        <div className="my-6 grid gap-3 rounded-lg bg-white p-4 shadow-sm md:grid-cols-4">
          <Input type="date" />
          <Input placeholder="Competición" />
          <Input placeholder="Club" />
          <Button><Filter className="h-4 w-4" />Filtrar</Button>
        </div>
        <FixtureList matches={partidos} />
      </section>
    </SiteShell>
  );
}


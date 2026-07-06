import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { transfers } from "@/data/transfers";

export const metadata: Metadata = { title: "Mercado de pases", description: "Movimientos, rumores y oficiales del fútbol paraguayo." };

const variants: Record<string, "green" | "gold" | "blue" | "red" | "outline"> = { Oficial: "green", Rumor: "gold", Negociación: "blue", Caído: "red", Renovación: "green", Préstamo: "blue", Libre: "outline" };

export default function MercadoPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-4xl font-black">Mercado de pases</h1>
        <div className="grid gap-4">
          {transfers.map((item) => (
            <Card key={item.id} className="grid gap-3 p-5 md:grid-cols-[1fr_auto]">
              <div><h2 className="text-xl font-black">{item.player}</h2><p className="mt-1 text-slate-600">{item.fromClub} → {item.toClub} · {item.type}</p><p className="mt-2 text-sm text-slate-500">{item.date} · Fuente: {item.source}</p></div>
              <Badge variant={variants[item.status]}>{item.status}</Badge>
            </Card>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}


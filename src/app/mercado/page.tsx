import type { Metadata } from "next";
import { RefreshCw } from "lucide-react";
import { MarketMovements } from "@/components/market/MarketMovements";
import { NewsGrid } from "@/components/news/NewsGrid";
import { SiteShell } from "@/components/layout/SiteShell";
import { obtenerNoticiasPublicadas } from "@/lib/news";
import { obtenerDatosMercado } from "@/lib/sports-data/mercado";

export const metadata: Metadata = {
  title: "Mercado de pases",
  description: "Altas, bajas y movimientos oficiales del fútbol paraguayo.",
};

export default async function MercadoPage() {
  const [noticias, mercado] = await Promise.all([
    obtenerNoticiasPublicadas("Mercado de pases"),
    obtenerDatosMercado(),
  ]);

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8 md:py-12">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase text-red-700">Fútbol paraguayo</p>
              <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-5xl">Mercado de pases</h1>
              <p className="mt-3 text-sm text-slate-500">Altas, bajas y movimientos de clubes paraguayos.</p>
            </div>
            <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <RefreshCw className="h-4 w-4 text-blue-800" />
              Información de mercado actualizada
            </span>
          </div>
        </header>

        <MarketMovements movements={mercado.movements} clubs={mercado.clubs} />

        {noticias.length > 0 && (
          <section className="mt-12 border-t border-slate-200 pt-8">
            <h2 className="mb-5 text-2xl font-black">Noticias del mercado</h2>
            <NewsGrid articles={noticias} />
          </section>
        )}
      </section>
    </SiteShell>
  );
}

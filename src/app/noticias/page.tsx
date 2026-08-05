import type { Metadata } from "next";
import { Search } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";
import { NewsGrid } from "@/components/news/NewsGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { obtenerNoticiasPublicadas } from "@/lib/news";

export const metadata: Metadata = { title: "Noticias", description: "Todas las noticias del fútbol paraguayo en Ñandegol." };

function normalizar(valor: string) {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

export default async function NoticiasPage({ searchParams }: { searchParams: Promise<{ buscar?: string }> }) {
  const buscar = (await searchParams).buscar?.trim() ?? "";
  const noticias = await obtenerNoticiasPublicadas();
  const termino = normalizar(buscar);
  const resultados = termino ? noticias.filter((noticia) => normalizar([noticia.title, noticia.excerpt, noticia.category, ...noticia.tags].join(" ")).includes(termino)) : noticias;

  return (
    <SiteShell>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><h1 className="text-4xl font-black">Noticias</h1>{buscar && <p className="mt-2 text-sm text-slate-500">{resultados.length} resultados para “{buscar}”</p>}</div>
          <form method="get" className="flex w-full max-w-md gap-2"><Input name="buscar" defaultValue={buscar} placeholder="Buscar por título, club o categoría" /><Button type="submit" size="icon" aria-label="Buscar"><Search className="h-4 w-4" /></Button></form>
        </div>
        <NewsGrid articles={resultados} busqueda={buscar || undefined} />
      </section>
    </SiteShell>
  );
}

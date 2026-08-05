import { NewsGrid } from "@/components/news/NewsGrid";
import { SiteShell } from "@/components/layout/SiteShell";
import { obtenerNoticiasPublicadas } from "@/lib/news";

export async function CategoryNewsPage({ titulo, categoria, descripcion }: { titulo: string; categoria: string; descripcion: string }) {
  const noticias = await obtenerNoticiasPublicadas(categoria);
  return (
    <SiteShell>
      <section className="border-b border-slate-200 bg-white">
        <header className="mx-auto max-w-7xl px-4 py-9">
          <p className="text-xs font-bold uppercase text-red-700">Actualidad</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">{titulo}</h1>
          <p className="mt-3 max-w-2xl text-slate-500">{descripcion}</p>
        </header>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-8">
        <NewsGrid articles={noticias} />
      </section>
    </SiteShell>
  );
}

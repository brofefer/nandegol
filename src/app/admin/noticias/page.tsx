import { CalendarClock, ChevronDown, Pencil } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { EliminarNoticiaButton } from "@/components/admin/EliminarNoticiaButton";
import { NewsEditor } from "@/components/admin/NewsEditor";
import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { activarNoticiasProgramadas } from "@/lib/news";
import { formatearFechaHoraParaguay } from "@/lib/fecha-hora";

function fechaProgramada(fecha: Date | null) {
  return fecha ? formatearFechaHoraParaguay(fecha) : "";
}

export default async function AdminNoticiasPage() {
  await activarNoticiasProgramadas();
  const noticias = await db.noticia.findMany({ orderBy: [{ createdAt: "desc" }] });

  return (
    <AdminLayout title="Administración de noticias">
      <div className="grid gap-8">
        <NewsEditor />
        <section>
          <div className="mb-4"><p className="text-xs font-bold uppercase text-slate-400">{noticias.length} registros</p><h2 className="mt-1 text-xl font-black">Noticias creadas</h2></div>
          <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">
            {noticias.map((item) => (
              <details key={item.id} className="group px-4 py-1 open:bg-slate-50/60">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 py-4">
                  <div className="min-w-52 flex-1"><p className="font-black text-slate-950">{item.titulo}</p><p className="mt-1 text-xs text-slate-500">{item.categoria} · /noticias/{item.slug}</p></div>
                  {item.estado === "PROGRAMADO" && <span className="flex items-center gap-1 text-xs font-bold text-amber-700"><CalendarClock className="h-4 w-4" />{fechaProgramada(item.publicarEn)}</span>}
                  {item.ultimaHora && <Badge variant="red">Última hora</Badge>}
                  {item.destacada && <Badge variant="gold">Destacada</Badge>}
                  <Badge variant={item.estado === "PUBLICADO" ? "green" : item.estado === "PROGRAMADO" ? "gold" : "outline"}>{item.estado}</Badge>
                  <Pencil className="h-4 w-4 text-slate-400" /><ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" />
                </summary>
                <NewsEditor noticia={item} integrado />
                <div className="flex justify-end pb-5"><EliminarNoticiaButton noticiaId={item.id} titulo={item.titulo} /></div>
              </details>
            ))}
            {noticias.length === 0 && <p className="py-12 text-center text-slate-500">Todavía no hay noticias creadas.</p>}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

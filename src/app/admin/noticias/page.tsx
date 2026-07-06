import { AdminLayout } from "@/components/admin/AdminLayout";
import { NewsEditor } from "@/components/admin/NewsEditor";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { db } from "@/lib/db";

export default async function AdminNoticiasPage() {
  const noticias = await db.noticia.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <AdminLayout title="Administración de noticias">
      <div className="grid gap-6">
        <NewsEditor />
        <Card className="p-5">
          <h2 className="mb-4 text-xl font-black">Listado de noticias</h2>
          <div className="grid gap-3">
            {noticias.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 p-3">
                <span className="font-bold">{item.titulo}</span>
                <div className="flex gap-2">
                  <Badge variant={item.destacada ? "gold" : "outline"}>{item.destacada ? "Destacada" : "Normal"}</Badge>
                  <Badge variant={item.ultimaHora ? "red" : "blue"}>{item.ultimaHora ? "Última hora" : item.estado}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}


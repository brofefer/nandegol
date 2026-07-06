import { AdminLayout } from "@/components/admin/AdminLayout";
import { MatchEditor } from "@/components/admin/MatchEditor";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { obtenerCatalogosAdmin } from "@/lib/admin-data/catalogos";

export default async function AdminPartidosPage() {
  const { partidos } = await obtenerCatalogosAdmin();

  return (
    <AdminLayout title="Administración de partidos">
      <div className="grid gap-6">
        <MatchEditor partidos={partidos} />
        <section>
          <h2 className="mb-4 text-xl font-black">Partidos cargados</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {partidos.map((partido) => (
              <Card key={partido.id} className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <strong>Fecha {partido.fechaNumero}</strong>
                  <Badge variant={partido.estado === "FINALIZADO" ? "blue" : partido.estado === "EN_VIVO" ? "green" : "outline"}>{partido.estado}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 text-lg font-black">
                  <span>{partido.local.nombre}</span>
                  <span>{partido.golesLocal ?? "-"} - {partido.golesVisitante ?? "-"}</span>
                  <span>{partido.visitante.nombre}</span>
                </div>
                <p className="mt-3 text-sm text-slate-500">{partido.dia} · {partido.hora} · {partido.estadio}</p>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}


import { AdminLayout } from "@/components/admin/AdminLayout";
import { FixtureEditor } from "@/components/admin/FixtureEditor";
import { Card } from "@/components/ui/card";
import { obtenerCatalogosAdmin } from "@/lib/admin-data/catalogos";

export default async function AdminFixturePage() {
  const { clubes, competiciones, partidos } = await obtenerCatalogosAdmin();

  return (
    <AdminLayout title="Administración de fixture">
      <div className="grid gap-6">
        <FixtureEditor clubes={clubes} competiciones={competiciones} />
        <Card className="p-5">
          <h2 className="mb-4 text-xl font-black">Fixture cargado desde BD</h2>
          <div className="grid gap-3">
            {partidos.map((partido) => (
              <div key={partido.id} className="rounded-md border border-slate-200 p-3 text-sm">
                <strong>{partido.competicion.nombre} · Fecha {partido.fechaNumero}</strong>
                <p className="mt-1">{partido.local.nombre} vs {partido.visitante.nombre} · {partido.dia} {partido.hora} · {partido.estadio} · {partido.estado}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}


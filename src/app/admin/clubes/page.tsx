import { crearClub } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";

export default async function AdminClubesPage() {
  const clubes = await db.club.findMany({ orderBy: { nombre: "asc" } });

  return (
    <AdminLayout title="Administración de clubes">
      <div className="grid gap-6">
        <Card className="p-5">
          <form action={crearClub} className="grid gap-4 md:grid-cols-3">
            <Field label="Nombre"><Input name="nombre" required /></Field>
            <Field label="Slug"><Input name="slug" placeholder="se-genera-si-se-deja-vacio" /></Field>
            <Field label="Ciudad"><Input name="ciudad" required /></Field>
            <Field label="Estadio"><Input name="estadio" required /></Field>
            <Field label="Entrenador"><Input name="entrenador" required /></Field>
            <Field label="Escudo / logo URL"><Input name="logoUrl" /></Field>
            <Field label="Color primario"><Input name="colorPrimario" type="color" defaultValue="#061d38" /></Field>
            <Field label="Color secundario"><Input name="colorSecundario" type="color" defaultValue="#d4af37" /></Field>
            <label className="flex items-center gap-2 text-sm font-bold"><input name="activo" type="checkbox" defaultChecked /> Activo</label>
            <div className="md:col-span-3"><Button type="submit">Crear club</Button></div>
          </form>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-xl font-black">Clubes registrados</h2>
          <div className="grid gap-2">
            {clubes.map((club) => <div key={club.id} className="rounded-md border border-slate-200 p-3 text-sm"><strong>{club.nombre}</strong> · {club.ciudad} · {club.estadio}</div>)}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}


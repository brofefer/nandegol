import { crearJugador } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { posicionesJugador } from "@/lib/admin-data/opciones";
import { obtenerCatalogosAdmin } from "@/lib/admin-data/catalogos";

export default async function AdminJugadoresPage() {
  const { clubes, jugadores } = await obtenerCatalogosAdmin();

  return (
    <AdminLayout title="Administración de jugadores">
      <div className="grid gap-6">
        <Card className="p-5">
          <form action={crearJugador} className="grid gap-4 md:grid-cols-3">
            <Field label="Nombre"><Input name="nombre" required /></Field>
            <Field label="Slug"><Input name="slug" placeholder="se-genera-si-se-deja-vacio" /></Field>
            <Field label="Club">
              <select name="clubId" required className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
              </select>
            </Field>
            <Field label="Posición">
              <select name="posicion" required className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                {posicionesJugador.map((posicion) => <option key={posicion.valor} value={posicion.valor}>{posicion.etiqueta}</option>)}
              </select>
            </Field>
            <Field label="Nacionalidad"><Input name="nacionalidad" required defaultValue="Paraguaya" /></Field>
            <Field label="Fecha de nacimiento"><Input name="fechaNacimiento" type="date" /></Field>
            <Field label="Número"><Input name="numeroCamiseta" type="number" min="1" /></Field>
            <Field label="Foto"><Input name="fotoUrl" /></Field>
            <label className="flex items-center gap-2 text-sm font-bold"><input name="activo" type="checkbox" defaultChecked /> Activo</label>
            <div className="md:col-span-3"><Button type="submit">Registrar jugador</Button></div>
          </form>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 text-xl font-black">Jugadores</h2>
          <div className="grid gap-2">
            {jugadores.map((jugador) => <div key={jugador.id} className="rounded-md border border-slate-200 p-3 text-sm"><strong>{jugador.nombre}</strong> · {jugador.club.nombre} · {jugador.posicion}</div>)}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}


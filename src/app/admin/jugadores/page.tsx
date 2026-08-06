import { actualizarJugador, crearJugador, eliminarJugador } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { EliminarRegistroButton } from "@/components/admin/EliminarRegistroButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { requerirPermiso } from "@/lib/admin/auth";
import { obtenerCatalogosAdmin } from "@/lib/admin-data/catalogos";
import { posicionesJugador } from "@/lib/admin-data/opciones";

export const dynamic = "force-dynamic";

export default async function AdminJugadoresPage() {
  await requerirPermiso("jugadores.crear");
  const { clubes, jugadores } = await obtenerCatalogosAdmin();

  return (
    <AdminLayout title="Jugadores del catálogo local">
      <div className="grid gap-6">
        <Card className="p-5">
          <h2 className="mb-4 text-xl font-black">Registrar jugador</h2>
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
          <h2 className="mb-1 text-xl font-black">Jugadores cargados</h2>
          <p className="mb-4 text-sm text-slate-600">{jugadores.length} registro(s) en el catálogo local.</p>
          <div className="grid gap-2">
            {jugadores.map((jugador) => (
              <details key={jugador.id} className="rounded-md border border-slate-200">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <span>
                    <strong>{jugador.nombre}</strong> · {jugador.club.nombre} · {jugador.posicion}
                    {!jugador.activo && <span className="ml-2 text-xs font-bold text-amber-700">inactivo</span>}
                  </span>
                  <span className="text-xs font-bold text-blue-700">Editar</span>
                </summary>
                <div className="border-t border-slate-100 p-3">
                  <form action={actualizarJugador} className="grid gap-3 md:grid-cols-3">
                    <input type="hidden" name="jugadorId" value={jugador.id} />
                    <Field label="Nombre"><Input name="nombre" defaultValue={jugador.nombre} required /></Field>
                    <Field label="Slug"><Input name="slug" defaultValue={jugador.slug} /></Field>
                    <Field label="Club">
                      <select name="clubId" defaultValue={jugador.clubId} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
                      </select>
                    </Field>
                    <Field label="Posición">
                      <select name="posicion" defaultValue={jugador.posicion} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {posicionesJugador.map((posicion) => <option key={posicion.valor} value={posicion.valor}>{posicion.etiqueta}</option>)}
                      </select>
                    </Field>
                    <Field label="Nacionalidad"><Input name="nacionalidad" defaultValue={jugador.nacionalidad} /></Field>
                    <Field label="Fecha de nacimiento"><Input name="fechaNacimiento" type="date" defaultValue={jugador.fechaNacimiento ?? ""} /></Field>
                    <Field label="Número"><Input name="numeroCamiseta" type="number" min="1" defaultValue={jugador.numeroCamiseta ?? ""} /></Field>
                    <Field label="Foto"><Input name="fotoUrl" defaultValue={jugador.fotoUrl ?? ""} /></Field>
                    <label className="flex items-center gap-2 text-sm font-bold">
                      <input name="activo" type="checkbox" defaultChecked={jugador.activo} /> Activo
                    </label>
                    <div className="md:col-span-3"><Button type="submit" size="sm">Guardar cambios</Button></div>
                  </form>
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <EliminarRegistroButton
                      accion={eliminarJugador}
                      campoId="jugadorId"
                      valorId={jugador.id}
                      descripcion={`al jugador “${jugador.nombre}”`}
                    />
                  </div>
                </div>
              </details>
            ))}
            {jugadores.length === 0 && <p className="text-sm text-slate-500">Todavía no hay jugadores en el catálogo local.</p>}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}

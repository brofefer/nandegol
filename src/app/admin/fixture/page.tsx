import { actualizarPartidoLocal, eliminarPartidoLocal } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { EliminarRegistroButton } from "@/components/admin/EliminarRegistroButton";
import { FixtureEditor } from "@/components/admin/FixtureEditor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { requerirPermiso } from "@/lib/admin/auth";
import { obtenerCatalogosAdmin } from "@/lib/admin-data/catalogos";
import { estadosPartido } from "@/lib/admin-data/opciones";

export const dynamic = "force-dynamic";

export default async function AdminFixturePage() {
  await requerirPermiso("partidos.crear");
  const { clubes, competiciones, partidos } = await obtenerCatalogosAdmin();

  return (
    <AdminLayout title="Fixture local">
      <div className="grid gap-6">
        <FixtureEditor clubes={clubes} competiciones={competiciones} />

        <Card className="p-5">
          <h2 className="mb-1 text-xl font-black">Partidos cargados a mano</h2>
          <p className="mb-4 text-sm text-slate-600">
            {partidos.length} partido(s) del catálogo local. Los partidos importados de API-Football
            se corrigen desde la sección Partidos.
          </p>
          <div className="grid gap-2">
            {partidos.map((partido) => (
              <details key={partido.id} className="rounded-md border border-slate-200">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <span>
                    <strong>{partido.competicion.nombre} · Fecha {partido.fechaNumero}</strong>
                    <span className="block text-slate-600">
                      {partido.local.nombre} vs {partido.visitante.nombre} · {partido.dia} {partido.hora} · {partido.estado}
                    </span>
                  </span>
                  <span className="text-xs font-bold text-blue-700">Editar</span>
                </summary>
                <div className="border-t border-slate-100 p-3">
                  <form action={actualizarPartidoLocal} className="grid gap-3 md:grid-cols-3">
                    <input type="hidden" name="partidoId" value={partido.id} />
                    <Field label="Competición">
                      <select name="competicionId" defaultValue={partido.competicionId} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {competiciones.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
                      </select>
                    </Field>
                    <Field label="Fecha (jornada)"><Input name="fechaNumero" type="number" min="1" defaultValue={partido.fechaNumero} /></Field>
                    <Field label="Estadio"><Input name="estadio" defaultValue={partido.estadio} /></Field>
                    <Field label="Local">
                      <select name="localId" defaultValue={partido.localId} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
                      </select>
                    </Field>
                    <Field label="Visitante">
                      <select name="visitanteId" defaultValue={partido.visitanteId} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
                      </select>
                    </Field>
                    <Field label="Estado">
                      <select name="estado" defaultValue={partido.estado} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {estadosPartido.map((estado) => <option key={estado.valor} value={estado.valor}>{estado.etiqueta}</option>)}
                      </select>
                    </Field>
                    <Field label="Día"><Input name="dia" type="date" defaultValue={partido.dia} /></Field>
                    <Field label="Hora"><Input name="hora" defaultValue={partido.hora} placeholder="20:00" /></Field>
                    <div />
                    <Field label="Goles local"><Input name="golesLocal" type="number" min="0" defaultValue={partido.golesLocal ?? ""} /></Field>
                    <Field label="Goles visitante"><Input name="golesVisitante" type="number" min="0" defaultValue={partido.golesVisitante ?? ""} /></Field>
                    <div className="flex items-end"><Button type="submit" size="sm">Guardar cambios</Button></div>
                  </form>
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <EliminarRegistroButton
                      accion={eliminarPartidoLocal}
                      campoId="partidoId"
                      valorId={partido.id}
                      descripcion={`el partido ${partido.local.nombre} vs ${partido.visitante.nombre}`}
                    />
                  </div>
                </div>
              </details>
            ))}
            {partidos.length === 0 && <p className="text-sm text-slate-500">Todavía no hay partidos cargados a mano.</p>}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}

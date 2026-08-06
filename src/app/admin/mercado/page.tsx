import { actualizarTransferencia, crearTransferencia, eliminarTransferencia } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { EliminarRegistroButton } from "@/components/admin/EliminarRegistroButton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { requerirPermiso } from "@/lib/admin/auth";
import { estadosTransferencia } from "@/lib/admin-data/opciones";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminMercadoPage() {
  await requerirPermiso("mercado.crear");
  const [clubes, movimientos] = await Promise.all([
    db.club.findMany({ orderBy: { nombre: "asc" } }),
    db.transferencia.findMany({ include: { clubOrigen: true, clubDestino: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <AdminLayout title="Mercado de pases local">
      <div className="grid gap-6">
        <Card className="p-5">
          <h2 className="mb-4 text-xl font-black">Cargar movimiento</h2>
          <form action={crearTransferencia} className="grid gap-4 md:grid-cols-3">
            <Field label="Jugador"><Input name="jugadorNombre" required /></Field>
            <Field label="Club origen">
              <select name="clubOrigenId" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                <option value="">Agente libre / sin club</option>
                {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
              </select>
            </Field>
            <Field label="Club destino">
              <select name="clubDestinoId" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                <option value="">Sin destino definido</option>
                {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
              </select>
            </Field>
            <Field label="Tipo"><Input name="tipo" required placeholder="Préstamo, compra, renovación..." /></Field>
            <Field label="Estado">
              <select name="estado" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                {estadosTransferencia.map((estado) => <option key={estado.valor} value={estado.valor}>{estado.etiqueta}</option>)}
              </select>
            </Field>
            <Field label="Fecha"><Input name="fecha" type="date" required /></Field>
            <Field label="Fuente"><Input name="fuente" required /></Field>
            <div className="md:col-span-3"><Button type="submit">Cargar movimiento</Button></div>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="mb-1 text-xl font-black">Movimientos cargados a mano</h2>
          <p className="mb-4 text-sm text-slate-600">
            {movimientos.length} movimiento(s) del catálogo local. Las transferencias importadas de
            API-Football se ven en la sección pública de Mercado.
          </p>
          <div className="grid gap-2">
            {movimientos.map((item) => (
              <details key={item.id} className="rounded-md border border-slate-200">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <span>
                    <strong>{item.jugadorNombre}</strong> · {item.clubOrigen?.nombre ?? "Libre"} → {item.clubDestino?.nombre ?? "Sin destino"}
                    <span className="block text-slate-600">{item.tipo} · {item.estado} · {item.fecha}</span>
                  </span>
                  <span className="text-xs font-bold text-blue-700">Editar</span>
                </summary>
                <div className="border-t border-slate-100 p-3">
                  <form action={actualizarTransferencia} className="grid gap-3 md:grid-cols-3">
                    <input type="hidden" name="transferenciaId" value={item.id} />
                    <Field label="Jugador"><Input name="jugadorNombre" defaultValue={item.jugadorNombre} required /></Field>
                    <Field label="Club origen">
                      <select name="clubOrigenId" defaultValue={item.clubOrigenId ?? ""} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        <option value="">Agente libre / sin club</option>
                        {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
                      </select>
                    </Field>
                    <Field label="Club destino">
                      <select name="clubDestinoId" defaultValue={item.clubDestinoId ?? ""} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        <option value="">Sin destino definido</option>
                        {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
                      </select>
                    </Field>
                    <Field label="Tipo"><Input name="tipo" defaultValue={item.tipo} required /></Field>
                    <Field label="Estado">
                      <select name="estado" defaultValue={item.estado} className="h-10 rounded-md border border-slate-200 px-3 text-sm">
                        {estadosTransferencia.map((estado) => <option key={estado.valor} value={estado.valor}>{estado.etiqueta}</option>)}
                      </select>
                    </Field>
                    <Field label="Fecha"><Input name="fecha" type="date" defaultValue={item.fecha} required /></Field>
                    <Field label="Fuente"><Input name="fuente" defaultValue={item.fuente} required /></Field>
                    <div className="flex items-end md:col-span-2"><Button type="submit" size="sm">Guardar cambios</Button></div>
                  </form>
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <EliminarRegistroButton
                      accion={eliminarTransferencia}
                      campoId="transferenciaId"
                      valorId={item.id}
                      descripcion={`el movimiento de “${item.jugadorNombre}”`}
                    />
                  </div>
                </div>
              </details>
            ))}
            {movimientos.length === 0 && <p className="text-sm text-slate-500">Todavía no hay movimientos cargados a mano.</p>}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}

import { crearTransferencia } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { estadosTransferencia } from "@/lib/admin-data/opciones";
import { db } from "@/lib/db";

export default async function AdminMercadoPage() {
  const [clubes, movimientos] = await Promise.all([
    db.club.findMany({ orderBy: { nombre: "asc" } }),
    db.transferencia.findMany({ include: { clubOrigen: true, clubDestino: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <AdminLayout title="Administración de mercado">
      <div className="grid gap-6">
        <Card className="p-5">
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
          <h2 className="mb-4 text-xl font-black">Movimientos</h2>
          {movimientos.map((item) => <p key={item.id} className="border-b border-slate-100 py-2 text-sm"><strong>{item.jugadorNombre}</strong> · {item.clubOrigen?.nombre ?? "Libre"} → {item.clubDestino?.nombre ?? "Sin destino"} · {item.estado}</p>)}
        </Card>
      </div>
    </AdminLayout>
  );
}


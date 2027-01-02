import Image from "next/image";
import { Filter, RotateCcw, Save, Shield } from "lucide-react";
import { actualizarEquipoImportado, restablecerEquipoImportado } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { db } from "@/lib/db";
import { obtenerEstadiosParaguayos } from "@/lib/admin-data/estadios";
import { EstadioSelect } from "@/components/admin/EstadioSelect";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import { escudoEquipo } from "@/lib/sports-data/escudo-equipo";

export default async function AdminClubesPage({ searchParams }: { searchParams: Promise<{ buscar?: string }> }) {
  const buscar = (await searchParams).buscar?.trim() ?? "";
  const [equipos, entrenadores, estadios] = await Promise.all([
    db.equipoExterno.findMany({
      where: { pais: "Paraguay", nacional: false, ...(buscar ? { nombre: { contains: buscar } } : {}) },
      include: {
        ajusteEditorial: { include: { entrenador: true } },
        entrenadores: { where: { activo: true }, include: { entrenador: true }, orderBy: { updatedAt: "desc" }, take: 1 },
      },
      orderBy: { nombre: "asc" },
      take: buscar ? 100 : 36,
    }),
    db.entrenadorExterno.findMany({ orderBy: { nombre: "asc" } }),
    obtenerEstadiosParaguayos(),
  ]);

  return (
    <AdminLayout title="Clubes y cuerpos técnicos">
      <form className="mb-6 flex gap-2 border-y border-slate-200 bg-white py-4 sm:px-4">
        <Input name="buscar" defaultValue={buscar} placeholder="Buscar club paraguayo" className="max-w-md" />
        <Button type="submit"><Filter className="h-4 w-4" />Buscar</Button>
      </form>
      <div className="grid gap-3 lg:grid-cols-2">
        {equipos.map((equipo) => {
          const ajuste = equipo.ajusteEditorial;
          const logoVisible = escudoEquipo(ajuste?.logoUrl, equipo.logoUrl);
          const tecnicoApi = equipo.entrenadores[0]?.entrenador;
          const tecnicoVisible = ajuste?.sinEntrenador ? "Sin entrenador confirmado" : ajuste?.entrenador?.nombre ?? tecnicoApi?.nombre ?? "A confirmar";
          const estadioVisible = ajuste?.estadio ?? equipo.estadio ?? "";
          const estadioIdActual = ajuste?.estadioExternoId ?? equipo.estadioId;
          const estadioEnCatalogo = estadios.some((estadio) => estadio.externoId === estadioIdActual);
          const valorEstadio = estadioEnCatalogo ? String(estadioIdActual) : estadioVisible ? "MANTENER_ACTUAL" : "";
          return (
            <Card key={equipo.id} className="overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                {logoVisible ? <Image src={logoVisible} alt="" width={52} height={52} className="h-12 w-12 object-contain" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100"><Shield className="h-6 w-6 text-slate-400" /></span>}
                <div className="min-w-0 flex-1"><h2 className="truncate font-black text-slate-950">{nombreEquipo(equipo.externoId, equipo.nombre)}</h2><p className="mt-1 text-sm text-slate-500">DT: {tecnicoVisible}</p></div>
                <Badge variant={ajuste ? "gold" : "outline"}>{ajuste ? "Corregido" : "API"}</Badge>
              </div>
              <details className="border-t border-slate-100 bg-slate-50/60">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-slate-700">Editar escudo, técnico, estadio o ciudad</summary>
                <form action={actualizarEquipoImportado} className="grid gap-4 border-t border-slate-200 p-4 sm:grid-cols-2">
                  <input type="hidden" name="equipoId" value={equipo.id} />
                  <div className="sm:col-span-2">
                    <Field label="Escudo del club">
                      <Input name="archivoEscudo" type="file" accept="image/png,image/jpeg,image/webp,image/avif" />
                    </Field>
                    <p className="mt-1 text-xs text-slate-500">PNG, JPG, WebP o AVIF. Máximo 2 MB; se recomienda fondo transparente.</p>
                  </div>
                  <div className="sm:col-span-2"><Field label="Director técnico">
                    <select name="entrenadorExternoId" defaultValue={ajuste?.sinEntrenador ? "SIN_ENTRENADOR" : ajuste?.entrenadorExternoId ?? tecnicoApi?.id ?? ""} className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                      <option value="">A confirmar</option><option value="SIN_ENTRENADOR">Sin entrenador confirmado</option>
                      {entrenadores.map((tecnico) => <option key={tecnico.id} value={tecnico.id}>{tecnico.nombre} · {tecnico.nacionalidad ?? "Sin nacionalidad"}</option>)}
                    </select>
                  </Field></div>
                  <div className="sm:col-span-2"><Field label="Estadio paraguayo">
                    <EstadioSelect estadios={estadios} valorInicial={valorEstadio} nombreActual={estadioVisible} />
                  </Field></div>
                  <div className="sm:col-span-2"><Field label="Motivo"><Textarea name="motivo" minLength={5} defaultValue={ajuste?.motivo ?? ""} required /></Field></div>
                  <div className="sm:col-span-2"><Button type="submit"><Save className="h-4 w-4" />Guardar ajuste</Button></div>
                </form>
                {ajuste && <form action={restablecerEquipoImportado} className="px-4 pb-4"><input type="hidden" name="equipoId" value={equipo.id} /><Button type="submit" variant="outline"><RotateCcw className="h-4 w-4" />Restablecer API</Button></form>}
              </details>
            </Card>
          );
        })}
      </div>
    </AdminLayout>
  );
}

import { BarChart3, CalendarCheck, CheckCircle2, Goal, Newspaper, Shield, Users } from "lucide-react";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { obtenerResumenAdminDesdeBD } from "@/lib/admin-data/catalogos";
import Link from "next/link";

export default async function AdminPage() {
  const resumen = await obtenerResumenAdminDesdeBD();

  return (
    <AdminLayout title="Dashboard administrativo">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AdminCard title="Noticias publicadas" value={resumen.noticiasPublicadas} icon={Newspaper} />
        <AdminCard title="Partidos cargados" value={resumen.partidosCargados} icon={CalendarCheck} tone="blue" />
        <AdminCard title="Partidos pendientes" value={resumen.partidosPendientes} icon={BarChart3} tone="gold" />
        <AdminCard title="Partidos finalizados" value={resumen.partidosFinalizados} icon={CheckCircle2} tone="green" />
        <AdminCard title="Clubes registrados" value={resumen.clubesRegistrados} icon={Shield} tone="blue" />
        <AdminCard title="Jugadores registrados" value={resumen.jugadoresRegistrados} icon={Users} tone="green" />
        <AdminCard title="Goles cargados" value={resumen.golesCargados} icon={Goal} />
        <AdminCard title="Correcciones activas" value={resumen.ajustesActivos} icon={BarChart3} tone="gold" />
      </div>
      <Card className="mt-6 p-5">
        <h2 className="text-xl font-black">Accesos rápidos</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[['Crear noticia','/admin/noticias'],['Corregir partido','/admin/partidos'],['Gestionar técnicos','/admin/clubes'],['Sincronizar API','/admin/integracion'],['Ver tabla','/admin/tabla']].map(([item, href]) => <Button key={item} asChild variant="outline"><Link href={href}>{item}</Link></Button>)}
        </div>
      </Card>
      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-slate-200 p-5"><h2 className="text-xl font-black">Actividad editorial</h2><p className="mt-1 text-sm text-slate-500">Historial de correcciones aplicadas sobre los datos del proveedor.</p></div>
        <div className="divide-y divide-slate-100">
          {resumen.ultimosCambios.map((cambio) => <div key={cambio.id} className="flex flex-col gap-1 px-5 py-3 text-sm md:flex-row md:items-center md:justify-between"><span><strong>{cambio.usuario.nombre}</strong> · {cambio.accion.replaceAll('_',' ')}</span><span className="text-xs text-slate-400">{cambio.createdAt.toLocaleString('es-PY')}</span></div>)}
          {resumen.ultimosCambios.length === 0 && <p className="p-5 text-sm text-slate-500">Todavía no hay correcciones manuales.</p>}
        </div>
      </Card>
    </AdminLayout>
  );
}

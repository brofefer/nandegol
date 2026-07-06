import { BarChart3, CalendarCheck, CheckCircle2, Goal, Newspaper, Shield, Users } from "lucide-react";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { obtenerResumenAdminDesdeBD } from "@/lib/admin-data/catalogos";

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
        <AdminCard title="Asistencias cargadas" value={resumen.asistenciasCargadas} icon={BarChart3} tone="gold" />
      </div>
      <Card className="mt-6 p-5">
        <h2 className="text-xl font-black">Accesos rápidos</h2>
        <div className="mt-4 flex flex-wrap gap-2">{["Crear noticia", "Actualizar partido", "Cargar fixture", "Ver tabla", "Cargar estadísticas", "Registrar jugador", "Registrar club"].map((item) => <Button key={item} variant="outline">{item}</Button>)}</div>
      </Card>
      <Card className="mt-6 p-5"><h2 className="text-xl font-black">Últimas actualizaciones</h2><p className="mt-2 text-slate-600">Estructura preparada para auditoría, historial de cambios y roles: Administrador, Editor, Periodista y Cargador de estadísticas.</p></Card>
    </AdminLayout>
  );
}


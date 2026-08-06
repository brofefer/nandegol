import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requerirAdmin } from "@/lib/admin/auth";

export async function AdminLayout({ title, children }: { title: string; children: React.ReactNode }) {
  // Se resuelve el usuario una sola vez y se reparte, para que la cabecera y la
  // navegacion no consulten la sesion por separado.
  const usuario = await requerirAdmin();

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <AdminSidebar rol={usuario.rol} />
      <div className="min-w-0 flex-1">
        <AdminHeader title={title} nombre={usuario.nombre} rol={usuario.rol} />
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </div>
    </div>
  );
}

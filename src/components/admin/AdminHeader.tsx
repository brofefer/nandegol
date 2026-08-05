import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { salirDelPanel } from "@/app/acceso-nandegol/actions";
import { AdminMobileMenu } from "@/components/admin/AdminMobileMenu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { obtenerSesionAdmin } from "@/lib/admin/auth";

export async function AdminHeader({ title }: { title: string }) {
  const sesion = await obtenerSesionAdmin();
  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AdminMobileMenu />
          <div>
          <Badge variant="green">Sesión protegida</Badge>
          <h1 className="mt-2 text-2xl font-black text-slate-950">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-right text-xs text-slate-500 md:block"><strong className="block text-slate-800">{sesion?.usuario.nombre}</strong>{sesion?.usuario.rol}</span>
          <Button asChild variant="outline" size="icon"><Link href="/" aria-label="Ver sitio"><ShieldCheck className="h-4 w-4" /></Link></Button>
          <form action={salirDelPanel}><Button type="submit" variant="outline" size="icon" aria-label="Cerrar sesión"><LogOut className="h-4 w-4" /></Button></form>
        </div>
      </div>
    </header>
  );
}

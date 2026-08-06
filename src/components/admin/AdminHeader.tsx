import Link from "next/link";
import { LogOut, ShieldCheck } from "lucide-react";
import { salirDelPanel } from "@/app/acceso-nandegol/actions";
import { AdminMobileMenu } from "@/components/admin/AdminMobileMenu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ETIQUETAS_ROL, esRol } from "@/lib/admin/permisos";

export function AdminHeader({ title, nombre, rol }: { title: string; nombre: string; rol: string }) {
  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AdminMobileMenu rol={rol} />
          <div>
          <Badge variant="green">Sesión protegida</Badge>
          <h1 className="mt-2 text-2xl font-black text-slate-950">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-right text-xs text-slate-500 md:block">
            <strong className="block text-slate-800">{nombre}</strong>
            {esRol(rol) ? ETIQUETAS_ROL[rol] : rol}
          </span>
          <Button asChild variant="outline" size="icon"><Link href="/" aria-label="Ver sitio"><ShieldCheck className="h-4 w-4" /></Link></Button>
          <form action={salirDelPanel}><Button type="submit" variant="outline" size="icon" aria-label="Cerrar sesión"><LogOut className="h-4 w-4" /></Button></form>
        </div>
      </div>
    </header>
  );
}

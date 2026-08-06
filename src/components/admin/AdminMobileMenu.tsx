"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { seccionesPara } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function AdminMobileMenu({ rol }: { rol: string }) {
  // El filtrado se hace aca y no llega por props: los iconos son componentes y
  // no se pueden serializar desde el servidor.
  const secciones = seccionesPara(rol);

  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label="Abrir menú administrativo"><Menu className="h-5 w-5" /></Button></SheetTrigger>
      <SheetContent className="left-0 right-auto bg-slate-950 text-white">
        <SheetHeader><SheetTitle className="text-left text-white">ÑANDEGOL Admin</SheetTitle></SheetHeader>
        <nav className="grid gap-1">
          {secciones.map(([label, href, Icon]) => <Link key={href} href={href} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-bold text-slate-200 hover:bg-white/10"><Icon className="h-4 w-4" />{label}</Link>)}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

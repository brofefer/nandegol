"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, Search, UserCircle } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  ["Inicio", "/"],
  ["Copa de Primera", "/copa-de-primera"],
  ["Intermedia", "/intermedia"],
  ["Selección", "/seleccion-paraguaya"],
  ["Libertadores", "/libertadores"],
  ["Sudamericana", "/sudamericana"],
  ["Partidos", "/partidos"],
  ["Tabla", "/tabla"],
  ["Estadísticas", "/estadisticas"],
  ["Mercado", "/mercado"],
  ["Opinión", "/opinion"],
  ["Videos", "/videos"],
];

export function MobileMenu() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <div className="flex items-center gap-3">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-[#061d38] p-1.5 ring-2 ring-amber-300">
              <Image src="/brand/nandegol-logo.png" alt="Ñandegol" width={64} height={64} className="h-full w-full object-contain" />
            </span>
            <div>
              <SheetTitle>ÑANDEGOL</SheetTitle>
              <p className="text-sm text-slate-500">Noticias & análisis de fútbol</p>
            </div>
          </div>
        </SheetHeader>
        <motion.nav initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="grid gap-2">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-md px-3 py-3 font-bold text-slate-800 hover:bg-slate-100">
              {label}
            </Link>
          ))}
        </motion.nav>
        <div className="mt-8 flex gap-2">
          <Button variant="outline" size="icon"><Search className="h-4 w-4" /></Button>
          <Button variant="secondary" className="flex-1"><UserCircle className="h-4 w-4" /> Iniciar sesión</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}


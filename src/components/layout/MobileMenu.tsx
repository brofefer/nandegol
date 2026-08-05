"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";

const links = [
  ["Inicio", "/"],
  ["Copa de Primera", "/copa-de-primera"],
  ["Copa Paraguay", "/copa-paraguay"],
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
        <motion.nav
          initial="oculto"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.035 } } }}
          className="grid gap-1"
        >
          {links.map(([label, href]) => (
            <motion.div key={href} variants={{ oculto: { opacity: 0, x: 14 }, visible: { opacity: 1, x: 0 } }}>
              <SheetClose asChild>
                <Link href={href} className="block rounded-md px-3 py-2.5 font-bold text-slate-800 transition hover:bg-slate-100">
                  {label}
                </Link>
              </SheetClose>
            </motion.div>
          ))}
        </motion.nav>
        <form action="/noticias" method="get" className="mt-8 flex gap-2">
          <Input name="buscar" placeholder="Buscar noticias" aria-label="Buscar noticias" />
          <Button type="submit" variant="outline" size="icon" aria-label="Buscar"><Search className="h-4 w-4" /></Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

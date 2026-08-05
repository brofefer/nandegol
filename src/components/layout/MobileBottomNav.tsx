"use client";

import Link from "next/link";
import { useState } from "react";
import { BarChart3, CalendarDays, Home, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";

const enlaces = [
  { etiqueta: "Inicio", href: "/", icono: Home },
  { etiqueta: "Partidos", href: "/partidos", icono: CalendarDays },
  { etiqueta: "Estadísticas", href: "/estadisticas", icono: BarChart3 },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [busquedaAbierta, setBusquedaAbierta] = useState(false);

  return (
    <>
      <AnimatePresence>
        {busquedaAbierta && (
          <>
            <motion.button
              type="button"
              aria-label="Cerrar búsqueda"
              className="fixed inset-0 z-40 bg-slate-950/25 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBusquedaAbierta(false)}
            />
            <motion.form
              action="/noticias"
              method="get"
              className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-50 flex gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-2xl lg:hidden"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input name="buscar" autoFocus placeholder="Buscar en Ñandegol" className="pl-9" />
              </div>
              <button type="submit" className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-red-700 text-white" aria-label="Buscar">
                <Search className="h-4 w-4" />
              </button>
            </motion.form>
          </>
        )}
      </AnimatePresence>

      <motion.nav
        aria-label="Navegación principal móvil"
        className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-white/10 bg-[#061d38]/95 px-1 pt-1 text-white shadow-[0_-8px_24px_rgba(15,23,42,0.16)] backdrop-blur-lg lg:hidden"
        style={{ paddingBottom: "max(0.4rem, env(safe-area-inset-bottom))" }}
        initial={{ y: 80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        {enlaces.map(({ etiqueta, href, icono: Icono }) => {
          const activo = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setBusquedaAbierta(false)}
              aria-current={activo ? "page" : undefined}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-bold transition-colors ${
                activo ? "text-amber-300" : "text-slate-300 hover:text-white"
              }`}
            >
              {activo && (
                <motion.span
                  layoutId="navegacion-movil-activa"
                  className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-amber-300"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icono className="h-5 w-5" />
              <span className="truncate">{etiqueta}</span>
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={busquedaAbierta}
          onClick={() => setBusquedaAbierta((abierta) => !abierta)}
          className={`relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-bold transition-colors ${
            busquedaAbierta ? "text-amber-300" : "text-slate-300 hover:text-white"
          }`}
        >
          {busquedaAbierta ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          <span>Buscar</span>
        </button>
      </motion.nav>
    </>
  );
}

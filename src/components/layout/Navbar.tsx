"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["Inicio", "/"], ["Primera", "/copa-de-primera"], ["Copa Paraguay", "/copa-paraguay"], ["Intermedia", "/intermedia"],
  ["Selección", "/seleccion-paraguaya"], ["Libertadores", "/libertadores"], ["Sudamericana", "/sudamericana"],
  ["Partidos", "/partidos"], ["Tabla", "/tabla"], ["Estadísticas", "/estadisticas"],
  ["Mercado", "/mercado"], ["Opinión", "/opinion"], ["Videos", "/videos"],
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="hidden border-t border-slate-100 bg-white lg:block">
      <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4">
        {links.map(([label, href]) => {
          const activo = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`relative shrink-0 py-2.5 text-xs font-bold transition ${activo ? "text-red-700" : "text-slate-600 hover:text-slate-950"}`}>
              {label}{activo && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-red-700" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

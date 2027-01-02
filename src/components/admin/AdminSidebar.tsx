import Link from "next/link";
import { BarChart3, CalendarDays, DatabaseZap, Home, Megaphone, Newspaper, Shield, Trophy, Users, WalletCards } from "lucide-react";
import { permisosDeRol, type Permiso } from "@/lib/admin/permisos";

// Cada seccion declara el permiso que la habilita. El Dashboard no pide ninguno
// porque solo resume lo que el usuario ya puede ver.
const SECCIONES = [
  ["Dashboard", "/admin", Home, null],
  ["Noticias", "/admin/noticias", Newspaper, "noticias.crear"],
  ["Publicidad", "/admin/publicidad", Megaphone, "publicidad.gestionar"],
  ["Partidos", "/admin/partidos", Trophy, "partidos.ajustar"],
  ["Fixture", "/admin/fixture", CalendarDays, "partidos.crear"],
  ["Tabla", "/admin/tabla", BarChart3, "partidos.ajustar"],
  ["Estadísticas", "/admin/estadisticas", BarChart3, "partidos.ajustar"],
  ["Clubes", "/admin/clubes", Shield, "clubes.ajustar"],
  ["Jugadores", "/admin/jugadores", Users, "jugadores.crear"],
  ["Mercado", "/admin/mercado", WalletCards, "mercado.crear"],
  ["Integracion API", "/admin/integracion", DatabaseZap, "integracion.ejecutar"],
] as const satisfies readonly (readonly [string, string, typeof Home, Permiso | null])[];

/**
 * Ocultar una seccion es solo comodidad de la interfaz. El control real vive en
 * cada Server Action via requerirPermiso: quien escriba la URL a mano igual
 * recibe un 403.
 */
export function seccionesPara(rol: string) {
  const permisos = permisosDeRol(rol);
  return SECCIONES.filter(([, , , permiso]) => permiso === null || permisos.includes(permiso));
}

export const linksAdmin = SECCIONES;

export function AdminSidebar({ rol }: { rol: string }) {
  const secciones = seccionesPara(rol);

  return (
    <aside className="hidden min-h-screen w-72 border-r border-slate-200 bg-slate-950 p-4 text-white lg:block">
      <div className="px-3 py-4 text-2xl font-black text-red-400">ÑANDE<span className="text-blue-400">GOL</span></div>
      <nav className="mt-6 grid gap-1">
        {secciones.map(([label, href, Icon]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-bold text-slate-200 hover:bg-white/10">
            <Icon className="h-4 w-4" />{label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

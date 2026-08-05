import Link from "next/link";
import { BarChart3, CalendarDays, DatabaseZap, Home, Newspaper, Shield, Trophy, Users, WalletCards } from "lucide-react";

export const linksAdmin = [
  ["Dashboard", "/admin", Home],
  ["Noticias", "/admin/noticias", Newspaper],
  ["Partidos", "/admin/partidos", Trophy],
  ["Fixture", "/admin/fixture", CalendarDays],
  ["Tabla", "/admin/tabla", BarChart3],
  ["Estadísticas", "/admin/estadisticas", BarChart3],
  ["Clubes", "/admin/clubes", Shield],
  ["Jugadores", "/admin/jugadores", Users],
  ["Mercado", "/admin/mercado", WalletCards],
  ["Integracion API", "/admin/integracion", DatabaseZap],
] as const;

export function AdminSidebar() {
  return (
    <aside className="hidden min-h-screen w-72 border-r border-slate-200 bg-slate-950 p-4 text-white lg:block">
      <div className="px-3 py-4 text-2xl font-black text-red-400">ÑANDE<span className="text-blue-400">GOL</span></div>
      <nav className="mt-6 grid gap-1">
        {linksAdmin.map(([label, href, Icon]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-bold text-slate-200 hover:bg-white/10">
            <Icon className="h-4 w-4" />{label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

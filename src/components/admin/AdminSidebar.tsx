import Link from "next/link";
import { BarChart3, CalendarDays, Home, Newspaper, Shield, Trophy, Users, WalletCards } from "lucide-react";

const links = [
  ["Dashboard", "/admin", Home],
  ["Noticias", "/admin/noticias", Newspaper],
  ["Partidos", "/admin/partidos", Trophy],
  ["Fixture", "/admin/fixture", CalendarDays],
  ["Tabla", "/admin/tabla", BarChart3],
  ["Estadísticas", "/admin/estadisticas", BarChart3],
  ["Clubes", "/admin/clubes", Shield],
  ["Jugadores", "/admin/jugadores", Users],
  ["Mercado", "/admin/mercado", WalletCards],
];

export function AdminSidebar() {
  return (
    <aside className="hidden min-h-screen w-72 border-r border-slate-200 bg-slate-950 p-4 text-white lg:block">
      <div className="px-3 py-4 text-2xl font-black text-red-400">ÑANDE<span className="text-blue-400">GOL</span></div>
      <nav className="mt-6 grid gap-1">
        {links.map(([label, href, Icon]) => (
          <Link key={href as string} href={href as string} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-bold text-slate-200 hover:bg-white/10">
            <Icon className="h-4 w-4" />{label as string}
          </Link>
        ))}
      </nav>
    </aside>
  );
}


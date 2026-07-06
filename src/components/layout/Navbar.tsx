import Link from "next/link";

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

export function Navbar() {
  return (
    <nav className="hidden border-t border-slate-200 bg-white lg:block">
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="px-3 py-3 text-sm font-black text-slate-800 transition hover:bg-red-50 hover:text-red-700">
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}


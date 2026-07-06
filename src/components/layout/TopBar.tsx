import Link from "next/link";

const topics = ["Copa de Primera", "Intermedia", "Selección Paraguaya", "Libertadores", "Sudamericana", "Mercado de pases", "Olimpia", "Cerro Porteño", "Libertad", "Guaraní", "Nacional", "Sportivo Luqueño"];

export function TopBar() {
  return (
    <div className="bg-[#061d38] text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-2 text-xs font-bold">
        <span className="shrink-0 rounded bg-amber-300 px-2 py-1 text-[#061d38]">TENDENCIAS</span>
        {topics.map((topic) => (
          <Link key={topic} href="#" className="shrink-0 text-white/85 transition hover:text-amber-300">
            {topic}
          </Link>
        ))}
      </div>
    </div>
  );
}


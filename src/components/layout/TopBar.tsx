import Link from "next/link";

const topics = [
  ["Copa de Primera", "/copa-de-primera"],
  ["Copa Paraguay", "/copa-paraguay"],
  ["Intermedia", "/intermedia"],
  ["Selección Paraguaya", "/seleccion-paraguaya"],
  ["Libertadores", "/libertadores"],
  ["Sudamericana", "/sudamericana"],
  ["Mercado de pases", "/mercado"],
];

export function TopBar() {
  return (
    <div className="bg-[#061d38] text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-5 overflow-x-auto px-4 py-1.5 text-[11px] font-semibold">
        <span className="shrink-0 text-amber-300">ACTUALIDAD</span>
        {topics.map(([topic, href]) => <Link key={href} href={href} className="shrink-0 text-white/70 transition hover:text-white">{topic}</Link>)}
      </div>
    </div>
  );
}

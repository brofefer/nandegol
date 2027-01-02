import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";

// Cierre editorial de 2026: actualizar cuando comience la siguiente temporada.
const campeones = [
  { torneo: "Apertura", equipo: "Olimpia", escudo: 1182, href: "/tabla?temporada=2026&liga=250" },
  { torneo: "Clausura", equipo: "Olimpia", escudo: 1182, href: "/tabla?temporada=2026&liga=252" },
  { torneo: "Copa Paraguay", equipo: "Sol de América", escudo: 1177, href: "/copa-paraguay" },
  { torneo: "División Intermedia", equipo: "Deportivo Santaní", escudo: 1189, href: "/tabla?temporada=2026&liga=251" },
];

export function CampeonesTemporada() {
  return (
    <section aria-labelledby="campeones-2026" className="border-b border-slate-200 bg-white py-3 sm:py-5">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-3 flex items-center gap-3 sm:mb-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700 sm:h-10 sm:w-10"><Trophy className="h-5 w-5" aria-hidden="true" /></span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-red-700">Temporada 2026 finalizada</p>
            <h2 id="campeones-2026" className="text-lg font-black text-slate-950">Nuestros campeones</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {campeones.map(({ torneo, equipo, escudo, href }) => (
            <Link key={torneo} href={href} className="group flex min-h-16 min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 transition hover:border-amber-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 sm:gap-3 sm:p-3">
              <Image src={`https://media.api-sports.io/football/teams/${escudo}.png`} alt="" width={42} height={42} className="h-7 w-7 shrink-0 object-contain sm:h-10 sm:w-10" />
              <div className="min-w-0 flex-1"><p className="text-[11px] font-bold leading-tight text-slate-500 sm:text-xs">{torneo}</p><p className="mt-0.5 text-xs font-black leading-tight text-slate-950 sm:text-sm">{equipo}</p></div>
              <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-red-700 sm:block" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, MapPin, Shield } from "lucide-react";
import { clubById } from "@/data/clubs";
import { competitionById } from "@/data/competitions";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { formatearFecha } from "@/lib/fecha-hora";
import type { Match } from "@/types/match";

export function MatchCard({
  match,
  linkDetails = true,
}: {
  match: Match;
  linkDetails?: boolean;
}) {
  const home = clubById.get(match.homeTeamId);
  const away = clubById.get(match.awayTeamId);
  const competition = competitionById.get(match.competitionId);

  const contenido = (
    <article className="grid gap-4 px-4 py-5 md:grid-cols-[150px_minmax(0,1fr)_210px] md:items-center md:px-6">
      <div className="flex items-center justify-between gap-3 md:block">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">{formatearFecha(match.date)}</p>
          {match.time && <p className="mt-1 text-sm font-bold text-slate-700">{match.time}</p>}
        </div>
        <MatchStatusBadge status={match.status} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_88px_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_96px_minmax(0,1fr)] sm:gap-3">
        <Team
          name={match.homeTeamName ?? home?.name ?? match.homeTeamId}
          logoUrl={match.homeTeamLogoUrl ?? home?.logoUrl}
          align="right"
        />
        <div className="text-center">
          <div className="text-xl font-black tabular-nums text-slate-950">
            {match.homeScore ?? "–"} <span className="px-1 text-slate-300">:</span> {match.awayScore ?? "–"}
          </div>
          {typeof match.homePenaltyScore === "number" && typeof match.awayPenaltyScore === "number" && (
            <p className="mt-1 whitespace-nowrap text-center text-[11px] font-bold tabular-nums text-slate-500">
              Penales {match.homePenaltyScore}-{match.awayPenaltyScore}
            </p>
          )}
        </div>
        <Team
          name={match.awayTeamName ?? away?.name ?? match.awayTeamId}
          logoUrl={match.awayTeamLogoUrl ?? away?.logoUrl}
        />
      </div>

      <div className="min-w-0 text-xs text-slate-500 md:text-right">
        <p className="truncate font-semibold text-slate-700">{match.competitionName ?? competition?.name}</p>
        <p className="mt-1 flex items-center gap-1.5 md:justify-end">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{match.stadium || "Estadio a confirmar"}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-red-700" />
        </p>
      </div>
    </article>
  );

  if (!linkDetails) {
    return <div className="border-b border-slate-100 last:border-b-0">{contenido}</div>;
  }

  return (
    <Link
      href={`/partidos/${match.id}`}
      aria-label={`Ver detalles de ${match.homeTeamName ?? home?.name ?? "equipo local"} contra ${match.awayTeamName ?? away?.name ?? "equipo visitante"}`}
      className="group block border-b border-slate-100 transition last:border-b-0 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
    >
      {contenido}
    </Link>
  );
}

function Team({ name, logoUrl, align }: { name: string; logoUrl?: string; align?: "right" }) {
  const logo = logoUrl ? (
    <Image src={logoUrl} alt={`Escudo de ${name}`} width={38} height={38} className="h-9 w-9 shrink-0 object-contain" />
  ) : (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400">
      <Shield className="h-5 w-5" />
    </span>
  );

  return (
    <div className={`flex min-w-0 items-center gap-2.5 ${align === "right" ? "justify-end text-right" : ""}`}>
      {align === "right" && <span className="truncate text-sm font-bold text-slate-800">{name}</span>}
      {logo}
      {align !== "right" && <span className="truncate text-sm font-bold text-slate-800">{name}</span>}
    </div>
  );
}

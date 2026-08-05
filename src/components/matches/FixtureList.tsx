import { CalendarX2 } from "lucide-react";
import type { Match } from "@/types/match";
import { MatchCard } from "@/components/matches/MatchCard";

export function FixtureList({
  matches,
  linkDetails = true,
}: {
  matches: Match[];
  linkDetails?: boolean;
}) {
  if (matches.length === 0) {
    return (
      <div className="grid min-h-72 place-items-center border-y border-slate-200 bg-white px-6 text-center">
        <div>
          <CalendarX2 className="mx-auto h-8 w-8 text-slate-300" />
          <h2 className="mt-4 text-lg font-bold text-slate-800">No encontramos partidos</h2>
          <p className="mt-1 text-sm text-slate-500">Probá otra temporada, fecha, club o estado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border-y border-slate-200 bg-white md:rounded-md md:border">
      {matches.map((match) => <MatchCard key={match.id} match={match} linkDetails={linkDetails} />)}
    </div>
  );
}

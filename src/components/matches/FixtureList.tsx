import type { Match } from "@/types/match";
import { MatchCard } from "@/components/matches/MatchCard";

export function FixtureList({ matches }: { matches: Match[] }) {
  const rounds = [...new Set(matches.map((match) => match.round))].sort((a, b) => a - b);

  return (
    <div className="grid gap-6">
      {rounds.map((round) => (
        <section key={round}>
          <h2 className="mb-3 text-2xl font-black text-slate-950">Fecha {round}</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {matches.filter((match) => match.round === round).map((match) => <MatchCard key={match.id} match={match} />)}
          </div>
        </section>
      ))}
    </div>
  );
}


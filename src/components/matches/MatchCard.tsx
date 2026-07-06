import { CalendarClock, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { clubById } from "@/data/clubs";
import { competitionById } from "@/data/competitions";
import type { Match } from "@/types/match";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { formatDate } from "@/lib/utils";

export function MatchCard({ match }: { match: Match }) {
  const home = clubById.get(match.homeTeamId);
  const away = clubById.get(match.awayTeamId);
  const competition = competitionById.get(match.competitionId);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-black uppercase text-slate-500">{competition?.name} · Fecha {match.round}</div>
        <MatchStatusBadge status={match.status} />
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <Team name={home?.name ?? match.homeTeamId} colors={home?.colors ?? ["#ddd"]} align="right" />
        <div className="rounded-md bg-slate-950 px-3 py-2 text-center text-xl font-black text-white">
          {match.homeScore ?? "-"} <span className="text-slate-400">-</span> {match.awayScore ?? "-"}
        </div>
        <Team name={away?.name ?? match.awayTeamId} colors={away?.colors ?? ["#ddd"]} />
      </div>
      <div className="mt-4 grid gap-2 text-xs font-bold text-slate-500">
        <span className="flex items-center gap-2"><CalendarClock className="h-4 w-4" />{formatDate(match.date)} · {match.time}</span>
        <span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{match.stadium}</span>
      </div>
    </Card>
  );
}

function Team({ name, colors, align }: { name: string; colors: string[]; align?: "right" }) {
  return (
    <div className={`flex items-center gap-2 ${align === "right" ? "justify-end text-right" : ""}`}>
      {align === "right" && <span className="text-sm font-black">{name}</span>}
      <span className="h-9 w-9 rounded-full ring-2 ring-white" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1] ?? colors[0]})` }} />
      {align !== "right" && <span className="text-sm font-black">{name}</span>}
    </div>
  );
}


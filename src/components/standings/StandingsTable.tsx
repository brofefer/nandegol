import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clubById } from "@/data/clubs";
import type { Standing } from "@/types/standing";
import { StandingsLegend } from "@/components/standings/StandingsLegend";

export function StandingsTable({ standings, compact = false }: { standings: Standing[]; compact?: boolean }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-950">
              {["#", "Equipo", "PJ", "PG", "PE", "PP", "GF", "GC", "DG", "Pts", "Últimos 5"].slice(0, compact ? 5 : 11).map((head) => (
                <TableHead key={head} className="text-white">{head}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {standings.map((row) => {
              const club = clubById.get(row.clubId);
              const zone = row.position <= 4 ? "border-l-blue-700" : row.position <= 8 ? "border-l-emerald-600" : row.position >= 11 ? "border-l-red-700" : "border-l-transparent";
              return (
                <TableRow key={row.clubId} className={`border-l-4 ${zone}`}>
                  <TableCell className="font-black">{row.position}</TableCell>
                  <TableCell className="min-w-44 font-black">{club?.name}</TableCell>
                  <TableCell>{row.played}</TableCell>
                  <TableCell>{row.won}</TableCell>
                  {!compact && <TableCell>{row.drawn}</TableCell>}
                  {!compact && <TableCell>{row.lost}</TableCell>}
                  {!compact && <TableCell>{row.goalsFor}</TableCell>}
                  {!compact && <TableCell>{row.goalsAgainst}</TableCell>}
                  {!compact && <TableCell>{row.goalDifference}</TableCell>}
                  <TableCell className="font-black text-red-700">{row.points}</TableCell>
                  {!compact && <TableCell><LastFive results={row.lastFive} /></TableCell>}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {!compact && <div className="px-4 pb-4"><StandingsLegend /></div>}
    </div>
  );
}

function LastFive({ results }: { results: Standing["lastFive"] }) {
  return <div className="flex gap-1">{results.map((item, index) => <span key={index} className={`grid h-6 w-6 place-items-center rounded text-xs font-black text-white ${item === "W" ? "bg-emerald-600" : item === "D" ? "bg-slate-500" : "bg-red-700"}`}>{item}</span>)}</div>;
}


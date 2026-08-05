import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResponsiveTableView } from "@/components/tables/ResponsiveTableView";
import { clubById } from "@/data/clubs";
import { playerById } from "@/data/players";
import type { PlayerStat } from "@/components/stats/TopScorersTable";

export function GoalkeepersTable({ stats }: { stats: PlayerStat[] }) {
  const rows = stats.filter((row) => row.position === "goalkeeper" || playerById.get(row.playerId)?.position === "goalkeeper");
  const complete = (
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border">
      <Table>
        <TableHeader><TableRow className="bg-slate-50"><TableHead>Arquero</TableHead><TableHead>Club</TableHead><TableHead className="text-center">Vallas invictas</TableHead><TableHead className="text-center">GC</TableHead><TableHead className="text-center">PJ</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map((row) => <TableRow key={row.playerId} className="hover:bg-slate-50"><TableCell className="min-w-52 font-bold">{row.playerName ?? playerById.get(row.playerId)?.name ?? row.playerId}</TableCell><TableCell className="min-w-40 text-slate-500">{row.clubName ?? clubById.get(row.clubId)?.name ?? row.clubId}</TableCell><TableCell className="text-center">{row.cleanSheets}</TableCell><TableCell className="text-center">{row.goalsAgainst}</TableCell><TableCell className="text-center">{row.played}</TableCell></TableRow>)}</TableBody>
      </Table>
    </div>
  );
  const summary = (
    <div className="overflow-hidden border-y border-slate-200 bg-white">
      <Table className="table-fixed">
        <TableHeader><TableRow className="bg-slate-50"><TableHead>Arquero</TableHead><TableHead className="w-16 text-center">Inv.</TableHead><TableHead className="w-12 text-center">PJ</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.playerId}>
              <TableCell className="min-w-0 px-3">
                <strong className="block truncate text-sm">{row.playerName ?? playerById.get(row.playerId)?.name ?? row.playerId}</strong>
                <span className="block truncate text-[11px] text-slate-500">{row.clubName ?? clubById.get(row.clubId)?.name ?? row.clubId}</span>
              </TableCell>
              <TableCell className="px-1 text-center font-black tabular-nums">{row.cleanSheets}</TableCell>
              <TableCell className="px-1 text-center tabular-nums">{row.played}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
  return <ResponsiveTableView summary={summary} complete={complete} />;
}

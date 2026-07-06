import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clubById } from "@/data/clubs";
import { playerById } from "@/data/players";
import type { PlayerStat } from "@/components/stats/TopScorersTable";

export function GoalkeepersTable({ stats }: { stats: PlayerStat[] }) {
  const rows = stats.filter((row) => playerById.get(row.playerId)?.position === "goalkeeper");
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <Table>
        <TableHeader><TableRow className="bg-slate-950"><TableHead className="text-white">Arquero</TableHead><TableHead className="text-white">Club</TableHead><TableHead className="text-white">Vallas invictas</TableHead><TableHead className="text-white">GC</TableHead><TableHead className="text-white">PJ</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map((row) => <TableRow key={row.playerId}><TableCell className="font-black">{playerById.get(row.playerId)?.name}</TableCell><TableCell>{clubById.get(row.clubId)?.name}</TableCell><TableCell>{row.cleanSheets}</TableCell><TableCell>{row.goalsAgainst}</TableCell><TableCell>{row.played}</TableCell></TableRow>)}</TableBody>
      </Table>
    </div>
  );
}

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clubById } from "@/data/clubs";
import { playerById } from "@/data/players";

export type PlayerStat = ReturnType<typeof import("@/lib/stats").calculatePlayerStats>[number];

export function TopScorersTable({ stats }: { stats: PlayerStat[] }) {
  return <StatsTable rows={[...stats].sort((a, b) => b.goals - a.goals).slice(0, 10)} metric="goals" label="Goles" extra="Prom." />;
}

export function StatsTable({ rows, metric, label, extra }: { rows: PlayerStat[]; metric: keyof Pick<PlayerStat, "goals" | "assists" | "yellowCards" | "redCards">; label: string; extra?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <Table>
        <TableHeader><TableRow className="bg-slate-950"><TableHead className="text-white">#</TableHead><TableHead className="text-white">Jugador</TableHead><TableHead className="text-white">Club</TableHead><TableHead className="text-white">PJ</TableHead><TableHead className="text-white">{label}</TableHead>{extra && <TableHead className="text-white">{extra}</TableHead>}</TableRow></TableHeader>
        <TableBody>
          {rows.map((row, index) => {
            const player = playerById.get(row.playerId);
            return <TableRow key={row.playerId}><TableCell className="font-black">{index + 1}</TableCell><TableCell className="font-black">{player?.name}</TableCell><TableCell>{clubById.get(row.clubId)?.name}</TableCell><TableCell>{row.played}</TableCell><TableCell className="font-black text-red-700">{row[metric]}</TableCell>{extra && <TableCell>{row.goalAverage?.toFixed(2) ?? "-"}</TableCell>}</TableRow>;
          })}
        </TableBody>
      </Table>
    </div>
  );
}

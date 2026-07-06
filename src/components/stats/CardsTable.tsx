import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clubById } from "@/data/clubs";
import { playerById } from "@/data/players";
import type { PlayerStat } from "@/components/stats/TopScorersTable";

export function CardsTable({ stats }: { stats: PlayerStat[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <Table>
        <TableHeader><TableRow className="bg-slate-950"><TableHead className="text-white">Jugador</TableHead><TableHead className="text-white">Club</TableHead><TableHead className="text-white">Amarillas</TableHead><TableHead className="text-white">Rojas</TableHead></TableRow></TableHeader>
        <TableBody>{stats.map((row) => <TableRow key={row.playerId}><TableCell className="font-black">{playerById.get(row.playerId)?.name}</TableCell><TableCell>{clubById.get(row.clubId)?.name}</TableCell><TableCell>{row.yellowCards}</TableCell><TableCell>{row.redCards}</TableCell></TableRow>)}</TableBody>
      </Table>
    </div>
  );
}

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResponsiveTableView } from "@/components/tables/ResponsiveTableView";
import { clubById } from "@/data/clubs";
import { playerById } from "@/data/players";
import type { EstadisticaJugador } from "@/lib/sports-data/types";
import type { Standing } from "@/types/standing";

export type PlayerStat = EstadisticaJugador;

export function TopScorersTable({ stats }: { stats: PlayerStat[] }) {
  return <StatsTable rows={[...stats].sort((a, b) => b.goals - a.goals).slice(0, 10)} metric="goals" label="Goles" extra="Prom." />;
}

export function StatsTable({ rows, metric, label, extra }: { rows: PlayerStat[]; metric: keyof Pick<PlayerStat, "goals" | "assists" | "yellowCards" | "redCards">; label: string; extra?: string }) {
  const complete = (
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border">
      <Table>
        <TableHeader><TableRow className="bg-slate-50"><TableHead>#</TableHead><TableHead>Jugador</TableHead><TableHead>Club</TableHead><TableHead className="text-center">PJ</TableHead><TableHead className="text-center">{label}</TableHead>{extra && <TableHead className="text-center">{extra}</TableHead>}</TableRow></TableHeader>
        <TableBody>
          {rows.map((row, index) => {
            const player = playerById.get(row.playerId);
            return <TableRow key={row.playerId} className="hover:bg-slate-50"><TableCell className="font-bold text-slate-400">{index + 1}</TableCell><TableCell className="min-w-52 font-bold text-slate-900">{row.playerName ?? player?.name ?? row.playerId}</TableCell><TableCell className="min-w-40 text-slate-500">{row.clubName ?? clubById.get(row.clubId)?.name ?? row.clubId}</TableCell><TableCell className="text-center tabular-nums">{row.played}</TableCell><TableCell className="text-center text-base font-black tabular-nums text-slate-950">{row[metric]}</TableCell>{extra && <TableCell className="text-center tabular-nums">{row.goalAverage?.toFixed(2) ?? "-"}</TableCell>}</TableRow>;
          })}
        </TableBody>
      </Table>
    </div>
  );
  const summary = (
    <div className="overflow-hidden border-y border-slate-200 bg-white">
      <Table className="table-fixed">
        <TableHeader><TableRow className="bg-slate-50"><TableHead className="w-10">#</TableHead><TableHead>Jugador</TableHead><TableHead className="w-11 text-center">PJ</TableHead><TableHead className="w-16 text-center">{label}</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.map((row, index) => {
            const player = playerById.get(row.playerId);
            return (
              <TableRow key={row.playerId}>
                <TableCell className="px-2 font-bold text-slate-400">{index + 1}</TableCell>
                <TableCell className="min-w-0 px-2">
                  <strong className="block truncate text-sm text-slate-900">{row.playerName ?? player?.name ?? row.playerId}</strong>
                  <span className="block truncate text-[11px] text-slate-500">{row.clubName ?? clubById.get(row.clubId)?.name ?? row.clubId}</span>
                </TableCell>
                <TableCell className="px-1 text-center tabular-nums">{row.played}</TableCell>
                <TableCell className="px-1 text-center text-base font-black tabular-nums">{row[metric]}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
  return <ResponsiveTableView summary={summary} complete={complete} />;
}

export function TeamRankingTable({ rows, metric, label, inverse = false }: { rows: Standing[]; metric: "goalsFor" | "goalsAgainst"; label: string; inverse?: boolean }) {
  const ordenados = [...rows].sort((a, b) => inverse ? a[metric] - b[metric] : b[metric] - a[metric]);

  return (
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border">
      <Table>
        <TableHeader><TableRow className="bg-slate-50"><TableHead>#</TableHead><TableHead>Equipo</TableHead><TableHead className="text-center">PJ</TableHead><TableHead className="text-center">{label}</TableHead></TableRow></TableHeader>
        <TableBody>{ordenados.map((equipo, index) => <TableRow key={equipo.clubId} className="hover:bg-slate-50"><TableCell className="font-bold text-slate-400">{index + 1}</TableCell><TableCell className="font-bold text-slate-900">{equipo.clubName ?? clubById.get(equipo.clubId)?.name ?? equipo.clubId}</TableCell><TableCell className="text-center">{equipo.played}</TableCell><TableCell className="text-center text-base font-black">{equipo[metric]}</TableCell></TableRow>)}</TableBody>
      </Table>
    </div>
  );
}

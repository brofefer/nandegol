import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ResponsiveTableView } from "@/components/tables/ResponsiveTableView";
import { clubById } from "@/data/clubs";
import { playerById } from "@/data/players";
import type { PlayerStat } from "@/components/stats/TopScorersTable";

type TipoTarjeta = "yellowCards" | "redCards";

export function CardsTable({ stats, tipo }: { stats: PlayerStat[]; tipo?: TipoTarjeta }) {
  const filas = tipo
    ? [...stats].filter((fila) => fila[tipo] > 0).sort((a, b) => b[tipo] - a[tipo])
    : stats;
  const etiqueta = tipo === "redCards" ? "Rojas" : "Amarillas";

  const complete = (
    <div className="overflow-x-auto border-y border-slate-200 bg-white md:rounded-md md:border">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead className="w-16">#</TableHead>
            <TableHead>Jugador</TableHead>
            <TableHead>Club</TableHead>
            {tipo
              ? <TableHead className="text-center">{etiqueta}</TableHead>
              : <>
                  <TableHead className="text-center">Amarillas</TableHead>
                  <TableHead className="text-center">Rojas</TableHead>
                </>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filas.map((row, indice) => (
            <TableRow key={row.playerId} className="hover:bg-slate-50">
              <TableCell className="font-bold text-slate-400">{indice + 1}</TableCell>
              <TableCell className="min-w-52 font-bold">{row.playerName ?? playerById.get(row.playerId)?.name ?? row.playerId}</TableCell>
              <TableCell className="min-w-40 text-slate-500">{row.clubName ?? clubById.get(row.clubId)?.name ?? row.clubId}</TableCell>
              {tipo
                ? <TableCell className="text-center text-base font-black tabular-nums">{row[tipo]}</TableCell>
                : <>
                    <TableCell className="text-center tabular-nums">{row.yellowCards}</TableCell>
                    <TableCell className="text-center tabular-nums">{row.redCards}</TableCell>
                  </>}
            </TableRow>
          ))}
          {filas.length === 0 && (
            <TableRow>
              <TableCell colSpan={tipo ? 4 : 5} className="h-32 text-center text-slate-500">
                No hay tarjetas {tipo === "redCards" ? "rojas" : "amarillas"} registradas.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
  const summary = (
    <div className="overflow-hidden border-y border-slate-200 bg-white">
      <Table className="table-fixed">
        <TableHeader><TableRow className="bg-slate-50"><TableHead className="w-10">#</TableHead><TableHead>Jugador</TableHead><TableHead className="w-20 text-center">{etiqueta}</TableHead></TableRow></TableHeader>
        <TableBody>
          {filas.map((row, indice) => (
            <TableRow key={row.playerId}>
              <TableCell className="px-2 font-bold text-slate-400">{indice + 1}</TableCell>
              <TableCell className="min-w-0 px-2">
                <strong className="block truncate text-sm">{row.playerName ?? playerById.get(row.playerId)?.name ?? row.playerId}</strong>
                <span className="block truncate text-[11px] text-slate-500">{row.clubName ?? clubById.get(row.clubId)?.name ?? row.clubId}</span>
              </TableCell>
              <TableCell className="px-2 text-center text-base font-black tabular-nums">{tipo ? row[tipo] : row.yellowCards + row.redCards}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
  return <ResponsiveTableView summary={summary} complete={complete} />;
}

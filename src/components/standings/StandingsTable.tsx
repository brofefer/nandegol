import Image from "next/image";
import { Shield } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StandingsLegend } from "@/components/standings/StandingsLegend";
import { ResponsiveTableView } from "@/components/tables/ResponsiveTableView";
import { clubById } from "@/data/clubs";
import type { Standing } from "@/types/standing";

export function StandingsTable({ standings, compact = false }: { standings: Standing[]; compact?: boolean }) {
  if (compact) return <CompleteStandingsTable standings={standings} compact />;
  return (
    <ResponsiveTableView
      summary={<SummaryStandingsTable standings={standings} />}
      complete={<CompleteStandingsTable standings={standings} />}
    />
  );
}

function CompleteStandingsTable({ standings, compact = false }: { standings: Standing[]; compact?: boolean }) {
  const cabeceras = compact
    ? ["#", "Equipo", "PJ", "PG", "Pts"]
    : ["#", "Equipo", "PJ", "PG", "PE", "PP", "GF", "GC", "DG", "Pts", "Forma"];

  return (
    <div className="overflow-hidden border-y border-slate-200 bg-white md:rounded-md md:border">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-200 bg-slate-50 hover:bg-slate-50">
              {cabeceras.map((head) => (
                <TableHead key={head} className={`${head === "Equipo" ? "text-left" : "text-center"} h-11 whitespace-nowrap text-[11px] font-bold uppercase text-slate-500`}>{head}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {standings.map((row) => {
              const club = clubById.get(row.clubId);
              return (
                <TableRow key={row.clubId} className="group border-slate-100 hover:bg-slate-50/70">
                  <TableCell className="relative w-12 text-center font-bold text-slate-500">
                    <span className={`absolute inset-y-2 left-0 w-0.5 ${colorZona(row.position)}`} />
                    {row.position}
                  </TableCell>
                  <TableCell className="sticky left-0 z-10 min-w-52 bg-white font-bold text-slate-800 group-hover:bg-slate-50">
                    <span className="flex items-center gap-3">
                      {row.clubLogoUrl || club?.logoUrl ? (
                        <Image src={(row.clubLogoUrl ?? club?.logoUrl)!} alt="" width={30} height={30} className="h-7 w-7 object-contain" />
                      ) : (
                        <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-slate-400"><Shield className="h-4 w-4" /></span>
                      )}
                      <span>{row.clubName ?? club?.name ?? row.clubId}</span>
                    </span>
                  </TableCell>
                  <Dato>{row.played}</Dato>
                  <Dato>{row.won}</Dato>
                  {!compact && <Dato>{row.drawn}</Dato>}
                  {!compact && <Dato>{row.lost}</Dato>}
                  {!compact && <Dato>{row.goalsFor}</Dato>}
                  {!compact && <Dato>{row.goalsAgainst}</Dato>}
                  {!compact && <Dato>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</Dato>}
                  <TableCell className="text-center text-base font-black tabular-nums text-slate-950">{row.points}</TableCell>
                  {!compact && <TableCell><LastFive results={row.lastFive} /></TableCell>}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {!compact && <div className="border-t border-slate-100 px-4 pb-4"><StandingsLegend /></div>}
    </div>
  );
}

function SummaryStandingsTable({ standings }: { standings: Standing[] }) {
  return (
    <div className="overflow-hidden border-y border-slate-200 bg-white">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow className="bg-slate-50 hover:bg-slate-50">
            <TableHead className="w-10 text-center">#</TableHead>
            <TableHead>Equipo</TableHead>
            <TableHead className="w-10 text-center">PJ</TableHead>
            <TableHead className="w-11 text-center">DG</TableHead>
            <TableHead className="w-12 text-center">Pts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((row) => {
            const club = clubById.get(row.clubId);
            return (
              <TableRow key={row.clubId}>
                <TableCell className="relative px-2 text-center font-bold text-slate-500">
                  <span className={`absolute inset-y-2 left-0 w-0.5 ${colorZona(row.position)}`} />
                  {row.position}
                </TableCell>
                <TableCell className="min-w-0 px-2">
                  <span className="flex min-w-0 items-center gap-2">
                    {row.clubLogoUrl || club?.logoUrl
                      ? <Image src={(row.clubLogoUrl ?? club?.logoUrl)!} alt="" width={26} height={26} className="h-6 w-6 shrink-0 object-contain" />
                      : <Shield className="h-5 w-5 shrink-0 text-slate-400" />}
                    <span className="min-w-0 truncate text-sm font-bold">{row.clubName ?? club?.name ?? row.clubId}</span>
                  </span>
                </TableCell>
                <TableCell className="px-1 text-center text-sm tabular-nums">{row.played}</TableCell>
                <TableCell className="px-1 text-center text-sm tabular-nums">{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</TableCell>
                <TableCell className="px-1 text-center text-base font-black tabular-nums">{row.points}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className="border-t border-slate-100 px-3 pb-3"><StandingsLegend /></div>
    </div>
  );
}

function Dato({ children }: { children: React.ReactNode }) {
  return <TableCell className="text-center text-sm tabular-nums text-slate-600">{children}</TableCell>;
}

function colorZona(posicion: number) {
  if (posicion <= 4) return "bg-blue-600";
  if (posicion <= 8) return "bg-emerald-500";
  if (posicion >= 11) return "bg-red-600";
  return "bg-transparent";
}

function LastFive({ results }: { results: Standing["lastFive"] }) {
  const etiqueta = { W: "G", D: "E", L: "P" } as const;
  return (
    <div className="flex justify-center gap-1.5">
      {results.map((item, index) => (
        <span key={index} className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-black text-white ${item === "W" ? "bg-emerald-500" : item === "D" ? "bg-slate-400" : "bg-red-500"}`}>{etiqueta[item]}</span>
      ))}
    </div>
  );
}

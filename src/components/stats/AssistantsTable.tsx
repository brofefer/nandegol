import { StatsTable, type PlayerStat } from "@/components/stats/TopScorersTable";

export function AssistantsTable({ stats }: { stats: PlayerStat[] }) {
  return <StatsTable rows={[...stats].sort((a, b) => b.assists - a.assists).slice(0, 10)} metric="assists" label="Asistencias" />;
}

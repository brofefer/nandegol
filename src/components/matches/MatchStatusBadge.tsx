import { Badge } from "@/components/ui/badge";
import type { MatchStatus } from "@/types/match";

const label: Record<MatchStatus, string> = {
  scheduled: "Programado",
  live: "En vivo",
  halftime: "Entretiempo",
  finished: "Finalizado",
  postponed: "Postergado",
  suspended: "Suspendido",
};

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const variant = status === "live" ? "green" : status === "finished" ? "blue" : status === "scheduled" ? "outline" : "red";
  return <Badge variant={variant} className={status === "live" ? "animate-pulse" : ""}>{label[status]}</Badge>;
}


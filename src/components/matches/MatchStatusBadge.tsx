import { Badge } from "@/components/ui/badge";
import type { MatchStatus } from "@/types/match";

const label: Record<MatchStatus, string> = {
  scheduled: "Programado",
  live: "En vivo",
  halftime: "Entretiempo",
  finished: "Finalizado",
  postponed: "Postergado",
  suspended: "Suspendido",
  interrupted: "Interrumpido",
  cancelled: "Cancelado",
  abandoned: "Abandonado",
  awarded: "Resultado administrativo",
  walkover: "Walkover",
  to_be_defined: "A confirmar",
};

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const variant = status === "live" ? "green" : status === "finished" ? "blue" : ["scheduled", "to_be_defined"].includes(status) ? "outline" : "red";
  return <Badge variant={variant} className={status === "live" ? "animate-pulse" : ""}>{label[status]}</Badge>;
}

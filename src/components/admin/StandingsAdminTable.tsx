import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { StandingsTable } from "@/components/standings/StandingsTable";
import type { Standing } from "@/types/standing";

export function StandingsAdminTable({ standings }: { standings: Standing[] }) {
  return (
    <div className="grid gap-4">
      <Alert>La tabla de posiciones se calcula automáticamente a partir de los partidos finalizados. La edición manual solo debe utilizarse para correcciones excepcionales.</Alert>
      <div className="flex flex-wrap gap-2">
        <Button>Recalcular desde partidos finalizados</Button>
        <Button variant="outline">Editar manualmente</Button>
        <Button variant="secondary">Restablecer cálculo automático</Button>
      </div>
      <StandingsTable standings={standings} />
    </div>
  );
}


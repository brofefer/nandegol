import { AdminLayout } from "@/components/admin/AdminLayout";
import { CardsTable } from "@/components/stats/CardsTable";
import { GoalkeepersTable } from "@/components/stats/GoalkeepersTable";
import { TopScorersTable } from "@/components/stats/TopScorersTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { matches } from "@/data/matches";
import { players } from "@/data/players";
import { calculatePlayerStats } from "@/lib/stats";

export default function AdminEstadisticasPage() {
  const stats = calculatePlayerStats(matches, players);
  return <AdminLayout title="Administración de estadísticas"><Tabs defaultValue="goles"><TabsList><TabsTrigger value="goles">Goleadores</TabsTrigger><TabsTrigger value="tarjetas">Tarjetas</TabsTrigger><TabsTrigger value="arqueros">Vallas invictas</TabsTrigger></TabsList><TabsContent value="goles"><TopScorersTable stats={stats} /></TabsContent><TabsContent value="tarjetas"><CardsTable stats={stats} /></TabsContent><TabsContent value="arqueros"><GoalkeepersTable stats={stats} /></TabsContent></Tabs></AdminLayout>;
}


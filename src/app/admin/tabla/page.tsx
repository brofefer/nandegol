import { AdminLayout } from "@/components/admin/AdminLayout";
import { StandingsAdminTable } from "@/components/admin/StandingsAdminTable";
import { standings } from "@/data/standings";

export default function AdminTablaPage() {
  return <AdminLayout title="Administración de tabla"><StandingsAdminTable standings={standings} /></AdminLayout>;
}


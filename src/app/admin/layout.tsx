import { requerirAdmin } from "@/lib/admin/auth";

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  await requerirAdmin();
  return children;
}

import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function AdminCard({ title, value, icon: Icon, tone = "red" }: { title: string; value: string | number; icon: LucideIcon; tone?: "red" | "blue" | "green" | "gold" }) {
  const colors = { red: "bg-red-100 text-red-700", blue: "bg-blue-100 text-blue-800", green: "bg-emerald-100 text-emerald-700", gold: "bg-amber-100 text-amber-700" };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-slate-500">{title}</p>
          <strong className="mt-2 block text-3xl font-black text-slate-950">{value}</strong>
        </div>
        <span className={`grid h-12 w-12 place-items-center rounded-lg ${colors[tone]}`}><Icon className="h-6 w-6" /></span>
      </div>
    </Card>
  );
}


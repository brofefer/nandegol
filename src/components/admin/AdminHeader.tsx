import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminHeader({ title }: { title: string }) {
  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div>
          <Badge variant="blue">Panel protegido visual</Badge>
          <h1 className="mt-2 text-2xl font-black text-slate-950">{title}</h1>
        </div>
        <Button asChild variant="outline"><Link href="/"><ShieldCheck className="h-4 w-4" />Ver sitio</Link></Button>
      </div>
    </header>
  );
}


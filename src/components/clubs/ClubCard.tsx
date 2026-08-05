import Link from "next/link";
import Image from "next/image";
import { MapPin, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Club } from "@/types/club";
import type { Standing } from "@/types/standing";

export function ClubCard({ club, standing }: { club: Club; standing?: Standing }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        {club.logoUrl ? <Image src={club.logoUrl} alt={`Escudo de ${club.name}`} width={64} height={64} className="h-16 w-16 object-contain" /> : <span className="h-16 w-16 rounded-full ring-4 ring-slate-100" style={{ background: club.colors[0] }} />}
        <div>
          <h2 className="text-xl font-black text-slate-950">{club.name}</h2>
          <p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" />{club.city}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-slate-600">
        <span>Estadio: <strong>{club.stadium}</strong></span>
        <span>Entrenador: <strong>{club.coach}</strong></span>
        <span className="flex items-center gap-1"><Trophy className="h-4 w-4" />Posición {standing?.position ?? "-"} · {standing?.points ?? 0} pts</span>
      </div>
      <Button asChild className="mt-5 w-full"><Link href={`/clubes/${club.slug}`}>Ver club</Link></Button>
    </Card>
  );
}

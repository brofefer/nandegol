import Image from "next/image";

type Integrante = {
  id: string;
  nombre: string;
  posicion?: string | null;
  numero?: number | null;
  nacionalidad?: string | null;
  fotoUrl?: string | null;
};

export function ClubSquad({ jugadores }: { jugadores: Integrante[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {jugadores.map((jugador) => (
        <div key={jugador.id} className="flex items-center gap-3 border-b border-slate-200 bg-white p-3">
          {jugador.fotoUrl ? <Image src={jugador.fotoUrl} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" /> : <span className="h-11 w-11 rounded-full bg-slate-100" />}
          <div className="min-w-0"><div className="truncate font-black text-slate-950">{jugador.nombre}</div><div className="text-xs text-slate-500">{jugador.posicion ?? "Sin posición"} · #{jugador.numero ?? "-"} · {jugador.nacionalidad ?? "Sin dato"}</div></div>
        </div>
      ))}
      {jugadores.length === 0 && <p className="text-sm text-slate-500">No hay plantel disponible para este club.</p>}
    </div>
  );
}

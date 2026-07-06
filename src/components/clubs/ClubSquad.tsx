import { players } from "@/data/players";

export function ClubSquad({ clubId }: { clubId: string }) {
  const squad = players.filter((player) => player.clubId === clubId);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {squad.map((player) => (
        <div key={player.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="font-black text-slate-950">{player.name}</div>
          <div className="text-sm text-slate-500">{player.position} · #{player.shirtNumber ?? "-"} · {player.nationality}</div>
        </div>
      ))}
    </div>
  );
}


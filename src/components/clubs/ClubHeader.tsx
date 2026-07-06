import type { Club } from "@/types/club";

export function ClubHeader({ club }: { club: Club }) {
  return (
    <section className="rounded-lg bg-slate-950 p-6 text-white md:p-8">
      <div className="flex flex-wrap items-center gap-6">
        <span className="h-24 w-24 rounded-full ring-4 ring-white/20" style={{ background: `linear-gradient(135deg, ${club.colors[0]}, ${club.colors[1] ?? club.colors[0]})` }} />
        <div>
          <h1 className="text-4xl font-black">{club.name}</h1>
          <p className="mt-2 text-slate-300">{club.city} · {club.stadium} · DT {club.coach}</p>
        </div>
      </div>
    </section>
  );
}


import { cn } from "@/lib/utils";

type FormatoPublicidad = "leaderboard" | "horizontal" | "rectangle";

const alturas: Record<FormatoPublicidad, string> = {
  leaderboard: "min-h-[100px] lg:min-h-[90px]",
  horizontal: "min-h-[100px]",
  rectangle: "min-h-[250px]",
};

export function AdSlot({
  ubicacion,
  formato,
  className,
}: {
  ubicacion: string;
  formato: FormatoPublicidad;
  className?: string;
}) {
  // Los espacios se incorporan al diseño sin mostrarse hasta contratar publicidad.
  if (process.env.NEXT_PUBLIC_PUBLICIDAD_ACTIVA !== "true") return null;

  return (
    <aside
      aria-label="Publicidad"
      data-ad-slot={ubicacion}
      className={cn(
        "grid place-items-center border border-slate-200 bg-slate-50 text-[10px] font-bold uppercase text-slate-400",
        alturas[formato],
        className,
      )}
    >
      Publicidad
    </aside>
  );
}

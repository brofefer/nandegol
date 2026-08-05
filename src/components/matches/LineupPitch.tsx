import Image from "next/image";
import { ChevronDown, Shield } from "lucide-react";
import type { AlineacionApi } from "@/lib/sports-data/detalle-partido";

type Jugador = NonNullable<AlineacionApi["startXI"]>[number]["player"];

type JugadorUbicado = {
  jugador: Jugador;
  fila: number;
  orden: number;
};

export function LineupPitch({ alineacion }: { alineacion: AlineacionApi }) {
  const titulares = (alineacion.startXI ?? []).map((item) => item.player);
  const ubicados = ubicarJugadores(titulares);
  const maximoFila = Math.max(...ubicados.map((item) => item.fila), 4);
  const cantidadPorFila = new Map<number, number>();

  for (const item of ubicados) {
    cantidadPorFila.set(item.fila, Math.max(cantidadPorFila.get(item.fila) ?? 0, item.orden));
  }

  return (
    <section>
      <header className="mb-3 flex items-center gap-3">
        {alineacion.team?.logo
          ? <Image src={alineacion.team.logo} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
          : <Shield className="h-9 w-9 text-slate-400" />}
        <div className="min-w-0">
          <h2 className="truncate text-lg font-black text-slate-950">{alineacion.team?.name ?? "Equipo"}</h2>
          <p className="text-xs font-bold text-slate-500">
            {alineacion.formation ? `Formación ${alineacion.formation}` : "Formación estimada por posiciones"}
          </p>
        </div>
      </header>

      <div className="relative aspect-[3/4] overflow-hidden rounded-md border-4 border-white bg-[#188447] shadow-inner ring-1 ring-slate-200">
        <div className="absolute inset-0 opacity-20 [background:repeating-linear-gradient(0deg,transparent_0,transparent_12.5%,#ffffff_12.5%,#ffffff_25%)]" />
        <div className="absolute inset-3 border-2 border-white/75" />
        <div className="absolute inset-x-3 top-1/2 border-t-2 border-white/75" />
        <div className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/75" />
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80" />
        <div className="absolute left-1/2 top-3 h-[15%] w-[54%] -translate-x-1/2 border-2 border-t-0 border-white/75" />
        <div className="absolute bottom-3 left-1/2 h-[15%] w-[54%] -translate-x-1/2 border-2 border-b-0 border-white/75" />

        {ubicados.map(({ jugador, fila, orden }, indice) => {
          const totalFila = cantidadPorFila.get(fila) ?? 1;
          const izquierda = (orden / (totalFila + 1)) * 100;
          const arriba = 89 - ((fila - 1) / Math.max(maximoFila - 1, 1)) * 76;
          return (
            <div
              key={jugador?.id ?? `${fila}-${orden}-${indice}`}
              className="absolute z-10 flex w-[27%] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
              style={{ left: `${izquierda}%`, top: `${arriba}%` }}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-[#061d38] text-xs font-black text-white shadow-md sm:h-9 sm:w-9">
                {jugador?.number ?? "–"}
              </span>
              <span className="mt-1 max-w-full truncate rounded-sm bg-slate-950/80 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm sm:text-[10px]">
                {nombreCorto(jugador?.name)}
              </span>
            </div>
          );
        })}
      </div>

      <details className="group mt-3 border-y border-slate-200">
        <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-xs font-black text-slate-700 [&::-webkit-details-marker]:hidden">
          Ver plantel del partido
          <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid gap-5 border-t border-slate-100 py-4 sm:grid-cols-2">
          <ListaJugadores titulo="Titulares" jugadores={titulares} />
          <ListaJugadores titulo="Suplentes" jugadores={(alineacion.substitutes ?? []).map((item) => item.player)} />
        </div>
      </details>
    </section>
  );
}

function ubicarJugadores(jugadores: Jugador[]): JugadorUbicado[] {
  const filasPorPosicion: Record<string, number> = { G: 1, D: 2, M: 3, F: 4 };
  const contador = new Map<number, number>();

  return jugadores.map((jugador) => {
    const [filaApi, ordenApi] = jugador?.grid?.split(":").map(Number) ?? [];
    const fila = Number.isInteger(filaApi) && filaApi > 0
      ? filaApi
      : filasPorPosicion[jugador?.pos?.toUpperCase() ?? ""] ?? 3;
    const siguiente = (contador.get(fila) ?? 0) + 1;
    contador.set(fila, siguiente);
    return {
      jugador,
      fila,
      orden: Number.isInteger(ordenApi) && ordenApi > 0 ? ordenApi : siguiente,
    };
  });
}

function ListaJugadores({ titulo, jugadores }: { titulo: string; jugadores: Jugador[] }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-black uppercase text-slate-400">{titulo}</h3>
      <div className="divide-y divide-slate-100">
        {jugadores.map((jugador, indice) => (
          <div key={jugador?.id ?? indice} className="flex items-center gap-3 py-2 text-sm">
            <span className="w-7 font-black tabular-nums text-slate-400">{jugador?.number ?? "–"}</span>
            <strong className="min-w-0 flex-1 truncate">{jugador?.name ?? "Jugador"}</strong>
            <span className="text-[10px] font-bold text-slate-400">{traducirPosicion(jugador?.pos)}</span>
          </div>
        ))}
        {jugadores.length === 0 && <p className="py-3 text-xs text-slate-400">Sin jugadores informados.</p>}
      </div>
    </div>
  );
}

function traducirPosicion(posicion?: string) {
  const posiciones: Record<string, string> = {
    G: "ARQ",
    D: "DEF",
    M: "MED",
    F: "DEL",
  };
  return posiciones[posicion?.toUpperCase() ?? ""] ?? posicion ?? "";
}

function nombreCorto(nombre?: string) {
  if (!nombre) return "Jugador";
  const partes = nombre.trim().split(/\s+/);
  return partes.length > 1 ? `${partes[0][0]}. ${partes.at(-1)}` : nombre;
}

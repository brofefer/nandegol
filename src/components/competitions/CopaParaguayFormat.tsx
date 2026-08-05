"use client";

import { ArrowRight, Flag, MapPinned, ShieldPlus, Trophy } from "lucide-react";
import { motion } from "motion/react";

const fases = [
  {
    numero: 1,
    titulo: "Clasificación regional",
    llaves: "24 llaves",
    descripcion:
      "La competencia comienza con cruces entre representantes de distintas regiones y ligas del país.",
    icono: MapPinned,
  },
  {
    numero: 2,
    titulo: "Cruces de clasificación",
    llaves: "20 llaves",
    descripcion:
      "Los ganadores avanzan y se enfrentan a los clubes incorporados en esta segunda instancia.",
    icono: ShieldPlus,
  },
  {
    numero: 3,
    titulo: "Cuadro nacional",
    llaves: "16 llaves iniciales",
    descripcion:
      "Se suman los equipos de Primera División y queda definido el camino eliminatorio hacia el título.",
    icono: Trophy,
  },
];

export function CopaParaguayFormat() {
  return (
    <section aria-labelledby="formato-copa-paraguay" className="overflow-hidden border-y border-slate-200 bg-white">
      <header className="flex flex-col gap-2 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase text-red-700">Sistema de competencia</p>
          <h2 id="formato-copa-paraguay" className="mt-1 text-xl font-black text-slate-950">
            Tres fases, un solo campeón
          </h2>
        </div>
        <p className="max-w-lg text-sm leading-6 text-slate-500">
          Cada fase incorpora nuevos participantes hasta conformar el cuadro nacional definitivo.
        </p>
      </header>

      <div className="grid lg:grid-cols-3">
        {fases.map((fase, indice) => {
          const Icono = fase.icono;
          return (
            <motion.article
              key={fase.numero}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.35, delay: indice * 0.08 }}
              className="relative border-b border-slate-200 p-5 last:border-b-0 lg:border-r lg:border-b-0 lg:last:border-r-0"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#061d38] text-sm font-black text-white">
                  {fase.numero}
                </span>
                <Icono className="h-5 w-5 text-amber-600" />
              </div>
              <p className="text-xs font-bold uppercase text-red-700">Fase {fase.numero}</p>
              <h3 className="mt-1 text-lg font-black text-slate-950">{fase.titulo}</h3>
              <p className="mt-2 text-xs font-bold text-slate-400">{fase.llaves}</p>
              <p className="mt-3 text-sm leading-6 text-slate-500">{fase.descripcion}</p>
              {indice < fases.length - 1 && (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute right-4 bottom-4 h-4 w-4 text-slate-300 lg:top-1/2 lg:-right-2.5 lg:z-10 lg:h-5 lg:w-5 lg:-translate-y-1/2 lg:bg-white"
                />
              )}
            </motion.article>
          );
        })}
      </div>

      <div className="flex items-center gap-3 bg-[#061d38] px-5 py-4 text-white">
        <Flag className="h-5 w-5 shrink-0 text-amber-400" />
        <p className="text-sm font-semibold">
          La Fase 3 continúa mediante eliminatorias hasta la final y el partido por el tercer puesto.
        </p>
      </div>
    </section>
  );
}

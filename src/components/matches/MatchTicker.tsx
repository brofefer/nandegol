"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Shield } from "lucide-react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { MatchStatusBadge } from "@/components/matches/MatchStatusBadge";
import { formatearFecha } from "@/lib/fecha-hora";
import type { Match } from "@/types/match";

export function MatchTicker({ matches, jornadaInicial, temporada }: { matches: Match[]; jornadaInicial: number; temporada: number }) {
  const [partidos, setPartidos] = useState(matches);
  const [jornada, setJornada] = useState(jornadaInicial);
  const carrusel = useRef<SwiperInstance | null>(null);
  const partidosFijos = partidos.filter((partido) =>
    ["live", "halftime", "interrupted"].includes(partido.status),
  );
  const partidosMoviles = partidos.filter((partido) =>
    !["live", "halftime", "interrupted"].includes(partido.status),
  );

  useEffect(() => {
    const actualizar = async () => {
      const respuesta = await fetch("/api/marcador/clausura", { cache: "no-store" }).catch(() => null);
      if (!respuesta?.ok) return;
      const datos = await respuesta.json() as { jornada: number; partidos: Match[] };
      setJornada(datos.jornada);
      setPartidos(datos.partidos);
    };
    const intervalo = window.setInterval(actualizar, 60_000);
    return () => window.clearInterval(intervalo);
  }, []);

  return (
    <section className="border-b border-slate-200 bg-white py-4">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-3 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase text-red-700">Clausura {temporada}</p>
            <h2 className="mt-0.5 text-base font-black text-slate-950">Fecha {jornada || "a confirmar"}</h2>
          </div>
          <Link href={`/partidos?temporada=${temporada}&liga=252&estado=todos&jornada=${jornada}`} className="flex items-center gap-1 text-xs font-bold text-slate-500 transition hover:text-red-700">Ver fixture <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        {partidos.length > 0 ? (
          <div className={`grid min-w-0 gap-3 ${partidosFijos.length > 0 && partidosMoviles.length > 0 ? "lg:grid-cols-[minmax(290px,34%)_minmax(0,1fr)]" : ""}`}>
            {partidosFijos.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {partidosFijos.map((partido) => <TickerCard key={partido.id} match={partido} fijo />)}
              </div>
            )}

            {partidosMoviles.length > 0 && (
              <div className="grid w-full min-w-0 grid-cols-[34px_minmax(0,1fr)_34px] items-center gap-1 overflow-hidden sm:grid-cols-[40px_minmax(0,1fr)_40px] sm:gap-2">
                <ControlCarrusel direccion="anterior" onClick={() => carrusel.current?.slidePrev()} />
                <Swiper
                  key={`${jornada}-${partidosFijos.map((partido) => partido.id).join("-")}`}
                  className="!m-0 !w-full !min-w-0"
                  onSwiper={(instancia) => { carrusel.current = instancia; }}
                  modules={[Autoplay]}
                  autoplay={{ delay: 4200, disableOnInteraction: false }}
                  observer
                  observeParents
                  resizeObserver
                  loop={partidosMoviles.length > 3}
                  spaceBetween={10}
                  slidesPerView={1}
                  breakpoints={partidosFijos.length > 0
                    ? { 640: { slidesPerView: 1.45 }, 1024: { slidesPerView: 2 } }
                    : { 640: { slidesPerView: 2.1 }, 1024: { slidesPerView: 3.35 } }}
                >
                  {partidosMoviles.map((match) => <SwiperSlide key={match.id}><TickerCard match={match} /></SwiperSlide>)}
                </Swiper>
                <ControlCarrusel direccion="siguiente" onClick={() => carrusel.current?.slideNext()} />
              </div>
            )}
          </div>
        ) : <p className="border-y border-slate-200 py-6 text-center text-sm text-slate-500">No hay partidos disponibles en este momento.</p>}
      </div>
    </section>
  );
}

function TickerCard({ match, fijo = false }: { match: Match; fijo?: boolean }) {
  return (
    <Link
      href={`/partidos/${match.id}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Abrir detalles de ${match.homeTeamName} contra ${match.awayTeamName}`}
      className={`group block h-32 rounded-md border bg-slate-50/60 p-3 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${fijo ? "border-red-300 border-l-4 border-l-red-700 shadow-sm" : "border-slate-200 hover:border-slate-400"}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[10px] font-bold uppercase text-slate-400">{match.competitionName} · Fecha {match.round}</p>
        <MatchStatusBadge status={match.status} />
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Equipo nombre={match.homeTeamName ?? match.homeTeamId} logo={match.homeTeamLogoUrl} derecha />
        <strong className="whitespace-nowrap text-lg tabular-nums text-slate-950">{match.homeScore ?? "–"} : {match.awayScore ?? "–"}</strong>
        <Equipo nombre={match.awayTeamName ?? match.awayTeamId} logo={match.awayTeamLogoUrl} />
      </div>
      <p className="mt-3 truncate text-center text-[11px] text-slate-400">{formatearFecha(match.date)} · {match.time}</p>
    </Link>
  );
}

function ControlCarrusel({ direccion, onClick }: { direccion: "anterior" | "siguiente"; onClick: () => void }) {
  const anterior = direccion === "anterior";
  const Icono = anterior ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      title={anterior ? "Partido anterior" : "Partido siguiente"}
      aria-label={anterior ? "Mostrar partido anterior" : "Mostrar partido siguiente"}
      className="grid h-10 w-8 place-items-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-slate-400 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 sm:w-10"
    >
      <Icono className="h-5 w-5" />
    </button>
  );
}

function Equipo({ nombre, logo, derecha }: { nombre: string; logo?: string; derecha?: boolean }) {
  const escudo = logo
    ? <Image src={logo} alt="" width={28} height={28} className="h-7 w-7 shrink-0 object-contain" />
    : <Shield className="h-6 w-6 shrink-0 text-slate-300" />;
  return <div className={`flex min-w-0 items-center gap-1.5 ${derecha ? "justify-end text-right" : ""}`}>{derecha && <span className="truncate text-xs font-bold">{nombre}</span>}{escudo}{!derecha && <span className="truncate text-xs font-bold">{nombre}</span>}</div>;
}

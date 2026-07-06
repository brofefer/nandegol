"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import type { Match } from "@/types/match";
import { MatchCard } from "@/components/matches/MatchCard";

export function MatchTicker({ matches }: { matches: Match[] }) {
  return (
    <section className="border-b border-slate-200 bg-white/85 py-4 shadow-sm backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase text-red-700">Marcador Ñandegol</p>
            <h2 className="text-lg font-black text-slate-950">Resultados y próximos partidos</h2>
          </div>
          <span className="hidden rounded-full bg-emerald-600 px-3 py-1 text-xs font-black uppercase text-white shadow-lg shadow-emerald-900/20 sm:inline-flex">
            Live center
          </span>
        </div>
        <Swiper modules={[Autoplay]} autoplay={{ delay: 3500 }} spaceBetween={16} slidesPerView={1.05} breakpoints={{ 720: { slidesPerView: 2.2 }, 1024: { slidesPerView: 3.2 } }}>
          {matches.map((match) => (
            <SwiperSlide key={match.id}>
              <MatchCard match={match} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}

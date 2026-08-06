"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Goal, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Club } from "@/types/club";
import type { Player } from "@/types/player";
import type { Standing } from "@/types/standing";
import type { EstadisticaJugador } from "@/lib/sports-data/types";

type SportsSidebarProps = {
  tabla: Standing[];
  goleadores: EstadisticaJugador[];
  asistidores: EstadisticaJugador[];
  clubes: Club[];
  jugadores: Player[];
};

export function SportsSidebar({ tabla, goleadores, asistidores, clubes, jugadores }: SportsSidebarProps) {
  const [datos, setDatos] = useState({ tabla, goleadores, asistidores, clubes, jugadores });

  useEffect(() => {
    async function actualizar() {
      if (document.visibilityState !== "visible") return;
      const respuesta = await fetch("/api/deportes/clausura/resumen", {
        cache: "no-store",
      }).catch(() => null);
      if (!respuesta?.ok) return;
      const nuevosDatos = await respuesta.json() as SportsSidebarProps;
      setDatos(nuevosDatos);
    }

    const intervalo = window.setInterval(actualizar, 60_000);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      window.clearInterval(intervalo);
      document.removeEventListener("visibilitychange", actualizar);
    };
  }, []);

  return (
    <motion.div
      // Desplazamiento vertical, como el resto de las animaciones del sitio. Con
      // x: 18 la tarjeta nacia 18 px corrida a la derecha, y como whileInView
      // solo dispara al entrar en pantalla, en mobile quedaba asi de forma
      // permanente: desalineada respecto de las tarjetas de abajo y empujando el
      // ancho del documento 2 px mas alla del viewport.
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.35 }}
    >
      <Card className="overflow-hidden shadow-sm">
        <div className="border-b border-slate-100 bg-white p-4">
          <p className="text-xs font-black uppercase text-red-700">Clausura 2026</p>
          <h2 className="text-xl font-black text-slate-950">Centro deportivo</h2>
        </div>

        <Tabs defaultValue="tabla">
          <TabsList className="grid w-full grid-cols-3 rounded-none bg-white p-0">
            <TabsTrigger value="tabla" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Tabla</TabsTrigger>
            <TabsTrigger value="goles" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Goles</TabsTrigger>
            <TabsTrigger value="asis" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Asist.</TabsTrigger>
          </TabsList>

          <TabsContent value="tabla" className="m-0">
            <div className="bg-slate-50 px-4 py-2 text-[11px] font-bold uppercase text-slate-500">
              <div className="grid grid-cols-[32px_1fr_42px_34px_34px_34px] items-center gap-1">
                <span>#</span><span>Equipo</span><span>Pts.</span><span>PJ</span><span>DG</span><span>GF</span>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {datos.tabla.map((fila) => {
                const club = datos.clubes.find((item) => item.id === fila.clubId);
                return (
                  <div key={fila.clubId} className="grid grid-cols-[32px_1fr_42px_34px_34px_34px] items-center gap-1 px-4 py-3 text-sm transition hover:bg-slate-50">
                    <span className="font-black text-slate-400">{fila.position}</span>
                    <span className="flex min-w-0 items-center gap-2 font-bold text-slate-950">
                      <ClubLogo club={club} />
                      <span className="truncate">{club?.name}</span>
                    </span>
                    <strong className="text-lg text-slate-950">{fila.points}</strong>
                    <span>{fila.played}</span>
                    <span>{fila.goalDifference}</span>
                    <span>{fila.goalsFor}</span>
                  </div>
                );
              })}
              {datos.tabla.length === 0 && <EstadoVacio texto="La tabla todavía no está disponible." />}
            </div>
            <EnlaceModulo href="/tabla">Ver tabla completa</EnlaceModulo>
          </TabsContent>

          <TabsContent value="goles" className="m-0">
            <RankingList rows={datos.goleadores} metric="goals" icon={<Goal className="h-4 w-4" />} clubes={datos.clubes} jugadores={datos.jugadores} />
            <EnlaceModulo href="/estadisticas">Ver goleadores</EnlaceModulo>
          </TabsContent>

          <TabsContent value="asis" className="m-0">
            <RankingList rows={datos.asistidores} metric="assists" icon={<ShieldCheck className="h-4 w-4" />} clubes={datos.clubes} jugadores={datos.jugadores} />
            <EnlaceModulo href="/estadisticas">Ver asistidores</EnlaceModulo>
          </TabsContent>
        </Tabs>
      </Card>
    </motion.div>
  );
}

function RankingList({ rows, metric, icon, clubes, jugadores }: {
  rows: EstadisticaJugador[];
  metric: "goals" | "assists";
  icon: React.ReactNode;
  clubes: Club[];
  jugadores: Player[];
}) {
  return (
    <div className="divide-y divide-slate-100">
      {rows.map((fila, index) => {
        const jugador = jugadores.find((item) => item.id === fila.playerId);
        const club = clubes.find((item) => item.id === fila.clubId);
        return (
          <div key={fila.playerId} className="grid grid-cols-[32px_1fr_auto] items-center gap-3 px-4 py-3 transition hover:bg-slate-50">
            <span className="font-black text-slate-400">{index + 1}</span>
            <span className="min-w-0">
              <strong className="block truncate text-sm text-slate-950">{jugador?.name}</strong>
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <ClubLogo club={club} />{club?.name}
              </span>
            </span>
            <span className="flex items-center gap-1 rounded-md bg-slate-950 px-2 py-1 text-sm font-black text-white">{icon}{fila[metric]}</span>
          </div>
        );
      })}
      {rows.length === 0 && <EstadoVacio texto="Sin datos del Clausura 2026 por el momento." />}
    </div>
  );
}

function EnlaceModulo({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-black text-blue-800 transition hover:bg-slate-50 hover:text-red-700">{children}</Link>;
}

function EstadoVacio({ texto }: { texto: string }) {
  return <p className="px-4 py-8 text-center text-sm text-slate-500">{texto}</p>;
}

function ClubLogo({ club }: { club?: Club }) {
  if (!club?.logoUrl) return null;
  return (
    <Image
      src={club.logoUrl}
      alt={`Escudo de ${club.name}`}
      width={24}
      height={24}
      className="h-6 w-6 shrink-0 object-contain"
    />
  );
}

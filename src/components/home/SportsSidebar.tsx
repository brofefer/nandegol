"use client";

import { CalendarDays, Goal, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/utils";
import type { Club } from "@/types/club";
import type { Match } from "@/types/match";
import type { Player } from "@/types/player";
import type { Standing } from "@/types/standing";
import type { EstadisticaJugador } from "@/lib/sports-data/types";

type SportsSidebarProps = {
  partidosProximos: Match[];
  tabla: Standing[];
  goleadores: EstadisticaJugador[];
  asistidores: EstadisticaJugador[];
  clubes: Club[];
  jugadores: Player[];
};

export function SportsSidebar({ partidosProximos, tabla, goleadores, asistidores, clubes, jugadores }: SportsSidebarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 18 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.35 }}
    >
      <Card className="overflow-hidden shadow-lg shadow-slate-900/8">
        <div className="stadium-grid border-b border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase text-red-700">Torneo Clausura</p>
              <h2 className="text-xl font-black text-slate-950">Centro deportivo</h2>
            </div>
            <Badge variant="gold"><Sparkles className="mr-1 h-3.5 w-3.5" />En vivo</Badge>
          </div>
        </div>
        <Tabs defaultValue="partidos">
          <TabsList className="grid w-full grid-cols-4 rounded-none bg-white p-0">
            <TabsTrigger value="partidos" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Partidos</TabsTrigger>
            <TabsTrigger value="tabla" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Tabla</TabsTrigger>
            <TabsTrigger value="goles" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Goles</TabsTrigger>
            <TabsTrigger value="asis" className="rounded-none border-b-2 border-transparent px-2 data-[state=active]:border-red-700 data-[state=active]:shadow-none">Asist.</TabsTrigger>
          </TabsList>

          <TabsContent value="partidos" className="m-0">
            <div className="divide-y divide-slate-100">
              {partidosProximos.map((partido) => (
                <CompactMatch key={partido.id} partido={partido} clubes={clubes} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="tabla" className="m-0">
            <div className="bg-slate-50 px-4 py-2 text-[11px] font-bold uppercase text-slate-500">
              <div className="grid grid-cols-[32px_1fr_42px_34px_34px_34px] items-center gap-1">
                <span>#</span><span>Equipo</span><span>Pts.</span><span>PJ</span><span>DG</span><span>GF</span>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {tabla.map((fila) => {
                const club = clubes.find((item) => item.id === fila.clubId);
                return (
                  <div key={fila.clubId} className="grid grid-cols-[32px_1fr_42px_34px_34px_34px] items-center gap-1 px-4 py-3 text-sm transition hover:bg-slate-50">
                    <span className="font-black text-slate-400">{fila.position}</span>
                    <span className="flex min-w-0 items-center gap-2 font-bold text-slate-950">
                      <ClubDot colors={club?.colors ?? ["#ddd", "#ddd"]} />
                      <span className="truncate">{club?.name}</span>
                    </span>
                    <strong className="text-lg text-slate-950">{fila.points}</strong>
                    <span>{fila.played}</span>
                    <span>{fila.goalDifference}</span>
                    <span>{fila.goalsFor}</span>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="goles" className="m-0">
            <RankingList rows={goleadores} metric="goals" icon={<Goal className="h-4 w-4" />} clubes={clubes} jugadores={jugadores} />
          </TabsContent>

          <TabsContent value="asis" className="m-0">
            <RankingList rows={asistidores} metric="assists" icon={<ShieldCheck className="h-4 w-4" />} clubes={clubes} jugadores={jugadores} />
          </TabsContent>
        </Tabs>
      </Card>
    </motion.div>
  );
}

function CompactMatch({ partido, clubes }: { partido: Match; clubes: Club[] }) {
  const local = clubes.find((club) => club.id === partido.homeTeamId);
  const visitante = clubes.find((club) => club.id === partido.awayTeamId);
  const enVivo = partido.status === "live" || partido.status === "halftime";

  return (
    <div className="grid gap-2 px-4 py-4 transition hover:bg-slate-50">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-black text-slate-950">Copa de Primera</p>
          <p className="text-xs font-bold text-slate-500">Fecha {partido.round} · {formatDate(partido.date)} · {partido.time}</p>
        </div>
        {enVivo && <Badge variant="green">EN VIVO</Badge>}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TeamMini name={local?.name ?? ""} colors={local?.colors ?? ["#ddd", "#ddd"]} align="right" />
        <div className="flex items-center gap-2 text-xl font-black text-slate-950">
          <span>{partido.homeScore ?? "-"}</span>
          <span className="h-8 w-px bg-slate-300" />
          <span>{partido.awayScore ?? "-"}</span>
        </div>
        <TeamMini name={visitante?.name ?? ""} colors={visitante?.colors ?? ["#ddd", "#ddd"]} />
      </div>
      <p className="flex items-center gap-1 text-xs font-bold text-slate-500"><CalendarDays className="h-3.5 w-3.5" />{partido.stadium}</p>
    </div>
  );
}

function RankingList({
  rows,
  metric,
  icon,
  clubes,
  jugadores,
}: {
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
                <ClubDot colors={club?.colors ?? ["#ddd", "#ddd"]} />{club?.name}
              </span>
            </span>
            <span className="flex items-center gap-1 rounded-md bg-slate-950 px-2 py-1 text-sm font-black text-white">{icon}{fila[metric]}</span>
          </div>
        );
      })}
    </div>
  );
}

function TeamMini({ name, colors, align }: { name: string; colors: string[]; align?: "right" }) {
  return (
    <div className={`flex min-w-0 items-center gap-2 ${align === "right" ? "justify-end text-right" : ""}`}>
      {align === "right" && <span className="truncate text-xs font-black">{name}</span>}
      <ClubDot colors={colors} large />
      {align !== "right" && <span className="truncate text-xs font-black">{name}</span>}
    </div>
  );
}

function ClubDot({ colors, large = false }: { colors: string[]; large?: boolean }) {
  return (
    <span
      className={`${large ? "h-10 w-10" : "h-6 w-6"} shrink-0 rounded-full ring-1 ring-slate-200`}
      style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1] ?? colors[0]})` }}
    />
  );
}


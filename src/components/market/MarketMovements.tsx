"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ListFilter, Search, Shield, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatearFecha } from "@/lib/fecha-hora";
import type { MarketClub, Transfer } from "@/types/transfer";

const variants: Record<string, "green" | "gold" | "blue" | "red" | "outline"> = {
  Oficial: "green",
  Rumor: "gold",
  Negociación: "blue",
  Caído: "red",
  Renovación: "green",
  Préstamo: "blue",
  Libre: "outline",
};

export function MarketMovements({
  movements,
  clubs,
}: {
  movements: Transfer[];
  clubs: MarketClub[];
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedClubIds, setSelectedClubIds] = useState<string[]>([]);

  const visibleClubs = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");
    return query
      ? clubs.filter((club) => club.name.toLocaleLowerCase("es").includes(query))
      : clubs;
  }, [clubs, search]);

  const visibleMovements = useMemo(() => {
    if (selectedClubIds.length === 0) return movements.slice(0, 40);
    const selected = new Set(selectedClubIds);
    return movements.filter((movement) =>
      movement.paraguayanClubIds?.some((clubId) => selected.has(clubId)),
    );
  }, [movements, selectedClubIds]);

  function toggleClub(clubId: string) {
    setSelectedClubIds((current) =>
      current.includes(clubId)
        ? current.filter((id) => id !== clubId)
        : [...current, clubId],
    );
  }

  function clearFilters() {
    setSelectedClubIds([]);
    setSearch("");
  }

  return (
    <section aria-label="Movimientos del mercado">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {selectedClubIds.length > 0
            ? `${visibleMovements.length} movimientos para ${selectedClubIds.length} ${selectedClubIds.length === 1 ? "club" : "clubes"}`
            : "Movimientos recientes de clubes paraguayos"}
        </p>
        <div className="flex items-center gap-2">
          {selectedClubIds.length > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4" /> Limpiar
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            aria-expanded={filterOpen}
            aria-controls="filtros-mercado"
            onClick={() => setFilterOpen((open) => !open)}
          >
            <ListFilter className="h-4 w-4" />
            Filtrar clubes
            {selectedClubIds.length > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-[11px] text-white">
                {selectedClubIds.length}
              </span>
            )}
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {filterOpen && (
          <motion.div
            id="filtros-mercado"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mb-5 border-y border-slate-200 bg-slate-50 px-4 py-5">
              <div className="relative mb-4 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar club"
                  className="pl-9"
                />
              </div>
              <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {visibleClubs.map((club) => {
                  const selected = selectedClubIds.includes(club.id);
                  return (
                    <button
                      key={club.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleClub(club.id)}
                      className={`flex min-w-0 items-center gap-3 border px-3 py-2.5 text-left transition ${
                        selected
                          ? "border-red-700 bg-white text-slate-950 shadow-sm"
                          : "border-transparent bg-transparent text-slate-600 hover:border-slate-200 hover:bg-white"
                      }`}
                    >
                      <ClubLogo name={club.name} logoUrl={club.logoUrl} />
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">{club.name}</span>
                      <span className={`h-4 w-4 shrink-0 rounded-full border ${selected ? "border-red-700 bg-red-700 ring-2 ring-red-100" : "border-slate-300"}`} />
                    </button>
                  );
                })}
              </div>
              {visibleClubs.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">No encontramos clubes con ese nombre.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">
        {visibleMovements.map((item) => <Movement key={item.id} item={item} />)}
        {visibleMovements.length === 0 && (
          <div className="grid min-h-48 place-items-center px-4 text-center text-sm text-slate-500">
            No hay movimientos disponibles para los clubes seleccionados.
          </div>
        )}
      </div>
    </section>
  );
}

function Movement({ item }: { item: Transfer }) {
  return (
    <article className="grid gap-4 px-4 py-5 transition hover:bg-slate-50 sm:px-5 lg:grid-cols-[minmax(180px,0.8fr)_minmax(0,1.7fr)_auto] lg:items-center">
      <div className="min-w-0">
        <h2 className="truncate text-lg font-black text-slate-950">{item.player}</h2>
        <p className="mt-1 text-xs font-bold uppercase text-slate-400">
          {formatearFecha(item.date)} · {item.type}
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)] items-center gap-2">
        <Team name={item.fromClub} logoUrl={item.fromClubLogoUrl} right />
        <ArrowRight className="mx-auto h-4 w-4 text-slate-300" />
        <Team name={item.toClub} logoUrl={item.toClubLogoUrl} />
      </div>

      <div className="flex items-center justify-between gap-3 lg:min-w-32 lg:flex-col lg:items-end">
        <Badge variant={variants[item.status] ?? "outline"}>{item.status}</Badge>
        <span className="text-[11px] font-semibold text-slate-400">{item.source}</span>
      </div>
    </article>
  );
}

function Team({ name, logoUrl, right = false }: { name: string; logoUrl?: string; right?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center gap-2 ${right ? "justify-end text-right" : ""}`}>
      {right && <span className="truncate text-sm font-bold text-slate-700">{name}</span>}
      <ClubLogo name={name} logoUrl={logoUrl} />
      {!right && <span className="truncate text-sm font-bold text-slate-700">{name}</span>}
    </div>
  );
}

function ClubLogo({ name, logoUrl }: { name: string; logoUrl?: string }) {
  return logoUrl
    ? <Image src={logoUrl} alt={`Escudo de ${name}`} width={32} height={32} className="h-8 w-8 shrink-0 object-contain" />
    : (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100">
          <Shield className="h-4 w-4 text-slate-400" />
        </span>
      );
}

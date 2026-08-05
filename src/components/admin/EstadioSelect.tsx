"use client";

import { useMemo, useState } from "react";
import { Check, MapPin, Search } from "lucide-react";
import type { EstadioParaguayo } from "@/lib/admin-data/estadios";

export function EstadioSelect({ estadios, valorInicial, nombreActual }: { estadios: EstadioParaguayo[]; valorInicial: string; nombreActual?: string }) {
  const estadioInicial = estadios.find((estadio) => String(estadio.externoId) === valorInicial);
  const etiquetaInicial = estadioInicial ? `${estadioInicial.nombre}${estadioInicial.ciudad ? ` · ${estadioInicial.ciudad}` : ""}` : nombreActual ?? "";
  const [valor, setValor] = useState(valorInicial);
  const [busqueda, setBusqueda] = useState(etiquetaInicial);
  const [abierto, setAbierto] = useState(false);

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    if (!termino || busqueda === etiquetaInicial) return estadios.slice(0, 10);
    return estadios.filter((estadio) => `${estadio.nombre} ${estadio.ciudad ?? ""}`.toLocaleLowerCase("es").includes(termino)).slice(0, 10);
  }, [busqueda, estadios, etiquetaInicial]);

  function elegir(nuevoValor: string, etiqueta: string) {
    setValor(nuevoValor);
    setBusqueda(etiqueta);
    setAbierto(false);
  }

  return (
    <div className="relative">
      <input type="hidden" name="estadioExternoId" value={valor} />
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          value={busqueda}
          onFocus={() => setAbierto(true)}
          onBlur={() => window.setTimeout(() => setAbierto(false), 120)}
          onChange={(evento) => { setBusqueda(evento.target.value); setValor(""); setAbierto(true); }}
          placeholder="Buscar por estadio o ciudad"
          className="h-10 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
        />
      </div>
      {abierto && <div className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-md border border-slate-200 bg-white p-1 shadow-xl">
        <button type="button" onMouseDown={(evento) => evento.preventDefault()} onClick={() => elegir("", "A confirmar")} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-50">
          <MapPin className="h-4 w-4 text-slate-400" />A confirmar
        </button>
        {valorInicial === "MANTENER_ACTUAL" && nombreActual && <button type="button" onMouseDown={(evento) => evento.preventDefault()} onClick={() => elegir("MANTENER_ACTUAL", nombreActual)} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm hover:bg-slate-50">
          <Check className="h-4 w-4 text-amber-600" />Mantener valor actual: {nombreActual}
        </button>}
        {resultados.map((estadio) => {
          const etiqueta = `${estadio.nombre}${estadio.ciudad ? ` · ${estadio.ciudad}` : ""}`;
          return <button key={estadio.externoId} type="button" onMouseDown={(evento) => evento.preventDefault()} onClick={() => elegir(String(estadio.externoId), etiqueta)} className="flex w-full items-start gap-2 rounded px-3 py-2 text-left text-sm hover:bg-blue-50">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" /><span><strong>{estadio.nombre}</strong>{estadio.ciudad && <small className="block text-slate-500">{estadio.ciudad}</small>}</span>
          </button>;
        })}
        {resultados.length === 0 && <p className="px-3 py-4 text-center text-sm text-slate-500">No hay coincidencias. Selecciona una sede del catálogo.</p>}
      </div>}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { Save, Trash2, UsersRound } from "lucide-react";
import {
  eliminarAlineacionesManuales,
  guardarAlineacionesManuales,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export type JugadorPlantelAdmin = {
  id: string;
  externoId: number;
  nombre: string;
  numero: number | null;
  posicion: string | null;
};

type RolAlineacion = "fuera" | "titular" | "suplente";

export type AlineacionManualInicial = {
  formacion: string;
  roles: Record<string, RolAlineacion>;
};

const formaciones = ["4-4-2", "4-3-3", "4-2-3-1", "4-1-4-1", "3-5-2", "3-4-3", "5-3-2", "5-4-1"];
const codigosFuente: Record<string, string> = {
  "Asociación Paraguaya de Fútbol": "APF",
  "Canal oficial del equipo local": "CLUB_LOCAL",
  "Canal oficial del equipo visitante": "CLUB_VISITANTE",
  "Verificación editorial Ñandegol": "VERIFICACION_EDITORIAL",
};

export function ManualLineupEditor({
  partidoId,
  localNombre,
  visitanteNombre,
  localJugadores,
  visitanteJugadores,
  localInicial,
  visitanteInicial,
  fuenteInicial,
  referenciaInicial,
  tieneRespaldo,
  tieneAlineacionApi,
}: {
  partidoId: string;
  localNombre: string;
  visitanteNombre: string;
  localJugadores: JugadorPlantelAdmin[];
  visitanteJugadores: JugadorPlantelAdmin[];
  localInicial?: AlineacionManualInicial;
  visitanteInicial?: AlineacionManualInicial;
  fuenteInicial?: string | null;
  referenciaInicial?: string | null;
  tieneRespaldo: boolean;
  tieneAlineacionApi: boolean;
}) {
  const [localRoles, setLocalRoles] = useState<Record<string, RolAlineacion>>(localInicial?.roles ?? {});
  const [visitanteRoles, setVisitanteRoles] = useState<Record<string, RolAlineacion>>(visitanteInicial?.roles ?? {});
  const [localFormacion, setLocalFormacion] = useState(localInicial?.formacion ?? "4-4-2");
  const [visitanteFormacion, setVisitanteFormacion] = useState(visitanteInicial?.formacion ?? "4-4-2");

  const alineaciones = useMemo(() => JSON.stringify({
    local: convertirSeleccion(localFormacion, localRoles),
    visitante: convertirSeleccion(visitanteFormacion, visitanteRoles),
  }), [localFormacion, localRoles, visitanteFormacion, visitanteRoles]);

  return (
    <div className="border-t border-slate-200 bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 font-black text-slate-950"><UsersRound className="h-4 w-4" />Alineaciones confirmadas</p>
          <p className="mt-1 text-xs text-slate-500">
            {tieneAlineacionApi
              ? "API-Football ya entregó una alineación y tendrá prioridad pública."
              : "Este respaldo se mostrará hasta que API-Football entregue su propia alineación."}
          </p>
        </div>
        <span className={`text-xs font-black uppercase ${tieneAlineacionApi ? "text-emerald-700" : tieneRespaldo ? "text-amber-700" : "text-slate-400"}`}>
          {tieneAlineacionApi ? "Dato API" : tieneRespaldo ? "Respaldo editorial" : "Sin cargar"}
        </span>
      </div>

      <form action={guardarAlineacionesManuales} className="grid gap-6">
        <input type="hidden" name="partidoId" value={partidoId} />
        <input type="hidden" name="alineaciones" value={alineaciones} />

        <div className="grid gap-6 xl:grid-cols-2">
          <EditorEquipo
            nombre={localNombre}
            jugadores={localJugadores}
            roles={localRoles}
            setRoles={setLocalRoles}
            formacion={localFormacion}
            setFormacion={setLocalFormacion}
          />
          <EditorEquipo
            nombre={visitanteNombre}
            jugadores={visitanteJugadores}
            roles={visitanteRoles}
            setRoles={setVisitanteRoles}
            formacion={visitanteFormacion}
            setFormacion={setVisitanteFormacion}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Fuente confirmada">
            <select name="fuenteAlineaciones" defaultValue={fuenteInicial ? codigosFuente[fuenteInicial] ?? fuenteInicial : ""} required className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
              <option value="" disabled>Seleccionar fuente</option>
              <option value="APF">Asociación Paraguaya de Fútbol</option>
              <option value="CLUB_LOCAL">Canal oficial del equipo local</option>
              <option value="CLUB_VISITANTE">Canal oficial del equipo visitante</option>
              <option value="VERIFICACION_EDITORIAL">Verificación editorial Ñandegol</option>
            </select>
          </Field>
          <Field label="Enlace de referencia">
            <Input name="referenciaAlineaciones" type="url" defaultValue={referenciaInicial ?? ""} placeholder="https://..." />
          </Field>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="submit"><Save className="h-4 w-4" />Guardar alineaciones</Button>
        </div>
      </form>

      {tieneRespaldo && (
        <form action={eliminarAlineacionesManuales} className="mt-3">
          <input type="hidden" name="partidoId" value={partidoId} />
          <Button type="submit" variant="outline"><Trash2 className="h-4 w-4" />Eliminar respaldo manual</Button>
        </form>
      )}
    </div>
  );
}

function EditorEquipo({
  nombre,
  jugadores,
  roles,
  setRoles,
  formacion,
  setFormacion,
}: {
  nombre: string;
  jugadores: JugadorPlantelAdmin[];
  roles: Record<string, RolAlineacion>;
  setRoles: React.Dispatch<React.SetStateAction<Record<string, RolAlineacion>>>;
  formacion: string;
  setFormacion: (valor: string) => void;
}) {
  const titulares = jugadores.filter((jugador) => roles[jugador.id] === "titular").length;
  const suplentes = jugadores.filter((jugador) => roles[jugador.id] === "suplente").length;

  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h3 className="font-black text-slate-950">{nombre}</h3>
          <p className={`text-xs font-bold ${titulares === 11 ? "text-emerald-700" : "text-red-700"}`}>{titulares}/11 titulares · {suplentes} suplentes</p>
        </div>
        <label className="text-xs font-bold text-slate-500">
          Formación
          <select value={formacion} onChange={(evento) => setFormacion(evento.target.value)} className="ml-2 h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-900">
            {formaciones.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>

      <div className="max-h-96 overflow-y-auto border-y border-slate-200">
        {jugadores.map((jugador) => (
          <label key={jugador.id} className="grid grid-cols-[36px_minmax(0,1fr)_110px] items-center gap-2 border-b border-slate-100 px-2 py-2 last:border-b-0 hover:bg-slate-50">
            <span className="text-center text-xs font-black tabular-nums text-slate-400">{jugador.numero ?? "–"}</span>
            <span className="min-w-0">
              <strong className="block truncate text-sm text-slate-800">{jugador.nombre}</strong>
              <span className="text-[11px] text-slate-400">{jugador.posicion ?? "Sin posición"}</span>
            </span>
            <select
              value={roles[jugador.id] ?? "fuera"}
              onChange={(evento) => setRoles((actual) => ({ ...actual, [jugador.id]: evento.target.value as RolAlineacion }))}
              className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-bold"
            >
              <option value="fuera">No convocado</option>
              <option value="titular">Titular</option>
              <option value="suplente">Suplente</option>
            </select>
          </label>
        ))}
        {jugadores.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">El plantel todavía no fue sincronizado.</p>}
      </div>
    </section>
  );
}

function convertirSeleccion(formacion: string, roles: Record<string, RolAlineacion>) {
  return {
    formacion,
    titulares: Object.entries(roles).filter(([, rol]) => rol === "titular").map(([id]) => id),
    suplentes: Object.entries(roles).filter(([, rol]) => rol === "suplente").map(([id]) => id),
  };
}

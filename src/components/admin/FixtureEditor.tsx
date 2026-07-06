import type { Club, Competicion } from "@prisma/client";
import { crearPartido } from "@/app/admin/actions";
import { estadosPartido } from "@/lib/admin-data/opciones";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export function FixtureEditor({ clubes, competiciones }: { clubes: Club[]; competiciones: Competicion[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>Crear campeonato y cargar fixture</CardTitle></CardHeader>
      <form action={crearPartido}>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <Field label="Competición">
            <select name="competicionId" required className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              {competiciones.map((competicion) => <option key={competicion.id} value={competicion.id}>{competicion.nombre} · {competicion.temporada}</option>)}
            </select>
          </Field>
          <Field label="Fecha del campeonato"><Input name="fechaNumero" type="number" min="1" required placeholder="2" /></Field>
          <Field label="Día"><Input name="dia" type="date" required /></Field>
          <Field label="Hora"><Input name="hora" type="time" required /></Field>
          <Field label="Estadio"><Input name="estadio" required placeholder="Defensores del Chaco" /></Field>
          <Field label="Equipo local">
            <select name="localId" required className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
            </select>
          </Field>
          <Field label="Equipo visitante">
            <select name="visitanteId" required className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              {clubes.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}
            </select>
          </Field>
          <Field label="Estado">
            <select name="estado" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              {estadosPartido.map((estado) => <option key={estado.valor} value={estado.valor}>{estado.etiqueta}</option>)}
            </select>
          </Field>
          <div className="md:col-span-3"><Button type="submit">Cargar partido</Button></div>
        </CardContent>
      </form>
    </Card>
  );
}


import type { Club, Partido } from "@prisma/client";
import { Save } from "lucide-react";
import { actualizarPartido } from "@/app/admin/actions";
import { estadosPartido } from "@/lib/admin-data/opciones";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type PartidoConClubes = Partido & {
  local: Club;
  visitante: Club;
};

export function MatchEditor({ partidos }: { partidos: PartidoConClubes[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>Actualizar marcador y eventos</CardTitle></CardHeader>
      <form action={actualizarPartido}>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <Field label="Partido">
            <select name="partidoId" required className="h-10 rounded-md border border-slate-200 px-3 text-sm md:col-span-2">
              {partidos.map((partido) => (
                <option key={partido.id} value={partido.id}>
                  Fecha {partido.fechaNumero}: {partido.local.nombre} vs {partido.visitante.nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Marcador local"><Input name="golesLocal" type="number" min="0" /></Field>
          <Field label="Marcador visitante"><Input name="golesVisitante" type="number" min="0" /></Field>
          <Field label="Estado">
            <select name="estado" className="h-10 rounded-md border border-slate-200 px-3 text-sm">
              {estadosPartido.map((estado) => <option key={estado.valor} value={estado.valor}>{estado.etiqueta}</option>)}
            </select>
          </Field>
          <Field label="Figura del partido"><Input name="figuraPartido" placeholder="Nombre del jugador" /></Field>
          <div className="md:col-span-4"><Field label="Observaciones"><Textarea name="observaciones" /></Field></div>
          <div className="md:col-span-4"><Button type="submit"><Save className="h-4 w-4" />Finalizar y recalcular tabla/estadísticas</Button></div>
        </CardContent>
      </form>
    </Card>
  );
}


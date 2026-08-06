import { ListChecks, Play, XCircle } from "lucide-react";
import { cancelarColaDesdePanel, procesarColaDesdePanel } from "@/app/admin/acciones-cola";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatearFechaHoraParaguay } from "@/lib/fecha-hora";

type ResumenLote = {
  lote: string;
  modo: string;
  creadoEn: Date | null;
  total: number;
  pendientes: number;
  ejecutando: number;
  completos: number;
  parciales: number;
  fallidos: number;
  cancelados: number;
  porcentaje: number;
};

type Trabajo = {
  id: string;
  modo: string;
  ligaId: number | null;
  temporada: number | null;
  estado: string;
  intentos: number;
  maxIntentos: number;
  solicitudesRealizadas: number;
  error: string | null;
};

const VARIANTE: Record<string, "green" | "blue" | "gold" | "outline"> = {
  COMPLETO: "green",
  PARCIAL: "gold",
  EJECUTANDO: "blue",
  PENDIENTE: "outline",
  FALLIDO: "gold",
  CANCELADO: "outline",
};

export function ColaSincronizacion({ lotes, trabajos }: { lotes: ResumenLote[]; trabajos: Trabajo[] }) {
  const pendientes = trabajos.filter((trabajo) => trabajo.estado === "PENDIENTE").length;

  return (
    <Card className="mt-6 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-black">
            <ListChecks className="h-5 w-5 text-blue-700" />Cola de sincronización
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Los trabajos largos se dividen en uno por competición y se ejecutan fuera de la petición.
            Si uno falla, se reintenta solo ése y no se repite lo ya hecho.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={procesarColaDesdePanel}>
            <Button type="submit" size="sm" disabled={pendientes === 0}>
              <Play className="h-4 w-4" />Procesar 2
            </Button>
          </form>
          <form action={cancelarColaDesdePanel}>
            <Button type="submit" size="sm" variant="outline" className="text-red-700 hover:bg-red-50" disabled={pendientes === 0}>
              <XCircle className="h-4 w-4" />Cancelar pendientes
            </Button>
          </form>
        </div>
      </div>

      {pendientes > 0 && (
        <p className="mt-3 rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-950">
          Hay {pendientes} trabajo(s) esperando. El procesamiento sostenido lo hace el timer que
          ejecuta <code className="font-mono text-xs">npm run sync:cola</code>; el botón de acá solo
          adelanta dos, para no sostener una petición larga.
        </p>
      )}

      {lotes.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Todavía no se encoló ningún trabajo.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {lotes.map((lote) => (
            <div key={lote.lote} className="rounded-md border border-slate-200 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-slate-900">
                  {lote.modo}
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    {lote.creadoEn ? formatearFechaHoraParaguay(lote.creadoEn) : ""}
                  </span>
                </p>
                <p className="text-sm font-bold text-slate-700">{lote.porcentaje}%</p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200" role="presentation">
                <div className="h-full rounded-full bg-emerald-600" style={{ width: `${lote.porcentaje}%` }} />
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {lote.total} trabajo(s): {lote.completos} completo(s), {lote.parciales} parcial(es),{" "}
                {lote.fallidos} fallido(s), {lote.pendientes} pendiente(s)
                {lote.cancelados > 0 && `, ${lote.cancelados} cancelado(s)`}
              </p>
            </div>
          ))}
        </div>
      )}

      {trabajos.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 text-white">
              <tr>
                <th className="p-3">Modo</th>
                <th className="p-3">Liga</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Intentos</th>
                <th className="p-3">Consultas</th>
              </tr>
            </thead>
            <tbody>
              {trabajos.slice(0, 15).map((trabajo) => (
                <tr key={trabajo.id} className="border-b border-slate-100">
                  <td className="p-3 font-bold">{trabajo.modo}</td>
                  <td className="p-3">{trabajo.ligaId ?? "—"}</td>
                  <td className="p-3">
                    <Badge variant={VARIANTE[trabajo.estado] ?? "outline"}>{trabajo.estado}</Badge>
                    {trabajo.error && (
                      <span className="mt-1 block max-w-md truncate text-xs text-red-800" title={trabajo.error}>
                        {trabajo.error}
                      </span>
                    )}
                  </td>
                  <td className="p-3">{trabajo.intentos}/{trabajo.maxIntentos}</td>
                  <td className="p-3">{trabajo.solicitudesRealizadas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

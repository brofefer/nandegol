import { CalendarClock, Filter, MapPin, RotateCcw, Save } from "lucide-react";
import { actualizarPartidoImportado, restablecerPartidoImportado } from "@/app/admin/actions";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { db } from "@/lib/db";
import { obtenerEstadiosParaguayos } from "@/lib/admin-data/estadios";
import { EstadioSelect } from "@/components/admin/EstadioSelect";
import { Paginacion } from "@/components/admin/Paginacion";
import {
  ManualLineupEditor,
  type AlineacionManualInicial,
  type JugadorPlantelAdmin,
} from "@/components/admin/ManualLineupEditor";
import { formatearFecha, valorFechaHoraLocalParaguay } from "@/lib/fecha-hora";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import type { AlineacionApi } from "@/lib/sports-data/detalle-partido";

type Parametros = Promise<{ temporada?: string; liga?: string; pagina?: string }>;

// Cada partido rinde un formulario completo con editor de alineaciones, asi que
// una competicion entera en una sola pagina genera una respuesta enorme.
const PARTIDOS_POR_PAGINA = 20;

function leerAlineaciones(valor: string | null) {
  if (!valor) return [] as AlineacionApi[];
  try {
    const datos = JSON.parse(valor) as AlineacionApi[];
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function leerPenales(valor: string) {
  try {
    const datos = JSON.parse(valor) as {
      penalty?: { home?: number | null; away?: number | null };
    };
    return datos.penalty ?? {};
  } catch {
    return {};
  }
}

function prepararInicial(
  alineacion: AlineacionApi | undefined,
  jugadores: JugadorPlantelAdmin[],
): AlineacionManualInicial | undefined {
  if (!alineacion) return undefined;
  const idLocalPorExterno = new Map(
    jugadores.map((jugador) => [jugador.externoId, jugador.id]),
  );
  const roles: AlineacionManualInicial["roles"] = {};
  for (const item of alineacion.startXI ?? []) {
    const id = item.player?.id ? idLocalPorExterno.get(item.player.id) : undefined;
    if (id) roles[id] = "titular";
  }
  for (const item of alineacion.substitutes ?? []) {
    const id = item.player?.id ? idLocalPorExterno.get(item.player.id) : undefined;
    if (id) roles[id] = "suplente";
  }
  return { formacion: alineacion.formation ?? "4-4-2", roles };
}

export default async function AdminPartidosPage({ searchParams }: { searchParams: Parametros }) {
  const parametros = await searchParams;
  const temporada = Number(parametros.temporada) || new Date().getFullYear();
  const [competiciones, estadios] = await Promise.all([
    db.partidoExterno.findMany({
      where: { temporada },
      distinct: ["competicionExternoId"],
      select: { competicionExternoId: true, competicionNombre: true },
      orderBy: { competicionNombre: "asc" },
    }),
    obtenerEstadiosParaguayos(),
  ]);
  const ligaPedida = Number(parametros.liga);
  const ligaId = competiciones.some((item) => item.competicionExternoId === ligaPedida)
    ? ligaPedida
    : competiciones.find((item) => item.competicionExternoId === 252)?.competicionExternoId ?? competiciones[0]?.competicionExternoId;

  const filtro = { temporada, competicionExternoId: ligaId };
  const total = ligaId ? await db.partidoExterno.count({ where: filtro }) : 0;
  const paginas = Math.max(1, Math.ceil(total / PARTIDOS_POR_PAGINA));
  // Se acota a un rango valido para que una pagina fuera de rango no devuelva
  // una lista vacia sin explicacion.
  const pagina = Math.min(Math.max(1, Number(parametros.pagina) || 1), paginas);

  const partidos = ligaId ? await db.partidoExterno.findMany({
    where: filtro,
    include: { ajusteEditorial: true },
    orderBy: { fechaHora: "asc" },
    skip: (pagina - 1) * PARTIDOS_POR_PAGINA,
    take: PARTIDOS_POR_PAGINA,
  }) : [];
  const equipos = await db.equipoExterno.findMany({
    where: {
      externoId: {
        in: [...new Set(partidos.flatMap((partido) => [partido.localExternoId, partido.visitanteExternoId]))],
      },
    },
    include: {
      plantel: {
        where: { activo: true },
        include: { jugador: true },
        orderBy: [{ numero: "asc" }, { jugador: { nombre: "asc" } }],
      },
    },
  });
  const planteles = new Map(equipos.map((equipo) => [
    equipo.externoId,
    equipo.plantel.map((item) => ({
      id: item.jugadorId,
      externoId: item.jugador.externoId,
      nombre: item.jugador.nombre,
      numero: item.numero,
      posicion: item.posicion,
    })),
  ]));

  return (
    <AdminLayout title="Gestión de partidos">
      <form method="get" className="mb-6 flex flex-col gap-3 border-y border-slate-200 bg-white py-4 sm:flex-row sm:items-end sm:px-4">
        <Field label="Temporada"><Input name="temporada" type="number" defaultValue={temporada} min="2020" /></Field>
        <Field label="Competición">
          <select name="liga" defaultValue={ligaId} className="h-10 min-w-64 rounded-md border border-slate-200 bg-white px-3 text-sm">
            {competiciones.map((item) => <option key={item.competicionExternoId} value={item.competicionExternoId}>{item.competicionNombre}</option>)}
          </select>
        </Field>
        <Button type="submit"><Filter className="h-4 w-4" />Filtrar</Button>
        <input type="hidden" name="pagina" value="1" />
      </form>

      <div className="mb-5 flex items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase text-slate-400">{total.toLocaleString("es-PY")} registros</p><h2 className="mt-1 text-xl font-black text-slate-950">Fixture registrado</h2></div>
        <Badge variant="blue">Datos + ajustes editoriales</Badge>
      </div>

      <div className="grid gap-3">
        {partidos.map((partido) => {
          const ajuste = partido.ajusteEditorial;
          const penales = leerPenales(partido.datosMarcador);
          const fechaHora = ajuste?.fechaHora ?? partido.fechaHora;
          const estadioVisible = ajuste?.estadio ?? partido.estadio ?? "";
          const estadioIdActual = ajuste?.estadioExternoId ?? partido.estadioExternoId;
          const estadioEnCatalogo = estadios.some((estadio) => estadio.externoId === estadioIdActual);
          const valorEstadio = estadioEnCatalogo ? String(estadioIdActual) : estadioVisible ? "MANTENER_ACTUAL" : "";
          const jugadoresLocal = planteles.get(partido.localExternoId) ?? [];
          const jugadoresVisitante = planteles.get(partido.visitanteExternoId) ?? [];
          const alineacionesManuales = leerAlineaciones(ajuste?.alineacionesManual ?? null);
          const alineacionLocal = alineacionesManuales.find((item) => item.team?.id === partido.localExternoId);
          const alineacionVisitante = alineacionesManuales.find((item) => item.team?.id === partido.visitanteExternoId);
          const tieneAlineacionApi = leerAlineaciones(partido.datosAlineaciones).length > 0;
          return (
            <Card key={partido.id} className="overflow-hidden">
              <div className="grid gap-3 p-4 md:grid-cols-[150px_minmax(0,1fr)_auto] md:items-center">
                <div className="text-sm"><strong>{formatearFecha(fechaHora)}</strong><p className="text-slate-500">{fechaHora.slice(11, 16)} · {partido.ronda ?? "Sin fase"}</p></div>
                <div><p className="font-black text-slate-950">{nombreEquipo(partido.localExternoId, partido.localNombre)} <span className="px-2 text-slate-300">vs</span> {nombreEquipo(partido.visitanteExternoId, partido.visitanteNombre)}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5" />{ajuste?.estadio ?? partido.estadio ?? "A confirmar"}</p></div>
                <div className="flex items-center gap-2">
                  <Badge variant={ajuste ? "gold" : "outline"}>{ajuste ? "Corregido" : partido.estado}</Badge>
                  {partido.proveedor === "NANDEGOL_EDITORIAL" && <Badge variant="outline">Editorial</Badge>}
                </div>
              </div>

              <details className="border-t border-slate-100 bg-slate-50/60">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100">Editar fecha, sede, estado o marcador</summary>
                <form action={actualizarPartidoImportado} className="grid gap-4 border-t border-slate-200 p-4 md:grid-cols-3">
                  <input type="hidden" name="partidoId" value={partido.id} />
                  <div>
                    <Field label="Fecha y hora"><Input name="fechaHora" type="datetime-local" defaultValue={valorFechaHoraLocalParaguay(new Date(fechaHora))} /></Field>
                    <label className="mt-2 flex items-center gap-2 text-xs font-bold"><input name="corregirFechaHora" type="checkbox" defaultChecked={Boolean(ajuste?.fechaHora)} />Aplicar corrección de horario</label>
                  </div>
                  <div className="md:col-span-2"><Field label="Estadio paraguayo">
                    <EstadioSelect estadios={estadios} valorInicial={valorEstadio} nombreActual={estadioVisible} />
                  </Field><label className="mt-2 flex items-center gap-2 text-xs font-bold"><input name="corregirEstadio" type="checkbox" defaultChecked={Boolean(ajuste?.estadio)} />Aplicar corrección de estadio</label></div>
                  <div>
                    <Field label="Estado">
                      <select name="estado" defaultValue={ajuste?.estado ?? partido.estado} className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm">
                        {[['NS','Programado'],['TBD','A confirmar'],['PST','Postergado'],['1H','Primer tiempo'],['HT','Entretiempo'],['2H','Segundo tiempo'],['FT','Finalizado'],['SUSP','Suspendido'],['CANC','Cancelado']].map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                      </select>
                    </Field>
                    <label className="mt-2 flex items-center gap-2 text-xs font-bold"><input name="corregirEstado" type="checkbox" defaultChecked={Boolean(ajuste?.estado)} />Aplicar corrección de estado</label>
                  </div>
                  <label className="flex items-center gap-2 self-end pb-2 text-sm font-bold"><input name="corregirMarcador" type="checkbox" defaultChecked={ajuste?.corregirMarcador} />Corregir marcador</label>
                  <div className="grid grid-cols-2 gap-2"><Field label="Local"><Input name="golesLocal" type="number" min="0" defaultValue={ajuste?.golesLocal ?? partido.golesLocal ?? ""} /></Field><Field label="Visitante"><Input name="golesVisitante" type="number" min="0" defaultValue={ajuste?.golesVisitante ?? partido.golesVisitante ?? ""} /></Field></div>
                  <div className="grid grid-cols-2 gap-2 md:col-start-2">
                    <Field label="Penales local"><Input name="penalesLocal" type="number" min="0" defaultValue={ajuste?.penalesLocal ?? penales.home ?? ""} /></Field>
                    <Field label="Penales visitante"><Input name="penalesVisitante" type="number" min="0" defaultValue={ajuste?.penalesVisitante ?? penales.away ?? ""} /></Field>
                  </div>
                  <div className="md:col-span-3"><Field label="Motivo de la corrección"><Textarea name="motivo" minLength={5} defaultValue={ajuste?.motivo ?? ""} placeholder="Ej.: cambio de sede confirmado por la APF" required /></Field></div>
                  <div className="flex flex-wrap gap-2 md:col-span-3"><Button type="submit"><Save className="h-4 w-4" />Guardar ajuste</Button></div>
                </form>
                {ajuste && <form action={restablecerPartidoImportado} className="px-4 pb-4"><input type="hidden" name="partidoId" value={partido.id} /><Button type="submit" variant="outline"><RotateCcw className="h-4 w-4" />Restablecer dato original</Button></form>}
              </details>
              <details className="border-t border-slate-100 bg-slate-50/60">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100">
                  Gestionar alineaciones
                </summary>
                <ManualLineupEditor
                  partidoId={partido.id}
                  localNombre={nombreEquipo(partido.localExternoId, partido.localNombre)}
                  visitanteNombre={nombreEquipo(partido.visitanteExternoId, partido.visitanteNombre)}
                  localJugadores={jugadoresLocal}
                  visitanteJugadores={jugadoresVisitante}
                  localInicial={prepararInicial(alineacionLocal, jugadoresLocal)}
                  visitanteInicial={prepararInicial(alineacionVisitante, jugadoresVisitante)}
                  fuenteInicial={ajuste?.fuenteAlineaciones}
                  referenciaInicial={ajuste?.referenciaAlineaciones}
                  tieneRespaldo={alineacionesManuales.length > 0}
                  tieneAlineacionApi={tieneAlineacionApi}
                />
              </details>
            </Card>
          );
        })}
        {partidos.length === 0 && <div className="grid min-h-64 place-items-center border-y border-slate-200 bg-white text-center text-slate-500"><div><CalendarClock className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-3 font-bold">No hay partidos para este filtro.</p></div></div>}
      </div>

      <Paginacion
        ruta="/admin/partidos"
        parametros={{ temporada: String(temporada), liga: ligaId ? String(ligaId) : undefined }}
        pagina={pagina}
        porPagina={PARTIDOS_POR_PAGINA}
        total={total}
      />
    </AdminLayout>
  );
}

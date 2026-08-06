import { AlertTriangle, CheckCircle2, Database, KeyRound, Radio } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ColaSincronizacion } from "@/components/admin/ColaSincronizacion";
import { IntegrationTester } from "@/components/admin/IntegrationTester";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requerirPermiso } from "@/lib/admin/auth";
import { obtenerEstadoCola } from "@/lib/sports-data/api-football/cola";
import { estimarCostoModos } from "@/lib/sports-data/api-football/costo-modos";
import { obtenerEstadoIntegracion } from "@/lib/sports-data/api-football/estado";

export const dynamic = "force-dynamic";

export default async function IntegracionPage() {
  await requerirPermiso("integracion.ejecutar");
  const [estado, costos, cola] = await Promise.all([
    obtenerEstadoIntegracion(),
    estimarCostoModos(),
    obtenerEstadoCola(),
  ]);
  const ultima = estado.ejecuciones[0];

  return (
    <AdminLayout title="Integración deportiva">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <EstadoCard titulo="Base preparada" activo={estado.basePreparada} icono={Database} />
        <EstadoCard titulo="API configurada" activo={estado.apiConfigurada} icono={KeyRound} />
        <EstadoCard titulo="Ruta protegida" activo={estado.secretoConfigurado} icono={CheckCircle2} />
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3"><Radio className="h-5 w-5 text-blue-700" /><Badge variant="blue">{estado.modoProveedor}</Badge></div>
          <p className="mt-4 text-sm font-bold text-slate-500">Fuente publica</p>
          <p className="mt-1 font-black text-slate-950">Liga {estado.ligaPrincipalId} · {estado.temporada}</p>
        </Card>
      </div>

      {estado.error && (
        <div className="mt-5 flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 p-4 font-bold text-amber-900">
          <AlertTriangle className="h-5 w-5" />{estado.error}
        </div>
      )}

      <Card className="mt-6 p-5">
        <h2 className="text-lg font-black">Ejecutar sincronización</h2>
        <p className="mb-4 mt-1 text-sm text-slate-600">Usa “Recuperar partidos recientes” cuando el servidor haya estado apagado. Puede actualizar todas las competiciones nacionales, revisar los clubes paraguayos en torneos internacionales y completar los detalles de los últimos diez días.</p>
        <IntegrationTester
          ligas={estado.ligas}
          temporadaInicial={estado.temporada}
          costos={costos}
          cuotaRestante={ultima?.solicitudesRestantes ?? null}
        />
      </Card>

      <ColaSincronizacion lotes={cola.lotes} trabajos={cola.trabajos} />

      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metrica titulo="Competiciones" valor={estado.catalogo.competiciones} />
        <Metrica titulo="Temporadas" valor={estado.catalogo.temporadas} />
        <Metrica titulo="Equipos" valor={estado.catalogo.equipos} />
        <Metrica titulo="Selecciones" valor={estado.catalogo.selecciones} />
        <Metrica titulo="Jugadores" valor={estado.catalogo.jugadores} />
        <Metrica titulo="Entrenadores" valor={estado.catalogo.entrenadores} />
        <Metrica titulo="Transferencias" valor={estado.catalogo.transferencias} />
        <Metrica titulo="Partidos" valor={estado.catalogo.partidos} />
        <Metrica titulo="Torneos internacionales" valor={estado.catalogo.competicionesInternacionales} />
        <Metrica titulo="Snapshots" valor={estado.snapshotsTotal} />
      </section>

      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-lg font-black">Snapshots recientes</h2>
          <p className="text-sm text-slate-600">
            Ultimos {estado.snapshots.length} de {estado.snapshotsTotal.toLocaleString("es-PY")} recursos persistidos para las paginas publicas.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 text-white"><tr><th className="p-3">Recurso</th><th className="p-3">Resultados</th><th className="p-3">Obtenido</th><th className="p-3">Vigencia</th><th className="p-3">Cuota restante</th></tr></thead>
            <tbody>
              {estado.snapshots.map((snapshot) => (
                <tr key={snapshot.clave} className="border-b border-slate-100">
                  <td className="p-3 font-bold">{snapshot.recurso}</td>
                  <td className="p-3">{snapshot.resultados}</td>
                  <td className="p-3">{snapshot.obtenidoEn.toLocaleString("es-PY")}</td>
                  <td className="p-3"><Badge variant={snapshot.vigente ? "green" : "outline"}>{snapshot.vigente ? "Vigente" : "Expirado"}</Badge></td>
                  <td className="p-3">{snapshot.solicitudesRestantes ?? "-"}</td>
                </tr>
              ))}
              {estado.snapshots.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-slate-500">Aun no hay datos sincronizados.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-6 p-5">
        <h2 className="text-lg font-black">Ultima ejecucion</h2>
        <p className="mt-2 text-sm text-slate-600">
          {ultima
            ? `${ultima.estado} · ${ultima.solicitudesRealizadas} consultas · ${ultima.recursosActualizados} recursos · ${ultima.solicitudesRestantes ?? "?"} restantes`
            : "Todavia no se ejecuto una sincronizacion."}
        </p>
      </Card>
    </AdminLayout>
  );
}

function Metrica({ titulo, valor }: { titulo: string; valor: number }) {
  return <div className="border-l-2 border-red-700 bg-white px-4 py-3"><p className="text-xs font-bold uppercase text-slate-400">{titulo}</p><p className="mt-1 text-2xl font-black text-slate-950">{valor.toLocaleString("es-PY")}</p></div>;
}

function EstadoCard({ titulo, activo, icono: Icono }: { titulo: string; activo: boolean; icono: typeof Database }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3"><Icono className={`h-5 w-5 ${activo ? "text-emerald-700" : "text-amber-700"}`} /><Badge variant={activo ? "green" : "gold"}>{activo ? "Listo" : "Pendiente"}</Badge></div>
      <p className="mt-4 font-black text-slate-950">{titulo}</p>
    </Card>
  );
}

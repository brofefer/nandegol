"use client";

import { useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Liga = { id: number; nombre: string };

type CostoModo = {
  modo: string;
  ejecuciones: number;
  ejecucionesCorrectas: number;
  promedioConsultas: number | null;
  maximoConsultas: number | null;
  estimacionConfiable: boolean;
};

// Por encima de este costo estimado se exige confirmacion. La cuota de
// API-Football es diaria: gastarla por error deja el sitio sin actualizaciones
// el resto del dia.
const CONSULTAS_PARA_CONFIRMAR = 100;

const DESCRIPCIONES_MODO: Record<string, string> = {
  recuperar: "Importa el fixture disponible, actualiza marcadores y recupera los detalles recientes.",
  prueba: "Importa nuevamente una sola competición y temporada.",
  detalles: "Completa eventos, alineaciones y estadísticas de partidos ya guardados. No incorpora jornadas nuevas.",
  diaria: "Actualiza las competiciones nacionales incluidas en la operación diaria.",
  "en-vivo": "Actualiza marcadores y detalles de los encuentros que están en ventana de juego.",
};

export function IntegrationTester({
  ligas,
  temporadaInicial,
  costos,
  cuotaRestante,
}: {
  ligas: Liga[];
  temporadaInicial: number;
  costos: Record<string, CostoModo>;
  cuotaRestante: number | null;
}) {
  const router = useRouter();
  const [modo, setModo] = useState("recuperar");
  const [confirmado, setConfirmado] = useState(false);
  const clausura = ligas.find((liga) => /clausura/i.test(liga.nombre));
  const [ligaId, setLigaId] = useState("todas");
  const [temporada, setTemporada] = useState(String(temporadaInicial));
  const [cargando, setCargando] = useState(false);
  // Desactivado por defecto: forzar descarta el cache vigente y cada operacion
  // vuelve a gastar cuota de la API aunque el dato ya este guardado.
  const [forzar, setForzar] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [detalles, setDetalles] = useState<string[]>([]);
  const [error, setError] = useState(false);

  const costo = costos[modo];
  const estimado = costo?.promedioConsultas ?? null;
  // Sin historial no hay estimacion, y eso tambien obliga a confirmar: se estaria
  // ejecutando una operacion cuyo costo nadie midio.
  const requiereConfirmacion =
    !costo?.estimacionConfiable || (estimado !== null && estimado >= CONSULTAS_PARA_CONFIRMAR);
  const excedeCuota =
    cuotaRestante !== null && costo?.maximoConsultas !== null && costo?.maximoConsultas !== undefined
      ? costo.maximoConsultas > cuotaRestante
      : false;

  function cambiarModo(nuevoModo: string) {
    setModo(nuevoModo);
    setConfirmado(false);
    if (nuevoModo === "prueba" && ligaId === "todas") {
      setLigaId(String(clausura?.id ?? ligas[0]?.id ?? 252));
    }
  }

  async function sincronizar() {
    setCargando(true);
    setMensaje(null);
    setDetalles([]);
    setError(false);
    try {
      const respuesta = await fetch("/api/integracion/sincronizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modo,
          ligaId: (modo === "prueba" || modo === "recuperar") && ligaId !== "todas"
            ? Number(ligaId)
            : undefined,
          temporada: Number(temporada),
          forzar,
        }),
      });
      const tipoContenido = respuesta.headers.get("content-type") ?? "";
      const contenido = await respuesta.text();
      if (!tipoContenido.includes("application/json")) {
        const explicacion = respuesta.status === 404
          ? "La ruta de sincronización no está disponible. Reinicia el servidor de Ñandegol y vuelve a intentarlo."
          : `El servidor devolvió una respuesta inesperada (HTTP ${respuesta.status}).`;
        throw new Error(explicacion);
      }

      let datos: {
        estado?: string;
        recursosActualizados?: number;
        solicitudesRealizadas?: number;
        solicitudesRestantes?: number | null;
        detalles?: string[];
        errores?: string[];
        error?: string;
      };
      try {
        datos = JSON.parse(contenido) as typeof datos;
      } catch {
        throw new Error(`La sincronización devolvió datos incompletos (HTTP ${respuesta.status}).`);
      }
      if (!respuesta.ok) throw new Error(datos.error ?? "La sincronización no pudo completarse.");
      setMensaje(
        `${datos.estado}: ${datos.recursosActualizados ?? 0} recursos, ${datos.solicitudesRealizadas ?? 0} consultas, ${datos.solicitudesRestantes ?? "?"} restantes.`,
      );
      setDetalles([...(datos.detalles ?? []), ...(datos.errores ?? [])]);
      router.refresh();
    } catch (err) {
      setError(true);
      setMensaje(err instanceof Error ? err.message : "Error desconocido.");
    } finally {
      setCargando(false);
      // Se exige confirmar de nuevo: un segundo clic no deberia repetir una
      // operacion costosa sin que el usuario lo decida otra vez.
      setConfirmado(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-950">
        <strong>Para traer próximos partidos o recuperar días sin conexión:</strong>{" "}
        utiliza “Fixture y resultados”, elige la competición y pulsa Sincronizar. La operación
        de detalles solo completa partidos que ya están guardados.
      </div>
      <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_140px_minmax(260px,1fr)_auto] md:items-end">
        <Campo etiqueta="Operación">
          <Select value={modo} onValueChange={cambiarModo}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="recuperar">Fixture y resultados</SelectItem>
              <SelectItem value="prueba">Prueba controlada</SelectItem>
              <SelectItem value="catalogo">Catálogo Paraguay</SelectItem>
              <SelectItem value="selecciones">Selecciones paraguayas</SelectItem>
              <SelectItem value="planteles">Planteles y transferencias</SelectItem>
              <SelectItem value="internacional">Clubes en copas internacionales</SelectItem>
              <SelectItem value="detalles">Completar detalles de partidos</SelectItem>
              <SelectItem value="jugadores">Estadísticas de jugadores</SelectItem>
              <SelectItem value="historico">Histórico desde temporada</SelectItem>
              <SelectItem value="paraguay">Paraguay completo</SelectItem>
              <SelectItem value="diaria">Sincronización diaria</SelectItem>
              <SelectItem value="en-vivo">Partidos en vivo</SelectItem>
            </SelectContent>
          </Select>
        </Campo>
        <Campo etiqueta={modo === "historico" ? "Desde temporada" : "Temporada"}>
          <Input
            type="number"
            min="2000"
            max={new Date().getFullYear() + 1}
            value={temporada}
            onChange={(event) => setTemporada(event.target.value)}
            disabled={modo === "catalogo" || modo === "paraguay" || modo === "en-vivo"}
          />
        </Campo>
        <Campo etiqueta="Competición">
          <Select value={ligaId} onValueChange={setLigaId} disabled={modo !== "prueba" && modo !== "recuperar"}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas las competiciones nacionales</SelectItem>
              {ligas.map((liga) => <SelectItem key={liga.id} value={String(liga.id)}>{liga.nombre} ({liga.id})</SelectItem>)}
            </SelectContent>
          </Select>
        </Campo>
        <Button
          onClick={sincronizar}
          disabled={cargando || (requiereConfirmacion && !confirmado)}
          className="md:min-w-36"
        >
          <RefreshCw className={`h-4 w-4 ${cargando ? "animate-spin" : ""}`} />
          {cargando ? "Sincronizando" : "Sincronizar"}
        </Button>
      </div>
      <p className="text-xs text-slate-500">
        {DESCRIPCIONES_MODO[modo] ?? "Sincroniza el recurso seleccionado respetando la cuota disponible."}
      </p>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={forzar}
          onChange={(event) => setForzar(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-red-700"
        />
        <span>
          <strong className="font-bold">Ignorar el caché y volver a descargar</strong>
          <span className="block text-xs text-slate-500">
            Solo si sospechás que el dato guardado quedó mal. Descarta el caché vigente y vuelve a
            consumir cuota de la API, incluso para lo que ya está al día.
          </span>
        </span>
      </label>

      <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-sm">
        <p className="font-black text-slate-900">Costo estimado</p>
        {costo?.estimacionConfiable ? (
          <p className="mt-1 text-slate-700">
            Las {costo.ejecucionesCorrectas} ejecución(es) correcta(s) de esta operación gastaron{" "}
            <strong>{estimado} consultas en promedio</strong> y hasta {costo.maximoConsultas} en el
            peor caso.
            {cuotaRestante !== null && <> Cuota restante en la última medición: {cuotaRestante}.</>}
          </p>
        ) : (
          <p className="mt-1 text-amber-900">
            <strong>Sin estimación.</strong> Esta operación no tiene ninguna ejecución correcta
            registrada, así que nadie midió cuánta cuota consume. Conviene probarla cuando quede
            bastante cuota disponible en el día.
          </p>
        )}

        {excedeCuota && (
          <p className="mt-2 flex items-start gap-2 rounded-md bg-red-50 px-3 py-2 font-bold text-red-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            En su peor caso esta operación necesita más consultas que la cuota restante. Puede quedar
            a mitad de camino.
          </p>
        )}

        {requiereConfirmacion && (
          <label className="mt-3 flex items-start gap-2 font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={confirmado}
              onChange={(event) => setConfirmado(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-red-700"
            />
            <span>
              Entiendo el costo y quiero ejecutarla
              <span className="block text-xs font-normal text-slate-500">
                La cuota de API-Football es diaria: si se agota, el sitio deja de actualizarse hasta
                mañana.
              </span>
            </span>
          </label>
        )}
      </div>
      {/* El resultado llega despues de la peticion, asi que se anuncia por
          aria-live: sin eso un lector de pantalla no informa que termino. */}
      <p
        role="status"
        aria-live="polite"
        className={
          mensaje
            ? `rounded-md px-3 py-2 text-sm font-bold ${error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`
            : "sr-only"
        }
      >
        {mensaje ?? (cargando ? "Sincronizando." : "")}
      </p>
      {detalles.length > 0 && (
        <div className="max-h-64 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-black uppercase text-slate-500">Detalle de ejecución</p>
          <ul className="grid gap-1 text-xs text-slate-600">
            {detalles.map((detalle, indice) => <li key={`${detalle}-${indice}`}>• {detalle}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

function Campo({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-xs font-bold text-slate-500">
      {etiqueta}
      {children}
    </label>
  );
}

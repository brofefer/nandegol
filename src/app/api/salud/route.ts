import { autorizadoOperativo } from "@/lib/admin/autorizacion-operativa";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Umbral para considerar la sincronizacion atrasada. Se toma de una variable
// para poder ajustarlo sin redeploy segun el ritmo real de las competiciones.
const HORAS_MAXIMAS_SIN_SINCRONIZAR = Number(process.env.NANDEGOL_HORAS_SIN_SINCRONIZAR ?? 24);

/**
 * Sonda de salud para el monitoreo de la VPS.
 *
 * Es privada por dos motivos: informa el estado interno del sistema, y una
 * sonda sin autenticar es en si misma una via para provocar carga en la base.
 *
 * El codigo de estado es la senal principal: 200 cuando todo responde y 503
 * cuando algo falla, para que el monitoreo actue sin interpretar el cuerpo.
 */
export async function GET(request: Request) {
  if (!(await autorizadoOperativo(request, "integracion.ejecutar"))) {
    return Response.json({ error: "No autorizado." }, { status: 401 });
  }

  const problemas: string[] = [];

  const iniciado = Date.now();
  let baseOk = true;
  let latenciaMs: number | null = null;
  try {
    await db.$queryRaw`SELECT 1`;
    latenciaMs = Date.now() - iniciado;
  } catch {
    baseOk = false;
    problemas.push("La base de datos no responde.");
  }

  let sincronizacion: {
    ultimaCorrecta: Date | null;
    haceHoras: number | null;
    atrasada: boolean;
    bloqueoActivo: boolean;
  } = { ultimaCorrecta: null, haceHoras: null, atrasada: false, bloqueoActivo: false };

  if (baseOk) {
    const [ultima, bloqueo] = await Promise.all([
      db.ejecucionSincronizacion.findFirst({
        where: { estado: { in: ["COMPLETADA", "PARCIAL"] }, solicitudesRealizadas: { gt: 0 } },
        orderBy: { iniciadaEn: "desc" },
        select: { iniciadaEn: true },
      }),
      db.bloqueoSincronizacion.findFirst({ select: { adquiridoEn: true, latidoEn: true } }),
    ]);

    const haceHoras = ultima
      ? Math.round(((Date.now() - ultima.iniciadaEn.getTime()) / 3_600_000) * 10) / 10
      : null;
    const atrasada = haceHoras === null || haceHoras > HORAS_MAXIMAS_SIN_SINCRONIZAR;

    sincronizacion = {
      ultimaCorrecta: ultima?.iniciadaEn ?? null,
      haceHoras,
      atrasada,
      bloqueoActivo: Boolean(bloqueo),
    };

    if (atrasada) {
      problemas.push(
        ultima
          ? `La ultima sincronizacion con consultas fue hace ${haceHoras} h.`
          : "No hay ninguna sincronizacion con consultas registrada.",
      );
    }
  }

  // Una sincronizacion atrasada degrada el servicio pero no lo interrumpe: el
  // sitio sigue sirviendo lo ultimo que tiene guardado. Solo la base caida
  // impide responder, y es lo unico que devuelve 503.
  const estado = !baseOk ? "error" : problemas.length > 0 ? "degradado" : "ok";

  return Response.json(
    {
      estado,
      base: { ok: baseOk, latenciaMs },
      sincronizacion,
      problemas,
      comprobadoEn: new Date(),
    },
    {
      status: baseOk ? 200 : 503,
      headers: { "Cache-Control": "no-store, max-age=0" },
    },
  );
}

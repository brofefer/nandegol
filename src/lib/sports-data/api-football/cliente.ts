import "server-only";

import { CONFIGURACION_API_FOOTBALL } from "@/lib/sports-data/api-football/config";
import type {
  EstadoCuentaApi,
  MetadatosConsultaApi,
  RespuestaApiFootball,
  ResultadoConsultaApi,
} from "@/lib/sports-data/api-football/types";

export class ErrorApiFootball extends Error {
  constructor(
    message: string,
    public readonly codigoHttp: number | null = null,
    public readonly reintentable = false,
    public readonly intentos = 0,
    public readonly solicitudesRestantes: number | null = null,
  ) {
    super(message);
    this.name = "ErrorApiFootball";
  }
}

function numeroCabecera(headers: Headers, nombre: string) {
  const valor = headers.get(nombre);
  if (valor === null) return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function tieneErrores(errores: unknown) {
  if (Array.isArray(errores)) return errores.length > 0;
  return Boolean(errores && typeof errores === "object" && Object.keys(errores).length > 0);
}

function mensajeErrores(errores: unknown) {
  if (!tieneErrores(errores)) return "";
  const texto = JSON.stringify(errores);
  const clave = CONFIGURACION_API_FOOTBALL.claveApi;
  return (clave ? texto.replaceAll(clave, "[CREDENCIAL_OCULTA]") : texto).slice(0, 600);
}

function construirUrl(endpoint: string, parametros: Record<string, string | number>) {
  // La URL base es una constante deliberadamente cerrada. De esta forma una
  // variable manipulada no puede enviar la credencial a un servidor ajeno.
  const url = new URL(endpoint, `${CONFIGURACION_API_FOOTBALL.baseUrl}/`);
  for (const [clave, valor] of Object.entries(parametros)) {
    url.searchParams.set(clave, String(valor));
  }
  return url;
}

function obtenerMetadatos(headers: Headers, intentos: number): MetadatosConsultaApi {
  return {
    intentos,
    limiteDiario: numeroCabecera(headers, "x-ratelimit-requests-limit"),
    solicitudesRestantes: numeroCabecera(headers, "x-ratelimit-requests-remaining"),
    limitePorMinuto: numeroCabecera(headers, "x-ratelimit-limit"),
    restantesPorMinuto: numeroCabecera(headers, "x-ratelimit-remaining"),
  };
}

export async function consultarApiFootball<T>(
  endpoint: string,
  parametros: Record<string, string | number> = {},
): Promise<ResultadoConsultaApi<T>> {
  const clave = CONFIGURACION_API_FOOTBALL.claveApi;
  if (!clave) {
    throw new ErrorApiFootball("API-Football no esta configurada en el servidor.");
  }

  const url = construirUrl(endpoint, parametros);
  let ultimoError: ErrorApiFootball | null = null;

  for (let intento = 1; intento <= 2; intento += 1) {
    try {
      const respuesta = await fetch(url, {
        method: "GET",
        headers: { "x-apisports-key": clave },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });

      if (respuesta.status === 204) {
        return {
          datos: {
            get: endpoint,
            parameters: parametros as Record<string, string>,
            errors: [],
            results: 0,
            paging: { current: 1, total: 1 },
            response: [],
          },
          metadatos: obtenerMetadatos(respuesta.headers, intento),
        };
      }

      if (!respuesta.ok) {
        const reintentable = respuesta.status === 499 || respuesta.status >= 500;
        throw new ErrorApiFootball(
          `API-Football respondio con HTTP ${respuesta.status}.`,
          respuesta.status,
          reintentable,
          intento,
          numeroCabecera(respuesta.headers, "x-ratelimit-requests-remaining"),
        );
      }

      const datos = (await respuesta.json()) as RespuestaApiFootball<T>;
      if (tieneErrores(datos.errors)) {
        throw new ErrorApiFootball(
          `API-Football rechazo la consulta: ${mensajeErrores(datos.errors)}`,
          respuesta.status,
          false,
          intento,
          numeroCabecera(respuesta.headers, "x-ratelimit-requests-remaining"),
        );
      }

      return { datos, metadatos: obtenerMetadatos(respuesta.headers, intento) };
    } catch (error) {
      ultimoError =
        error instanceof ErrorApiFootball
          ? error
          : new ErrorApiFootball(
              error instanceof Error ? `No se pudo consultar API-Football: ${error.message}` : "Error de red desconocido.",
              null,
              true,
              intento,
            );

      if (!ultimoError.reintentable || intento === 2) throw ultimoError;
      await new Promise((resolver) => setTimeout(resolver, 500 * intento));
    }
  }

  throw ultimoError ?? new ErrorApiFootball("No se pudo completar la consulta.");
}

export async function consultarEstadoCuenta() {
  const resultado = await consultarApiFootball<EstadoCuentaApi>("status");
  // A diferencia del resto de endpoints, /status puede devolver `response`
  // como objeto directo en lugar de lista, segun la version de la cuenta.
  const respuesta = resultado.datos.response as unknown;
  const estado = (Array.isArray(respuesta) ? respuesta[0] : respuesta) as EstadoCuentaApi | undefined;
  const consumidas = estado?.requests?.current ?? null;
  const limite = estado?.requests?.limit_day ?? null;

  return {
    plan: estado?.subscription?.plan ?? "Desconocido",
    activa: estado?.subscription?.active ?? false,
    consumidas,
    limite,
    restantes: consumidas !== null && limite !== null ? Math.max(0, limite - consumidas) : null,
  };
}

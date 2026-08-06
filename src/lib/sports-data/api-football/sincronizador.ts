import "server-only";

import { db } from "@/lib/db";
import { instanteDesdeApiFootball } from "@/lib/fecha-hora";
import {
  ESTADOS_EN_JUEGO,
  HORAS_PREPARACION_DIARIA,
  faseDePartido,
  resumirVentanas,
  type FasePartido,
} from "@/lib/sports-data/api-football/ventanas";
import { obtenerSnapshot, guardarSnapshot } from "@/lib/sports-data/api-football/cache";
import { consultarApiFootball, consultarEstadoCuenta, ErrorApiFootball } from "@/lib/sports-data/api-football/cliente";
import {
  apiFootballConfigurada,
  CONFIGURACION_API_FOOTBALL,
  esLigaPermitida,
  LIGAS_API_FOOTBALL,
  obtenerLigaPrincipal,
} from "@/lib/sports-data/api-football/config";
import { crearClaveSnapshot, type RecursoApiFootball } from "@/lib/sports-data/api-football/recursos";
import type {
  CoberturaLigaApi,
  EntrenadorApi,
  EquipoApi,
  EventoFixtureApi,
  FixtureApi,
  JugadorRankingApi,
  LigaApi,
  PlantelApi,
  RespuestaApiFootball,
  TransferenciaApi,
} from "@/lib/sports-data/api-football/types";

export type ModoSincronizacion = "recuperar" | "prueba" | "diaria" | "en-vivo" | "catalogo" | "selecciones" | "planteles" | "internacional" | "detalles" | "jugadores" | "historico" | "paraguay";

type OpcionesSincronizacion = {
  modo: ModoSincronizacion;
  ligaId?: number;
  temporada?: number;
  forzar?: boolean;
};

type ContextoSincronizacion = {
  solicitudesRealizadas: number;
  solicitudesRestantes: number | null;
  recursosActualizados: number;
  detalles: string[];
  errores: string[];
};

const DURACIONES = {
  "catalogo-ligas": 12 * 60 * 60,
  "catalogo-equipos": 7 * 24 * 60 * 60,
  "equipos-competicion": 7 * 24 * 60 * 60,
  "partidos-equipo": 6 * 60 * 60,
  "plantel-equipo": 7 * 24 * 60 * 60,
  "entrenador-equipo": 7 * 24 * 60 * 60,
  "transferencias-equipo": 7 * 24 * 60 * 60,
  "detalle-partidos": 6 * 60 * 60,
  "jugadores-estadisticas": 24 * 60 * 60,
  lesiones: 4 * 60 * 60,
  ligas: 6 * 60 * 60,
  equipos: 7 * 24 * 60 * 60,
  partidos: 24 * 60 * 60,
  "partidos-en-vivo": 3 * 60,
  "eventos-en-vivo": 15,
  "alineaciones-en-vivo": 15 * 60,
  "estadisticas-en-vivo": 30,
  tabla: 60 * 60,
  goleadores: 24 * 60 * 60,
  asistidores: 24 * 60 * 60,
  "tarjetas-amarillas": 24 * 60 * 60,
  "tarjetas-rojas": 24 * 60 * 60,
} satisfies Record<RecursoApiFootball, number>;

function categoriaEquipo(nombre: string, nacional: boolean) {
  const normalizado = nombre.toUpperCase();
  const juvenil = normalizado.match(/U(17|19|20|23)/)?.[1];
  const femenino = /(^|\s)W($|\s)/.test(normalizado);
  if (nacional && juvenil) return `SELECCION_SUB_${juvenil}${femenino ? "_FEMENINA" : ""}`;
  if (nacional) return femenino ? "SELECCION_FEMENINA" : "SELECCION_ABSOLUTA";
  if (juvenil) return `CLUB_SUB_${juvenil}`;
  return femenino ? "CLUB_FEMENINO" : "CLUB";
}

async function guardarEquiposCatalogo(equipos: EquipoApi[]) {
  for (const item of equipos) {
    const equipo = item.team;
    const estadio = item.venue;
    const esSeleccion = equipo.national === true || /^Paraguay(?:\s|$)/i.test(equipo.name);
    await db.equipoExterno.upsert({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: equipo.id } },
      create: {
        externoId: equipo.id,
        nombre: equipo.name,
        codigo: equipo.code,
        pais: equipo.country ?? "Paraguay",
        nacional: esSeleccion,
        categoria: categoriaEquipo(equipo.name, esSeleccion),
        fundado: equipo.founded,
        logoUrl: equipo.logo,
        estadioId: estadio?.id,
        estadio: estadio?.name,
        direccion: estadio?.address,
        ciudad: estadio?.city,
        capacidad: estadio?.capacity,
        imagenEstadio: estadio?.image,
      },
      update: {
        nombre: equipo.name,
        codigo: equipo.code,
        pais: equipo.country ?? "Paraguay",
        nacional: esSeleccion,
        categoria: categoriaEquipo(equipo.name, esSeleccion),
        fundado: equipo.founded,
        logoUrl: equipo.logo,
        estadioId: estadio?.id,
        estadio: estadio?.name,
        direccion: estadio?.address,
        ciudad: estadio?.city,
        capacidad: estadio?.capacity,
        imagenEstadio: estadio?.image,
        activo: true,
      },
    });
  }
}

async function guardarParticipacionesTemporada(
  ligaId: number,
  temporada: number,
  equipos: EquipoApi[],
) {
  const temporadaDb = await db.temporadaCompeticionExterna.findFirst({
    where: {
      anio: temporada,
      competicion: { proveedor: "API_FOOTBALL", externoId: ligaId },
    },
  });
  if (!temporadaDb) return;

  for (const equipo of equipos) {
    const equipoDb = await db.equipoExterno.findUnique({
      where: {
        proveedor_externoId: {
          proveedor: "API_FOOTBALL",
          externoId: equipo.team.id,
        },
      },
    });
    if (!equipoDb) continue;

    await db.participacionEquipoExterna.upsert({
      where: {
        temporadaId_equipoId: {
          temporadaId: temporadaDb.id,
          equipoId: equipoDb.id,
        },
      },
      create: { temporadaId: temporadaDb.id, equipoId: equipoDb.id },
      update: {},
    });
  }
}

async function guardarCompeticionesCatalogo(ligas: LigaApi[]) {
  for (const item of ligas) {
    const competicion = await db.competicionExterna.upsert({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: item.league.id } },
      create: {
        externoId: item.league.id,
        nombre: item.league.name,
        tipo: item.league.type,
        pais: item.country.name,
        codigoPais: item.country.code,
        logoUrl: item.league.logo,
        banderaUrl: item.country.flag,
      },
      update: {
        nombre: item.league.name,
        tipo: item.league.type,
        pais: item.country.name,
        codigoPais: item.country.code,
        logoUrl: item.league.logo,
        banderaUrl: item.country.flag,
        activa: true,
      },
    });

    for (const temporada of item.seasons) {
      await db.temporadaCompeticionExterna.upsert({
        where: { competicionId_anio: { competicionId: competicion.id, anio: temporada.year } },
        create: {
          competicionId: competicion.id,
          anio: temporada.year,
          inicio: temporada.start,
          fin: temporada.end,
          actual: temporada.current === true,
          cobertura: JSON.stringify(temporada.coverage ?? {}),
        },
        update: {
          inicio: temporada.start,
          fin: temporada.end,
          actual: temporada.current === true,
          cobertura: JSON.stringify(temporada.coverage ?? {}),
          ultimaRevision: new Date(),
        },
      });
    }
  }
}

async function guardarPlanteles(respuestas: PlantelApi[]) {
  for (const respuesta of respuestas) {
    if (!respuesta?.team?.id || !Array.isArray(respuesta.players)) continue;
    const equipo = await db.equipoExterno.findUnique({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: respuesta.team.id } },
    });
    if (!equipo) continue;
    await db.plantelEquipoExterno.updateMany({ where: { equipoId: equipo.id }, data: { activo: false } });

    for (const item of respuesta.players) {
      const jugador = await db.jugadorExterno.upsert({
        where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: item.id } },
        create: { externoId: item.id, nombre: item.name, edad: item.age, fotoUrl: item.photo },
        update: { nombre: item.name, edad: item.age, fotoUrl: item.photo, activo: true },
      });
      await db.plantelEquipoExterno.upsert({
        where: { equipoId_jugadorId: { equipoId: equipo.id, jugadorId: jugador.id } },
        create: { equipoId: equipo.id, jugadorId: jugador.id, numero: item.number, posicion: item.position },
        update: { numero: item.number, posicion: item.position, activo: true },
      });
    }
  }
}

async function guardarEntrenadores(respuestas: EntrenadorApi[], equipoExternoId: number) {
  const equipo = await db.equipoExterno.findUnique({
    where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: equipoExternoId } },
  });
  if (!equipo) return;
  await db.equipoEntrenadorExterno.updateMany({ where: { equipoId: equipo.id }, data: { activo: false } });

  for (const item of respuestas) {
    const entrenador = await db.entrenadorExterno.upsert({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: item.id } },
      create: {
        externoId: item.id,
        nombre: item.name,
        edad: item.age,
        fechaNacimiento: item.birth?.date,
        lugarNacimiento: item.birth?.place,
        paisNacimiento: item.birth?.country,
        nacionalidad: item.nationality,
        altura: item.height,
        peso: item.weight,
        fotoUrl: item.photo,
      },
      update: {
        nombre: item.name,
        edad: item.age,
        fechaNacimiento: item.birth?.date,
        lugarNacimiento: item.birth?.place,
        paisNacimiento: item.birth?.country,
        nacionalidad: item.nationality,
        altura: item.height,
        peso: item.weight,
        fotoUrl: item.photo,
        activo: true,
      },
    });
    await db.equipoEntrenadorExterno.upsert({
      where: { equipoId_entrenadorId: { equipoId: equipo.id, entrenadorId: entrenador.id } },
      create: { equipoId: equipo.id, entrenadorId: entrenador.id },
      update: { activo: true },
    });
  }
}

async function guardarTransferencias(respuestas: TransferenciaApi[]) {
  for (const respuesta of respuestas) {
    for (const movimiento of respuesta.transfers) {
      const origen = movimiento.teams.out;
      const destino = movimiento.teams.in;
      const clave = [respuesta.player.id ?? respuesta.player.name, movimiento.date, origen?.id ?? "-", destino?.id ?? "-", movimiento.type ?? "-"].join(":");
      await db.transferenciaExterna.upsert({
        where: { claveExterna: clave },
        create: {
          claveExterna: clave,
          jugadorExternoId: respuesta.player.id,
          jugadorNombre: respuesta.player.name,
          fecha: movimiento.date,
          tipo: movimiento.type,
          equipoOrigenId: origen?.id,
          equipoOrigen: origen?.name,
          logoOrigen: origen?.logo,
          equipoDestinoId: destino?.id,
          equipoDestino: destino?.name,
          logoDestino: destino?.logo,
          actualizadoEnApi: respuesta.update,
        },
        update: {
          jugadorNombre: respuesta.player.name,
          tipo: movimiento.type,
          equipoOrigen: origen?.name,
          logoOrigen: origen?.logo,
          equipoDestino: destino?.name,
          logoDestino: destino?.logo,
          actualizadoEnApi: respuesta.update,
        },
      });
    }
  }
}

async function guardarPartidos(respuestas: FixtureApi[]) {
  for (const item of respuestas) {
    const competicion = await db.competicionExterna.upsert({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: item.league.id } },
      create: {
        externoId: item.league.id,
        nombre: item.league.name,
        tipo: "Desconocido",
        pais: item.league.country ?? "Internacional",
        logoUrl: item.league.logo,
      },
      update: { nombre: item.league.name, logoUrl: item.league.logo, activa: true },
    });
    await db.temporadaCompeticionExterna.upsert({
      where: { competicionId_anio: { competicionId: competicion.id, anio: item.league.season } },
      create: { competicionId: competicion.id, anio: item.league.season, cobertura: "{}" },
      update: { ultimaRevision: new Date() },
    });
    await db.partidoExterno.upsert({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: item.fixture.id } },
      create: {
        externoId: item.fixture.id,
        competicionExternoId: item.league.id,
        competicionNombre: item.league.name,
        competicionPais: item.league.country,
        temporada: item.league.season,
        ronda: item.league.round,
        // Se guarda el instante en UTC: la API responde la hora local con un
        // desfase que ya no rige en Paraguay, y mezclar formatos hacia que el
        // mismo partido se leyera con horas distintas segun el consumidor.
        fechaHora: (instanteDesdeApiFootball(item.fixture.date) ?? new Date(item.fixture.date)).toISOString(),
        zonaHoraria: item.fixture.timezone,
        arbitro: item.fixture.referee,
        estadioExternoId: item.fixture.venue?.id,
        estadio: item.fixture.venue?.name,
        ciudad: item.fixture.venue?.city,
        estado: item.fixture.status.short,
        minuto: item.fixture.status.elapsed,
        localExternoId: item.teams.home.id,
        localNombre: item.teams.home.name,
        localLogoUrl: item.teams.home.logo,
        golesLocal: item.goals.home,
        visitanteExternoId: item.teams.away.id,
        visitanteNombre: item.teams.away.name,
        visitanteLogoUrl: item.teams.away.logo,
        golesVisitante: item.goals.away,
        datosMarcador: JSON.stringify(item.score ?? {}),
        datosEventos: item.events ? JSON.stringify(item.events) : null,
        datosAlineaciones: item.lineups ? JSON.stringify(item.lineups) : null,
        datosEstadisticas: item.statistics ? JSON.stringify(item.statistics) : null,
      },
      update: {
        competicionExternoId: item.league.id,
        competicionNombre: item.league.name,
        competicionPais: item.league.country,
        temporada: item.league.season,
        ronda: item.league.round,
        // Se guarda el instante en UTC: la API responde la hora local con un
        // desfase que ya no rige en Paraguay, y mezclar formatos hacia que el
        // mismo partido se leyera con horas distintas segun el consumidor.
        fechaHora: (instanteDesdeApiFootball(item.fixture.date) ?? new Date(item.fixture.date)).toISOString(),
        zonaHoraria: item.fixture.timezone,
        arbitro: item.fixture.referee,
        estadioExternoId: item.fixture.venue?.id,
        estadio: item.fixture.venue?.name,
        ciudad: item.fixture.venue?.city,
        estado: item.fixture.status.short,
        minuto: item.fixture.status.elapsed,
        localNombre: item.teams.home.name,
        localLogoUrl: item.teams.home.logo,
        golesLocal: item.goals.home,
        visitanteNombre: item.teams.away.name,
        visitanteLogoUrl: item.teams.away.logo,
        golesVisitante: item.goals.away,
        datosMarcador: JSON.stringify(item.score ?? {}),
        ...(item.events ? { datosEventos: JSON.stringify(item.events) } : {}),
        ...(item.lineups ? { datosAlineaciones: JSON.stringify(item.lineups) } : {}),
        ...(item.statistics ? { datosEstadisticas: JSON.stringify(item.statistics) } : {}),
      },
    });
  }
}

/**
 * Clasifica los partidos cercanos segun lo que corresponde hacer con ellos.
 *
 * El filtro por fecha va en la consulta y no en memoria: el minuto a minuto se
 * ejecuta cada pocos segundos, y traer la tabla completa de partidos en cada
 * pasada es trabajo puro para descartar casi todo.
 */
async function obtenerVentanaOperativa() {
  const idsLigas = LIGAS_API_FOOTBALL.map((liga) => liga.id);
  const ahora = Date.now();

  // fechaHora se guarda como texto y con dos formatos distintos (con desfase
  // explicito los importados, en UTC los cargados a mano), asi que comparar
  // cadenas completas no es fiable. Se acota por el prefijo de fecha, que si es
  // comparable en ambos, y el descarte fino lo hace faseDePartido.
  const dia = (desplazamientoMs: number) =>
    new Date(ahora + desplazamientoMs).toISOString().slice(0, 10);
  const desde = dia(-36 * 60 * 60_000);
  const hasta = dia(36 * 60 * 60_000);

  const partidos = await db.partidoExterno.findMany({
    where: {
      competicionExternoId: { in: idsLigas },
      OR: [
        // Un partido marcado en curso se considera aunque su horario quede
        // fuera del rango, por si la API arrastra un estado desactualizado.
        { estado: { in: [...ESTADOS_EN_JUEGO] } },
        { fechaHora: { gte: desde, lte: `${hasta}T99` } },
      ],
    },
    include: { ajusteEditorial: true },
    orderBy: { fechaHora: "asc" },
  });

  const clasificados = partidos.map((partido) => ({
    partido,
    fase: faseDePartido({
      estado: partido.ajusteEditorial?.estado ?? partido.estado,
      inicio: partido.ajusteEditorial?.fechaHora ?? partido.fechaHora,
      ahora,
    }),
  }));

  const resumen = resumirVentanas(clasificados.map((item) => item.fase));
  const de = (fase: FasePartido) => clasificados.filter((item) => item.fase === fase).map((item) => item.partido);

  return {
    ...resumen,
    // El minuto a minuto solo opera con partidos en juego o en ventana de
    // alineaciones; los meramente programados los atiende el ciclo diario.
    habilitada: resumen.activa,
    candidatos: [...de("en-juego"), ...de("alineaciones")],
    enVentanaAlineaciones: de("alineaciones"),
    partidosProgramados: de("programado"),
    // Lista completa de la ventana. La usa el minuto a minuto para detectar los
    // partidos que desaparecieron de /fixtures?live= y cerrar su estado.
    partidos,
    estadosActivos: ESTADOS_EN_JUEGO,
  };
}

async function obtenerCoberturaGuardada(ligaId: number, temporada: number) {
  const registro = await db.temporadaCompeticionExterna.findFirst({
    where: {
      anio: temporada,
      competicion: { proveedor: "API_FOOTBALL", externoId: ligaId },
    },
    select: { cobertura: true },
  });
  try {
    return JSON.parse(registro?.cobertura ?? "{}") as CoberturaLigaApi;
  } catch {
    return {} as CoberturaLigaApi;
  }
}

async function sincronizarDetallesEnVivo(
  partidos: FixtureApi[],
  contexto: ContextoSincronizacion,
  consultarAlineacionesPrevias = false,
) {
  const coberturas = new Map<string, CoberturaLigaApi>();

  for (const partido of partidos) {
    const claveCobertura = `${partido.league.id}-${partido.league.season}`;
    let cobertura = coberturas.get(claveCobertura);
    if (!cobertura) {
      cobertura = await obtenerCoberturaGuardada(partido.league.id, partido.league.season);
      coberturas.set(claveCobertura, cobertura);
    }
    const fixture = cobertura.fixtures;

    const datos: {
      datosEventos?: string;
      datosAlineaciones?: string;
      datosEstadisticas?: string;
    } = {};
    const parametros = { fixture: partido.fixture.id };

    if (fixture?.events === true) {
      const respuesta = await descargarRecurso<EventoFixtureApi>({
        contexto,
        recurso: "eventos-en-vivo",
        endpoint: "fixtures/events",
        parametrosApi: parametros,
        parametrosCache: parametros,
        forzar: false,
        reserva: 5,
      });
      if (respuesta) datos.datosEventos = JSON.stringify(respuesta.response);
    }
    if (fixture?.lineups === true || consultarAlineacionesPrevias) {
      const respuesta = await descargarRecurso<unknown>({
        contexto,
        recurso: "alineaciones-en-vivo",
        endpoint: "fixtures/lineups",
        parametrosApi: parametros,
        parametrosCache: parametros,
        forzar: false,
        reserva: 5,
      });
      // Una respuesta vacía no debe borrar una alineación válida obtenida antes.
      if (respuesta && respuesta.response.length > 0) {
        datos.datosAlineaciones = JSON.stringify(respuesta.response);
      }
    }
    if (fixture?.statistics_fixtures === true) {
      const respuesta = await descargarRecurso<unknown>({
        contexto,
        recurso: "estadisticas-en-vivo",
        endpoint: "fixtures/statistics",
        parametrosApi: parametros,
        parametrosCache: parametros,
        forzar: false,
        reserva: 5,
      });
      if (respuesta) datos.datosEstadisticas = JSON.stringify(respuesta.response);
    }

    if (Object.keys(datos).length > 0) {
      await db.partidoExterno.updateMany({
        where: { proveedor: "API_FOOTBALL", externoId: partido.fixture.id },
        data: datos,
      });
    }
  }
}

async function sincronizarPartidosRecientes(
  ligaId: number | undefined,
  temporada: number,
  contexto: ContextoSincronizacion,
  reserva: number,
) {
  const fechaDesde = new Date(Date.now() - 10 * 24 * 60 * 60_000)
    .toISOString()
    .slice(0, 10);
  const partidos = await db.partidoExterno.findMany({
    where: {
      proveedor: "API_FOOTBALL",
      ...(ligaId ? { competicionExternoId: ligaId } : {}),
      temporada,
      fechaHora: { gte: fechaDesde },
      estado: { in: ["FT", "AET", "PEN", "1H", "HT", "2H", "ET", "BT", "P", "INT", "LIVE"] },
    },
    select: { externoId: true },
    orderBy: { fechaHora: "asc" },
  });
  const detalles: FixtureApi[] = [];

  for (let indice = 0; indice < partidos.length; indice += 20) {
    const lote = partidos.slice(indice, indice + 20).map((partido) => partido.externoId).join("-");
    const respuesta = await descargarRecurso<FixtureApi>({
      contexto,
      recurso: "detalle-partidos",
      endpoint: "fixtures",
      parametrosApi: { ids: lote, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
      parametrosCache: { ids: lote, recuperacion: "si" },
      forzar: true,
      reserva,
    });
    detalles.push(...(respuesta?.response ?? []));
  }

  await guardarPartidos(detalles);
  await sincronizarDetallesEnVivo(detalles, contexto, true);
  contexto.detalles.push(
    `recuperación: ${detalles.length} partidos recientes ${ligaId ? `de liga ${ligaId}` : "de todas las competiciones"} procesados`,
  );
}

async function guardarPerfilesJugadores(respuestas: JugadorRankingApi[]) {
  for (const item of respuestas) {
    const jugador = item.player;
    await db.jugadorExterno.upsert({
      where: { proveedor_externoId: { proveedor: "API_FOOTBALL", externoId: jugador.id } },
      create: {
        externoId: jugador.id,
        nombre: jugador.name,
        edad: jugador.age,
        fechaNacimiento: jugador.birth?.date,
        lugarNacimiento: jugador.birth?.place,
        paisNacimiento: jugador.birth?.country,
        nacionalidad: jugador.nationality,
        altura: jugador.height,
        peso: jugador.weight,
        fotoUrl: jugador.photo,
      },
      update: {
        nombre: jugador.name,
        edad: jugador.age,
        fechaNacimiento: jugador.birth?.date,
        lugarNacimiento: jugador.birth?.place,
        paisNacimiento: jugador.birth?.country,
        nacionalidad: jugador.nationality,
        altura: jugador.height,
        peso: jugador.weight,
        fotoUrl: jugador.photo,
        activo: true,
      },
    });
  }
}

function textoError(error: unknown) {
  const mensaje = error instanceof Error ? error.message : "Error desconocido";
  const clave = CONFIGURACION_API_FOOTBALL.claveApi;
  return (clave ? mensaje.replaceAll(clave, "[CREDENCIAL_OCULTA]") : mensaje).slice(0, 700);
}

function obtenerCobertura(respuesta: RespuestaApiFootball<LigaApi> | null, ligaId: number, temporadaConsultada: number) {
  const liga = respuesta?.response.find((item) => item.league.id === ligaId);
  const temporada = liga?.seasons.find((item) => item.year === temporadaConsultada);
  return temporada?.coverage;
}

function permitido(cobertura: CoberturaLigaApi | undefined, campo: keyof CoberturaLigaApi) {
  // Si la API aun no informo cobertura, omitimos el recurso opcional para no
  // gastar una consulta que probablemente regresara vacia.
  return cobertura?.[campo] === true;
}

const ID_BLOQUEO = "global";
// Si el latido no se renueva en este plazo se considera que el proceso murio.
const BLOQUEO_VENCIDO_MS = 3 * 60 * 1000;
const LATIDO_MS = 30 * 1000;

/**
 * Toma el bloqueo global de sincronizacion.
 *
 * Antes se consultaba si habia una ejecucion en curso y despues se creaba otra
 * en una operacion aparte, asi que dos peticiones simultaneas podian superar la
 * comprobacion las dos. Aca la exclusion la da la clave primaria: insertar la
 * fila o fallar.
 *
 * La condicion de vencimiento es el latido y no la hora de inicio: una
 * sincronizacion larga pero viva conserva el bloqueo, mientras que una
 * interrumpida por una caida lo libera sola.
 */
async function adquirirBloqueo(modo: string) {
  const vencido = new Date(Date.now() - BLOQUEO_VENCIDO_MS);
  await db.bloqueoSincronizacion.deleteMany({ where: { latidoEn: { lt: vencido } } });

  try {
    await db.bloqueoSincronizacion.create({ data: { id: ID_BLOQUEO, modo } });
  } catch {
    return false;
  }

  // Con el bloqueo tomado sabemos que ninguna otra sincronizacion esta viva,
  // asi que lo que siga marcado EN_PROGRESO quedo colgado de una ejecucion
  // anterior y se cierra para que no figure indefinidamente como activa.
  await db.ejecucionSincronizacion.updateMany({
    where: { estado: "EN_PROGRESO" },
    data: {
      estado: "ERROR",
      finalizadaEn: new Date(),
      error: "Interrumpida: el proceso dejo de responder.",
    },
  });

  return true;
}

async function liberarBloqueo() {
  await db.bloqueoSincronizacion.deleteMany({ where: { id: ID_BLOQUEO } });
}

/**
 * Renueva el latido mientras dura la sincronizacion y devuelve la funcion para
 * detenerlo. unref evita que el temporizador mantenga vivo el proceso.
 */
function iniciarLatido() {
  const temporizador = setInterval(() => {
    void db.bloqueoSincronizacion
      .updateMany({ where: { id: ID_BLOQUEO }, data: { latidoEn: new Date() } })
      .catch(() => {});
  }, LATIDO_MS);
  temporizador.unref?.();
  return () => clearInterval(temporizador);
}

async function descargarRecurso<T>({
  contexto,
  recurso,
  endpoint,
  parametrosApi,
  parametrosCache,
  forzar,
  reserva,
}: {
  contexto: ContextoSincronizacion;
  recurso: RecursoApiFootball;
  endpoint: string;
  parametrosApi: Record<string, string | number>;
  parametrosCache: Record<string, string | number>;
  forzar: boolean;
  reserva: number;
}): Promise<RespuestaApiFootball<T> | null> {
  const clave = crearClaveSnapshot(recurso, parametrosCache);
  const existente = await obtenerSnapshot<T>(clave);
  if (!forzar && existente?.vigente) {
    contexto.detalles.push(`${recurso}: cache vigente`);
    return existente.datos;
  }

  if (contexto.solicitudesRestantes !== null && contexto.solicitudesRestantes <= reserva) {
    contexto.detalles.push(`${recurso}: omitido para proteger la cuota`);
    return existente?.datos ?? null;
  }

  try {
    const resultado = await consultarApiFootball<T>(endpoint, parametrosApi);
    contexto.solicitudesRealizadas += resultado.metadatos.intentos;
    contexto.solicitudesRestantes =
      resultado.metadatos.solicitudesRestantes ??
      (contexto.solicitudesRestantes === null
        ? null
        : Math.max(0, contexto.solicitudesRestantes - resultado.metadatos.intentos));

    await guardarSnapshot({
      clave,
      recurso,
      parametros: parametrosCache,
      datos: resultado.datos,
      duracionSegundos: DURACIONES[recurso],
      solicitudesRestantes: contexto.solicitudesRestantes,
    });
    contexto.recursosActualizados += 1;
    contexto.detalles.push(`${recurso}: ${resultado.datos.results} resultados`);
    return resultado.datos;
  } catch (error) {
    if (error instanceof ErrorApiFootball) {
      contexto.solicitudesRealizadas += error.intentos;
      contexto.solicitudesRestantes =
        error.solicitudesRestantes ??
        (contexto.solicitudesRestantes === null
          ? null
          : Math.max(0, contexto.solicitudesRestantes - error.intentos));
    }
    const mensaje = `${recurso}: ${textoError(error)}`;
    contexto.errores.push(mensaje);
    return existente?.datos ?? null;
  }
}

async function sincronizarCatalogoParaguay(
  contexto: ContextoSincronizacion,
  forzar: boolean,
  reserva: number,
) {
  const respuestaLigas = await descargarRecurso<LigaApi>({
    contexto,
    recurso: "catalogo-ligas",
    endpoint: "leagues",
    parametrosApi: { country: "Paraguay" },
    parametrosCache: { country: "Paraguay" },
    forzar,
    reserva,
  });
  const respuestaEquipos = await descargarRecurso<EquipoApi>({
    contexto,
    recurso: "catalogo-equipos",
    endpoint: "teams",
    parametrosApi: { country: "Paraguay" },
    parametrosCache: { country: "Paraguay" },
    forzar,
    reserva,
  });

  const ligas = respuestaLigas?.response ?? [];
  const equiposPais = respuestaEquipos?.response ?? [];
  await guardarCompeticionesCatalogo(ligas);
  await guardarEquiposCatalogo(equiposPais);

  const temporadasActuales: Array<{ ligaId: number; temporada: number }> = [];
  for (const item of ligas) {
    for (const temporada of item.seasons.filter((fila) => fila.current)) {
      temporadasActuales.push({ ligaId: item.league.id, temporada: temporada.year });
      const parametros = { league: item.league.id, season: temporada.year };
      const respuesta = await descargarRecurso<EquipoApi>({
        contexto,
        recurso: "equipos-competicion",
        endpoint: "teams",
        parametrosApi: parametros,
        parametrosCache: parametros,
        forzar,
        reserva,
      });
      const equipos = respuesta?.response ?? [];
      await guardarEquiposCatalogo(equipos);
      await guardarParticipacionesTemporada(item.league.id, temporada.year, equipos);
    }
  }

  contexto.detalles.push(
    `catalogo: ${ligas.length} competiciones, ${equiposPais.length} equipos y ${temporadasActuales.length} temporadas activas`,
  );
  return temporadasActuales;
}

async function sincronizarSeleccionesParaguay(
  contexto: ContextoSincronizacion,
  temporada: number,
  forzar: boolean,
  reserva: number,
) {
  const selecciones = await db.equipoExterno.findMany({
    where: { proveedor: "API_FOOTBALL", pais: "Paraguay", nacional: true, activo: true },
    orderBy: { externoId: "asc" },
  });

  for (const seleccion of selecciones) {
    const partidos = await descargarRecurso<FixtureApi>({
      contexto,
      recurso: "partidos-equipo",
      endpoint: "fixtures",
      parametrosApi: { team: seleccion.externoId, season: temporada, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
      parametrosCache: { team: seleccion.externoId, season: temporada },
      forzar,
      reserva,
    });
    await guardarPartidos(partidos?.response ?? []);
    const plantel = await descargarRecurso<PlantelApi>({
      contexto,
      recurso: "plantel-equipo",
      endpoint: "players/squads",
      parametrosApi: { team: seleccion.externoId },
      parametrosCache: { team: seleccion.externoId },
      forzar,
      reserva,
    });
    await guardarPlanteles(plantel?.response ?? []);
    const entrenadores = await descargarRecurso<EntrenadorApi>({
      contexto,
      recurso: "entrenador-equipo",
      endpoint: "coachs",
      parametrosApi: { team: seleccion.externoId },
      parametrosCache: { team: seleccion.externoId },
      forzar,
      reserva,
    });
    await guardarEntrenadores(entrenadores?.response ?? [], seleccion.externoId);
  }
  contexto.detalles.push(`selecciones: ${selecciones.length} categorías paraguayas procesadas`);
}

async function procesarEnLotes<T>(items: T[], tamano: number, tarea: (item: T) => Promise<void>) {
  for (let indice = 0; indice < items.length; indice += tamano) {
    await Promise.all(items.slice(indice, indice + tamano).map(tarea));
  }
}

async function sincronizarPlantelesParaguayos(
  contexto: ContextoSincronizacion,
  forzar: boolean,
  reserva: number,
) {
  const equipos = await db.equipoExterno.findMany({
    where: {
      proveedor: "API_FOOTBALL",
      pais: "Paraguay",
      nacional: false,
      activo: true,
      participaciones: { some: { temporada: { actual: true, competicion: { pais: "Paraguay" } } } },
    },
    orderBy: { externoId: "asc" },
  });

  await procesarEnLotes(equipos, 3, async (equipo) => {
    const plantel = await descargarRecurso<PlantelApi>({
      contexto,
      recurso: "plantel-equipo",
      endpoint: "players/squads",
      parametrosApi: { team: equipo.externoId },
      parametrosCache: { team: equipo.externoId },
      forzar,
      reserva,
    });
    await guardarPlanteles(plantel?.response ?? []);

    const entrenadores = await descargarRecurso<EntrenadorApi>({
      contexto,
      recurso: "entrenador-equipo",
      endpoint: "coachs",
      parametrosApi: { team: equipo.externoId },
      parametrosCache: { team: equipo.externoId },
      forzar,
      reserva,
    });
    await guardarEntrenadores(entrenadores?.response ?? [], equipo.externoId);

    const transferencias = await descargarRecurso<TransferenciaApi>({
      contexto,
      recurso: "transferencias-equipo",
      endpoint: "transfers",
      parametrosApi: { team: equipo.externoId },
      parametrosCache: { team: equipo.externoId },
      forzar,
      reserva,
    });
    await guardarTransferencias(transferencias?.response ?? []);
  });
  contexto.detalles.push(`planteles: ${equipos.length} clubes paraguayos activos procesados`);
}

async function sincronizarClubesInternacionales(
  contexto: ContextoSincronizacion,
  temporada: number,
  forzar: boolean,
  reserva: number,
) {
  const equipos = await db.equipoExterno.findMany({
    where: {
      proveedor: "API_FOOTBALL",
      pais: "Paraguay",
      nacional: false,
      participaciones: {
        some: {
          temporada: {
            anio: temporada,
            competicion: { proveedor: "API_FOOTBALL", externoId: 250 },
          },
        },
      },
    },
    orderBy: { externoId: "asc" },
  });
  const competicionesInternacionales = new Set<number>();

  await procesarEnLotes(equipos, 3, async (equipo) => {
    const respuesta = await descargarRecurso<FixtureApi>({
      contexto,
      recurso: "partidos-equipo",
      endpoint: "fixtures",
      parametrosApi: { team: equipo.externoId, season: temporada, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
      parametrosCache: { team: equipo.externoId, season: temporada },
      forzar,
      reserva,
    });
    const partidos = respuesta?.response ?? [];
    await guardarPartidos(partidos);
    for (const partido of partidos) {
      if (partido.league.country !== "Paraguay") competicionesInternacionales.add(partido.league.id);
    }
  });
  contexto.detalles.push(
    `internacional: ${equipos.length} clubes seguidos en ${competicionesInternacionales.size} competiciones externas`,
  );
}

async function sincronizarDetallesPartidos(
  contexto: ContextoSincronizacion,
  forzar: boolean,
  reserva: number,
) {
  const partidos = await db.partidoExterno.findMany({
    where: { proveedor: "API_FOOTBALL" },
    select: { externoId: true },
    orderBy: { externoId: "asc" },
  });
  const ids = partidos.map((partido) => partido.externoId);

  for (let indice = 0; indice < ids.length; indice += 20) {
    const lote = ids.slice(indice, indice + 20).join("-");
    const respuesta = await descargarRecurso<FixtureApi>({
      contexto,
      recurso: "detalle-partidos",
      endpoint: "fixtures",
      parametrosApi: { ids: lote, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
      parametrosCache: { ids: lote },
      forzar,
      reserva,
    });
    await guardarPartidos(respuesta?.response ?? []);
  }
  contexto.detalles.push(`detalles: ${ids.length} partidos procesados en ${Math.ceil(ids.length / 20)} lotes`);
}

async function sincronizarJugadoresParaguay(
  contexto: ContextoSincronizacion,
  forzar: boolean,
  reserva: number,
  desde?: number,
) {
  const temporadaHasta = Math.max(
    CONFIGURACION_API_FOOTBALL.temporada,
    new Date().getFullYear(),
  );
  const temporadas = await db.temporadaCompeticionExterna.findMany({
    where: {
      ...(desde ? { anio: { gte: desde, lte: temporadaHasta } } : { actual: true }),
      competicion: { proveedor: "API_FOOTBALL", pais: "Paraguay" },
    },
    include: { competicion: true },
    orderBy: [{ anio: "desc" }, { competicionId: "asc" }],
  });

  for (const temporada of temporadas) {
    const cobertura = JSON.parse(temporada.cobertura || "{}") as CoberturaLigaApi;
    if (cobertura.players) {
      let pagina = 1;
      let totalPaginas = 1;
      do {
        const parametros = { league: temporada.competicion.externoId, season: temporada.anio, page: pagina };
        const respuesta = await descargarRecurso<JugadorRankingApi>({
          contexto,
          recurso: "jugadores-estadisticas",
          endpoint: "players",
          parametrosApi: parametros,
          parametrosCache: parametros,
          forzar,
          reserva,
        });
        await guardarPerfilesJugadores(respuesta?.response ?? []);
        totalPaginas = respuesta?.paging.total ?? pagina;
        pagina += 1;
      } while (pagina <= totalPaginas);
    }

    if (cobertura.injuries) {
      const parametros = { league: temporada.competicion.externoId, season: temporada.anio };
      await descargarRecurso({
        contexto,
        recurso: "lesiones",
        endpoint: "injuries",
        parametrosApi: parametros,
        parametrosCache: parametros,
        forzar,
        reserva,
      });
    }
  }
  contexto.detalles.push(`jugadores: ${temporadas.length} temporadas revisadas según cobertura`);
}

async function sincronizarHistoricoParaguay(
  contexto: ContextoSincronizacion,
  desde: number,
  forzar: boolean,
  reserva: number,
) {
  // El valor local puede quedar atrasado al comenzar una temporada nueva. El
  // historico siempre avanza, como minimo, hasta el ano calendario vigente.
  const temporadaHasta = Math.max(
    CONFIGURACION_API_FOOTBALL.temporada,
    new Date().getFullYear(),
  );
  const temporadas = await db.temporadaCompeticionExterna.findMany({
    where: {
      anio: { gte: desde, lte: temporadaHasta },
      competicion: { proveedor: "API_FOOTBALL", pais: "Paraguay" },
    },
    include: { competicion: true },
    orderBy: [{ anio: "asc" }, { competicionId: "asc" }],
  });

  for (const temporada of temporadas) {
    await sincronizarLiga(
      temporada.competicion.externoId,
      temporada.anio,
      contexto,
      forzar,
      reserva,
    );
  }

  const anios = [...new Set(temporadas.map((temporada) => temporada.anio))];
  for (const anio of anios) {
    await sincronizarSeleccionesParaguay(contexto, anio, forzar, reserva);
    await sincronizarClubesInternacionales(contexto, anio, forzar, reserva);
  }
  await sincronizarDetallesPartidos(contexto, forzar, reserva);
  await sincronizarJugadoresParaguay(contexto, forzar, reserva, desde);
  contexto.detalles.push(
    `historico: ${temporadas.length} temporadas de competición procesadas entre ${desde} y ${temporadaHasta}`,
  );
}

async function sincronizarLiga(
  ligaId: number,
  season: number,
  contexto: ContextoSincronizacion,
  forzar: boolean,
  reserva: number,
) {
  const base = { league: ligaId, season };
  const zonaHoraria = CONFIGURACION_API_FOOTBALL.zonaHoraria;
  const liga = await descargarRecurso<LigaApi>({
    contexto,
    recurso: "ligas",
    endpoint: "leagues",
    parametrosApi: { id: ligaId, season },
    parametrosCache: base,
    forzar,
    reserva,
  });
  const cobertura = obtenerCobertura(liga, ligaId, season);

  const partidos = await descargarRecurso<FixtureApi>({
    contexto,
    recurso: "partidos",
    endpoint: "fixtures",
    parametrosApi: { ...base, timezone: zonaHoraria },
    parametrosCache: base,
    forzar,
    reserva,
  });
  const partidosRecibidos = partidos?.response ?? [];
  await guardarPartidos(partidosRecibidos);

  // El proveedor puede publicar solo las primeras jornadas aunque la temporada
  // ya exista. El informe deja claro el alcance real de cada sincronizacion.
  const jornadasRecibidas = [...new Set(
    partidosRecibidos
      .map((partido) => partido.league.round)
      .filter((jornada): jornada is string => Boolean(jornada)),
  )];
  contexto.detalles.push(
    `fixture liga ${ligaId}: ${partidosRecibidos.length} partidos en ${jornadasRecibidas.length} jornadas (${jornadasRecibidas.join(", ") || "sin jornada informada"})`,
  );

  if (permitido(cobertura, "standings")) {
    await descargarRecurso({
      contexto,
      recurso: "tabla",
      endpoint: "standings",
      parametrosApi: base,
      parametrosCache: base,
      forzar,
      reserva,
    });
  } else {
    contexto.detalles.push(`tabla: cobertura no disponible para liga ${ligaId}`);
  }

  const equipos = await descargarRecurso<EquipoApi>({
    contexto,
    recurso: "equipos",
    endpoint: "teams",
    parametrosApi: base,
    parametrosCache: base,
    forzar,
    reserva,
  });
  await guardarEquiposCatalogo(equipos?.response ?? []);
  await guardarParticipacionesTemporada(ligaId, season, equipos?.response ?? []);

  const rankings: Array<{
    recurso: RecursoApiFootball;
    endpoint: string;
    cobertura: keyof CoberturaLigaApi;
  }> = [
    { recurso: "goleadores", endpoint: "players/topscorers", cobertura: "top_scorers" },
    { recurso: "asistidores", endpoint: "players/topassists", cobertura: "top_assists" },
    { recurso: "tarjetas-amarillas", endpoint: "players/topyellowcards", cobertura: "top_cards" },
    { recurso: "tarjetas-rojas", endpoint: "players/topredcards", cobertura: "top_cards" },
  ];

  for (const ranking of rankings) {
    if (!permitido(cobertura, ranking.cobertura)) {
      contexto.detalles.push(`${ranking.recurso}: cobertura no disponible para liga ${ligaId}`);
      continue;
    }
    await descargarRecurso({
      contexto,
      recurso: ranking.recurso,
      endpoint: ranking.endpoint,
      parametrosApi: base,
      parametrosCache: base,
      forzar,
      reserva,
    });
  }
}

export async function sincronizarApiFootball({
  modo,
  ligaId,
  temporada = CONFIGURACION_API_FOOTBALL.temporada,
  forzar = false,
}: OpcionesSincronizacion) {
  if (!apiFootballConfigurada()) {
    throw new ErrorApiFootball("Falta APISPORTS_KEY en el entorno del servidor.");
  }
  if (ligaId !== undefined && !esLigaPermitida(ligaId)) {
    throw new ErrorApiFootball("La liga solicitada no esta permitida en la configuracion.");
  }
  const siguienteAnio = new Date().getFullYear() + 1;
  if (!Number.isInteger(temporada) || temporada < 2000 || temporada > siguienteAnio) {
    throw new ErrorApiFootball("La temporada solicitada no es valida.");
  }

  if (!(await adquirirBloqueo(modo))) {
    throw new ErrorApiFootball("Ya existe una sincronizacion en progreso.");
  }

  const detenerLatido = iniciarLatido();
  const ejecucion = await db.ejecucionSincronizacion.create({ data: { modo } });
  await db.bloqueoSincronizacion.updateMany({
    where: { id: ID_BLOQUEO },
    data: { ejecucionId: ejecucion.id },
  });
  const contexto: ContextoSincronizacion = {
    solicitudesRealizadas: 0,
    solicitudesRestantes: null,
    recursosActualizados: 0,
    detalles: [],
    errores: [],
  };

  try {
    const ventanaEnVivo = modo === "en-vivo" || modo === "diaria"
      ? await obtenerVentanaOperativa()
      : null;

    // Fuera de la ventana prepartido ni siquiera consultamos /status. Así una
    // tarea programada cada minuto no genera tráfico innecesario durante el día.
    const hayQueOperar = ventanaEnVivo === null
      || ventanaEnVivo.habilitada
      || (modo === "diaria" && ventanaEnVivo.fase !== "inactiva");

    if (hayQueOperar) {
      const cuenta = await consultarEstadoCuenta();
      contexto.solicitudesRestantes = cuenta.restantes;
      contexto.detalles.push(`plan=${cuenta.plan}; limite=${cuenta.limite ?? "desconocido"}`);
    }

    if (modo === "en-vivo") {
      const ids = LIGAS_API_FOOTBALL.map((liga) => liga.id).join("-");
      const ventana = ventanaEnVivo!;
      if (!ventana.habilitada) {
        contexto.detalles.push("en-vivo: sin partidos dentro de la ventana operativa; no se consumió cuota.");
      } else {
        // Antes del inicio refrescamos por ID. Esto captura reprogramaciones,
        // cambios de sede y alineaciones que todavía no aparecen en ?live=.
        const detallesPrevios: FixtureApi[] = [];
        const idsCandidatos = ventana.candidatos
          .filter((partido) => {
            const estado = partido.ajusteEditorial?.estado ?? partido.estado;
            return !ventana.estadosActivos.has(estado);
          })
          .map((partido) => partido.externoId);
        for (let indice = 0; indice < idsCandidatos.length; indice += 20) {
          const lote = idsCandidatos.slice(indice, indice + 20).join("-");
          const detalle = await descargarRecurso<FixtureApi>({
            contexto,
            recurso: "detalle-partidos",
            endpoint: "fixtures",
            parametrosApi: { ids: lote, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
            parametrosCache: { ids: lote, prepartido: "si" },
            forzar: true,
            reserva: 5,
          });
          detallesPrevios.push(...(detalle?.response ?? []));
        }
        await guardarPartidos(detallesPrevios);

        const respuesta = await descargarRecurso<FixtureApi>({
          contexto,
          recurso: "partidos-en-vivo",
          endpoint: "fixtures",
          parametrosApi: {
            live: ids,
            timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria,
          },
          parametrosCache: { leagues: ids },
          forzar: true,
          reserva: 5,
        });
        const recibidos = respuesta?.response ?? [];
        await guardarPartidos(recibidos);
        const partidosConDetalle = new Map<number, FixtureApi>();
        for (const partido of [...detallesPrevios, ...recibidos]) {
          partidosConDetalle.set(partido.fixture.id, partido);
        }
        await sincronizarDetallesEnVivo(
          [...partidosConDetalle.values()],
          contexto,
          true,
        );

        // Si un partido desaparece de /fixtures?live=..., confirmamos su estado
        // final por ID para no dejarlo congelado como "en vivo" en MySQL.
        const idsRecibidos = new Set(recibidos.map((partido) => partido.fixture.id));
        const pendientesDeCierre = ventana.partidos
          .filter((partido) => ventana.estadosActivos.has(partido.ajusteEditorial?.estado ?? partido.estado) && !idsRecibidos.has(partido.externoId))
          .map((partido) => partido.externoId);
        for (let indice = 0; indice < pendientesDeCierre.length; indice += 20) {
          const lote = pendientesDeCierre.slice(indice, indice + 20).join("-");
          const cierre = await descargarRecurso<FixtureApi>({
            contexto,
            recurso: "detalle-partidos",
            endpoint: "fixtures",
            parametrosApi: { ids: lote, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
            parametrosCache: { ids: lote, cierre: "si" },
            forzar: true,
            reserva: 5,
          });
          await guardarPartidos(cierre?.response ?? []);
        }
        contexto.detalles.push(
          `en-vivo: ${detallesPrevios.length} prepartidos y ${recibidos.length} partidos activos actualizados.`,
        );
      }
    } else if (modo === "recuperar") {
      const ligasRecuperadas = ligaId
        ? [ligaId]
        : LIGAS_API_FOOTBALL.map((liga) => liga.id);
      for (const ligaRecuperada of ligasRecuperadas) {
        await sincronizarLiga(
          ligaRecuperada,
          temporada,
          contexto,
          true,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
      }
      if (!ligaId) {
        await sincronizarClubesInternacionales(
          contexto,
          temporada,
          true,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
      }
      await sincronizarPartidosRecientes(
        ligaId,
        temporada,
        contexto,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else if (modo === "catalogo" || modo === "paraguay") {
      const temporadasActuales = await sincronizarCatalogoParaguay(
        contexto,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
      if (modo === "paraguay") {
        for (const item of temporadasActuales) {
          await sincronizarLiga(
            item.ligaId,
            item.temporada,
            contexto,
            forzar,
            CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
          );
        }
        await sincronizarSeleccionesParaguay(
          contexto,
          temporada,
          forzar,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
        await sincronizarPlantelesParaguayos(
          contexto,
          forzar,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
        await sincronizarClubesInternacionales(
          contexto,
          temporada,
          forzar,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
        await sincronizarDetallesPartidos(
          contexto,
          forzar,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
        await sincronizarJugadoresParaguay(
          contexto,
          forzar,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
      }
    } else if (modo === "selecciones") {
      await sincronizarSeleccionesParaguay(
        contexto,
        temporada,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else if (modo === "planteles") {
      await sincronizarPlantelesParaguayos(
        contexto,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else if (modo === "internacional") {
      await sincronizarClubesInternacionales(
        contexto,
        temporada,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else if (modo === "detalles") {
      await sincronizarDetallesPartidos(
        contexto,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else if (modo === "jugadores") {
      await sincronizarJugadoresParaguay(
        contexto,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else if (modo === "diaria") {
      // El ciclo diario se guia por el fixture y no por el calendario: si no hay
      // partidos cerca no hay nada que refrescar. Antes este modo caia en la
      // rama final y sincronizaba todas las competiciones a ciegas, con el costo
      // de un sync completo aunque no se jugara nada.
      const ventana = ventanaEnVivo!;

      if (ventana.fase === "inactiva") {
        contexto.detalles.push(
          `diaria: sin partidos en las proximas ${HORAS_PREPARACION_DIARIA} h ni en curso; no se consumio cuota.`,
        );
      } else {
        // Solo las competiciones que tienen partidos cerca. Refrescar el resto
        // gasta cuota en ligas que no van a cambiar hoy.
        const competiciones = [
          ...new Set(
            [...ventana.candidatos, ...ventana.partidosProgramados].map(
              (partido) => partido.competicionExternoId,
            ),
          ),
        ];

        contexto.detalles.push(
          `diaria: fase ${ventana.fase}; ${ventana.enJuego} en juego, ` +
            `${ventana.alineaciones} en ventana de alineaciones, ${ventana.programados} programado(s); ` +
            `${competiciones.length} competicion(es) a refrescar.`,
        );

        for (const id of competiciones) {
          await sincronizarLiga(
            id,
            temporada,
            contexto,
            forzar,
            CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
          );
        }

        // Con partidos en juego o a punto de empezar, el ciclo diario tambien
        // trae alineaciones y detalles: es la transicion hacia el minuto a
        // minuto, para que el primer sondeo no arranque sin datos.
        if (ventana.habilitada && ventana.candidatos.length > 0) {
          const ids = ventana.candidatos.map((partido) => partido.externoId);
          const detalles: FixtureApi[] = [];
          for (let indice = 0; indice < ids.length; indice += 20) {
            const lote = ids.slice(indice, indice + 20).join("-");
            const respuesta = await descargarRecurso<FixtureApi>({
              contexto,
              recurso: "detalle-partidos",
              endpoint: "fixtures",
              parametrosApi: { ids: lote, timezone: CONFIGURACION_API_FOOTBALL.zonaHoraria },
              parametrosCache: { ids: lote, diaria: "si" },
              forzar: true,
              reserva: CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
            });
            detalles.push(...(respuesta?.response ?? []));
          }
          await guardarPartidos(detalles);
          await sincronizarDetallesEnVivo(detalles, contexto, ventana.alineaciones > 0);
        }
      }
    } else if (modo === "historico") {
      await sincronizarHistoricoParaguay(
        contexto,
        temporada,
        forzar,
        CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
      );
    } else {
      const ligas =
        modo === "prueba"
          ? [ligaId ?? obtenerLigaPrincipal().id]
          : LIGAS_API_FOOTBALL.map((liga) => liga.id);
      for (const id of ligas) {
        await sincronizarLiga(
          id,
          temporada,
          contexto,
          forzar,
          CONFIGURACION_API_FOOTBALL.reservaSolicitudes,
        );
      }
    }

    const estado = contexto.errores.length === 0 ? "COMPLETADA" : contexto.recursosActualizados > 0 ? "PARCIAL" : "ERROR";
    await db.ejecucionSincronizacion.update({
      where: { id: ejecucion.id },
      data: {
        estado,
        finalizadaEn: new Date(),
        solicitudesRealizadas: contexto.solicitudesRealizadas,
        solicitudesRestantes: contexto.solicitudesRestantes,
        recursosActualizados: contexto.recursosActualizados,
        detalle: JSON.stringify(contexto.detalles),
        error: contexto.errores.length ? contexto.errores.join(" | ").slice(0, 2000) : null,
      },
    });

    return { estado, ...contexto };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error("Sincronizacion API-Football:", error);
    const mensaje = textoError(error);
    await db.ejecucionSincronizacion.update({
      where: { id: ejecucion.id },
      data: {
        estado: "ERROR",
        finalizadaEn: new Date(),
        solicitudesRealizadas: contexto.solicitudesRealizadas,
        solicitudesRestantes: contexto.solicitudesRestantes,
        recursosActualizados: contexto.recursosActualizados,
        detalle: JSON.stringify(contexto.detalles),
        error: mensaje,
      },
    });
    throw error;
  } finally {
    // Se libera siempre: si el bloqueo quedara tomado tras un error, ninguna
    // sincronizacion posterior podria arrancar hasta que venciera el latido.
    detenerLatido();
    await liberarBloqueo();
  }
}

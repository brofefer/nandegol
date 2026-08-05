import prismaPackage from "@prisma/client";

const { PrismaClient } = prismaPackage;
const apiKey = process.env.APISPORTS_KEY?.trim();
const temporadaActual = 2026;
let consultas = 0;
let restantes = null;

if (!apiKey) throw new Error("Falta APISPORTS_KEY en .env.local.");

function construirUrlMysql() {
  if (process.env.DATABASE_URL?.startsWith("mysql:")) return process.env.DATABASE_URL;
  const usuario = process.env.MYSQL_ADMIN_USER?.trim();
  const contrasena = process.env.MYSQL_ADMIN_PASSWORD;
  const host = process.env.MYSQL_HOST?.trim() || "127.0.0.1";
  const puerto = process.env.MYSQL_PORT?.trim() || "3307";
  if (!usuario || !contrasena) throw new Error("Faltan las credenciales MySQL.");
  return `mysql://${encodeURIComponent(usuario)}:${encodeURIComponent(contrasena)}@${host}:${puerto}/nandegol`;
}

async function consultar(endpoint, parametros) {
  const url = new URL(`https://v3.football.api-sports.io/${endpoint}`);
  for (const [clave, valor] of Object.entries(parametros)) url.searchParams.set(clave, String(valor));
  const respuesta = await fetch(url, { headers: { "x-apisports-key": apiKey } });
  consultas += 1;
  restantes = Number(respuesta.headers.get("x-ratelimit-requests-remaining")) || restantes;
  if (!respuesta.ok) throw new Error(`${endpoint}: respuesta ${respuesta.status}.`);
  const datos = await respuesta.json();
  const errores = datos.errors && Object.keys(datos.errors).length > 0
    ? JSON.stringify(datos.errors)
    : null;
  if (errores) throw new Error(`${endpoint}: ${errores}`);
  return datos.response ?? [];
}

async function guardarEquipo(db, equipo) {
  await db.equipoExterno.upsert({
    where: {
      proveedor_externoId: {
        proveedor: "API_FOOTBALL",
        externoId: equipo.id,
      },
    },
    create: {
      proveedor: "API_FOOTBALL",
      externoId: equipo.id,
      nombre: equipo.name,
      codigo: equipo.code ?? null,
      pais: equipo.country ?? "Paraguay",
      nacional: equipo.national === true,
      logoUrl: equipo.logo ?? null,
    },
    update: {
      nombre: equipo.name,
      codigo: equipo.code ?? null,
      pais: equipo.country ?? "Paraguay",
      nacional: equipo.national === true,
      logoUrl: equipo.logo ?? null,
      activo: true,
    },
  });
}

async function guardarPartido(db, item) {
  const datos = {
    proveedor: "API_FOOTBALL",
    externoId: item.fixture.id,
    competicionExternoId: item.league.id,
    competicionNombre: item.league.name,
    competicionPais: item.league.country ?? "Paraguay",
    temporada: item.league.season,
    ronda: item.league.round ?? null,
    fechaHora: item.fixture.date,
    zonaHoraria: item.fixture.timezone ?? "America/Asuncion",
    arbitro: item.fixture.referee ?? null,
    estadioExternoId: item.fixture.venue?.id ?? null,
    estadio: item.fixture.venue?.name ?? null,
    ciudad: item.fixture.venue?.city ?? null,
    estado: item.fixture.status?.short ?? "NS",
    minuto: item.fixture.status?.elapsed ?? null,
    localExternoId: item.teams.home.id,
    localNombre: item.teams.home.name,
    localLogoUrl: item.teams.home.logo ?? null,
    golesLocal: item.goals?.home ?? null,
    visitanteExternoId: item.teams.away.id,
    visitanteNombre: item.teams.away.name,
    visitanteLogoUrl: item.teams.away.logo ?? null,
    golesVisitante: item.goals?.away ?? null,
    datosMarcador: JSON.stringify(item.score ?? {}),
  };
  await db.partidoExterno.upsert({
    where: {
      proveedor_externoId: {
        proveedor: datos.proveedor,
        externoId: datos.externoId,
      },
    },
    create: datos,
    update: datos,
  });
}

const db = new PrismaClient({ datasourceUrl: construirUrlMysql() });

try {
  const catalogo = await consultar("leagues", { id: 501 });
  const temporadas = [
    ...new Set(
      (catalogo[0]?.seasons ?? [])
        .map((temporada) => Number(temporada.year))
        .filter((anio) => Number.isInteger(anio) && anio < temporadaActual),
    ),
  ].sort((a, b) => b - a);

  if (temporadas.length === 0) {
    throw new Error("API-Football no informó temporadas históricas para Copa Paraguay.");
  }
  console.log(`Temporadas históricas disponibles: ${temporadas.join(", ")}.`);

  for (const temporada of temporadas) {
    const [equipos, partidos] = await Promise.all([
      consultar("teams", { league: 501, season: temporada }),
      consultar("fixtures", {
        league: 501,
        season: temporada,
        timezone: "America/Asuncion",
      }),
    ]);

    for (const item of equipos) await guardarEquipo(db, item.team);
    for (const partido of partidos) {
      await guardarEquipo(db, partido.teams.home);
      await guardarEquipo(db, partido.teams.away);
      await guardarPartido(db, partido);
    }
    console.log(`${temporada}: ${partidos.length} partidos y ${equipos.length} equipos.`);
  }

  console.log(
    `Sincronización completada con ${consultas} consultas`
      + (restantes === null ? "." : `; ${restantes} disponibles hoy.`),
  );
} finally {
  await db.$disconnect();
}

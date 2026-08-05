import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function crearEstructuraSiNoExiste() {
  // Fallback local: crea las tablas necesarias para desarrollo cuando
  // `prisma db push` no puede ejecutar el schema engine en Windows.
  // Mantenemos nombres de tablas/columnas compatibles con Prisma Client.
  const sentencias = [
    `CREATE TABLE IF NOT EXISTS "Competicion" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "nombre" TEXT NOT NULL,
      "slug" TEXT NOT NULL UNIQUE,
      "temporada" TEXT NOT NULL,
      "activa" BOOLEAN NOT NULL DEFAULT true,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "Club" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "nombre" TEXT NOT NULL,
      "slug" TEXT NOT NULL UNIQUE,
      "ciudad" TEXT NOT NULL,
      "estadio" TEXT NOT NULL,
      "entrenador" TEXT NOT NULL,
      "logoUrl" TEXT,
      "colores" TEXT NOT NULL,
      "activo" BOOLEAN NOT NULL DEFAULT true,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "Jugador" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "clubId" TEXT NOT NULL,
      "nombre" TEXT NOT NULL,
      "slug" TEXT NOT NULL UNIQUE,
      "posicion" TEXT NOT NULL,
      "nacionalidad" TEXT NOT NULL,
      "fechaNacimiento" TEXT,
      "numeroCamiseta" INTEGER,
      "fotoUrl" TEXT,
      "activo" BOOLEAN NOT NULL DEFAULT true,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "Partido" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "competicionId" TEXT NOT NULL,
      "fechaNumero" INTEGER NOT NULL,
      "dia" TEXT NOT NULL,
      "hora" TEXT NOT NULL,
      "estadio" TEXT NOT NULL,
      "localId" TEXT NOT NULL,
      "visitanteId" TEXT NOT NULL,
      "golesLocal" INTEGER,
      "golesVisitante" INTEGER,
      "estado" TEXT NOT NULL DEFAULT 'PROGRAMADO',
      "figuraPartido" TEXT,
      "observaciones" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "EventoPartido" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "partidoId" TEXT NOT NULL,
      "minuto" INTEGER NOT NULL,
      "tipo" TEXT NOT NULL,
      "clubId" TEXT NOT NULL,
      "jugadorId" TEXT NOT NULL,
      "jugadorRelacionadoId" TEXT,
      "detalle" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "Noticia" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "titulo" TEXT NOT NULL,
      "slug" TEXT NOT NULL UNIQUE,
      "bajada" TEXT NOT NULL,
      "categoria" TEXT NOT NULL,
      "autor" TEXT NOT NULL,
      "imagenDestacada" TEXT NOT NULL,
      "cuerpo" TEXT NOT NULL,
      "etiquetas" TEXT NOT NULL,
      "estado" TEXT NOT NULL DEFAULT 'BORRADOR',
      "destacada" BOOLEAN NOT NULL DEFAULT false,
      "ultimaHora" BOOLEAN NOT NULL DEFAULT false,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "Transferencia" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "jugadorNombre" TEXT NOT NULL,
      "clubOrigenId" TEXT,
      "clubDestinoId" TEXT,
      "tipo" TEXT NOT NULL,
      "estado" TEXT NOT NULL,
      "fecha" TEXT NOT NULL,
      "fuente" TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS "CacheApi" (
      "clave" TEXT PRIMARY KEY NOT NULL,
      "proveedor" TEXT NOT NULL DEFAULT 'API_FOOTBALL',
      "recurso" TEXT NOT NULL,
      "parametros" TEXT NOT NULL,
      "datos" TEXT NOT NULL,
      "estado" TEXT NOT NULL DEFAULT 'VIGENTE',
      "resultados" INTEGER NOT NULL DEFAULT 0,
      "solicitudesRestantes" INTEGER,
      "obtenidoEn" DATETIME NOT NULL,
      "expiraEn" DATETIME NOT NULL,
      "error" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS "CacheApi_recurso_idx" ON "CacheApi"("recurso")`,
    `CREATE INDEX IF NOT EXISTS "CacheApi_expiraEn_idx" ON "CacheApi"("expiraEn")`,
    `CREATE TABLE IF NOT EXISTS "EjecucionSincronizacion" (
      "id" TEXT PRIMARY KEY NOT NULL,
      "modo" TEXT NOT NULL,
      "estado" TEXT NOT NULL DEFAULT 'EN_PROGRESO',
      "iniciadaEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "finalizadaEn" DATETIME,
      "solicitudesRealizadas" INTEGER NOT NULL DEFAULT 0,
      "solicitudesRestantes" INTEGER,
      "recursosActualizados" INTEGER NOT NULL DEFAULT 0,
      "detalle" TEXT,
      "error" TEXT,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS "EjecucionSincronizacion_estado_iniciadaEn_idx" ON "EjecucionSincronizacion"("estado", "iniciadaEn")`,
  ];

  for (const sentencia of sentencias) {
    await prisma.$executeRawUnsafe(sentencia);
  }
}

const competiciones = [
  { id: "primera", nombre: "Copa de Primera", slug: "copa-de-primera", temporada: "Clausura 2026" },
  { id: "intermedia", nombre: "División Intermedia", slug: "intermedia", temporada: "2026" },
  { id: "libertadores", nombre: "CONMEBOL Libertadores", slug: "libertadores", temporada: "2026" },
  { id: "sudamericana", nombre: "CONMEBOL Sudamericana", slug: "sudamericana", temporada: "2026" },
];

const clubes = [
  ["olimpia", "Olimpia", "Asunción", "Manuel Ferreira", "Martín Palermo", ["#111111", "#ffffff"]],
  ["cerro", "Cerro Porteño", "Asunción", "La Nueva Olla", "Manolo Jiménez", ["#d71920", "#123c8c"]],
  ["libertad", "Libertad", "Asunción", "La Huerta", "Ariel Galeano", ["#111111", "#ffffff"]],
  ["guarani", "Guaraní", "Asunción", "Rogelio Livieres", "Francisco Arce", ["#f7d116", "#111111"]],
  ["nacional", "Nacional", "Asunción", "Arsenio Erico", "Víctor Bernay", ["#ffffff", "#1f56a8"]],
  ["luqueno", "Sportivo Luqueño", "Luque", "Feliciano Cáceres", "Julio César Cáceres", ["#f5c400", "#1d4ed8"]],
  ["trinidense", "Sportivo Trinidense", "Asunción", "Martín Torres", "José Arrúa", ["#ffd500", "#0050a4"]],
  ["general-caballero", "General Caballero JLM", "Juan León Mallorquín", "Ka'arendy", "Humberto Ovelar", ["#d71920", "#ffffff"]],
  ["2-de-mayo", "2 de Mayo", "Pedro Juan Caballero", "Río Parapití", "Felipe Giménez", ["#1e40af", "#ffffff"]],
  ["tembetary", "Tembetary", "Villa Elisa", "Luis Alfonso Giagni", "Jorge Núñez", ["#15803d", "#ffffff"]],
  ["recoleta", "Recoleta", "Asunción", "CARDIF", "Hernán Lisi", ["#1e3a8a", "#ffffff"]],
  ["ameliano", "Sportivo Ameliano", "Asunción", "Villa Alegre", "Pedro Sarabia", ["#0f766e", "#ffffff"]],
];

const jugadores = [
  ["p1", "olimpia", "Derlis González", "derlis-gonzalez", "DELANTERO", "Paraguaya", 10],
  ["p2", "cerro", "Diego Churín", "diego-churin", "DELANTERO", "Argentina", 19],
  ["p3", "libertad", "Roque Santa Cruz", "roque-santa-cruz", "DELANTERO", "Paraguaya", 24],
  ["p4", "guarani", "Walter González", "walter-gonzalez", "DELANTERO", "Paraguaya", 9],
  ["p5", "nacional", "Santiago Rojas", "santiago-rojas", "ARQUERO", "Paraguaya", 1],
  ["p6", "luqueno", "Marcelo Ferreira", "marcelo-ferreira", "DELANTERO", "Paraguaya", 11],
  ["p7", "olimpia", "Richard Ortiz", "richard-ortiz", "MEDIOCAMPISTA", "Paraguaya", 6],
  ["p8", "cerro", "Juan Iturbe", "juan-iturbe", "DELANTERO", "Paraguaya", 11],
  ["p9", "libertad", "Martín Silva", "martin-silva", "ARQUERO", "Uruguaya", 1],
  ["p10", "guarani", "Gaspar Servio", "gaspar-servio", "ARQUERO", "Argentina", 23],
];

const partidos = [
  ["m1", "primera", 1, "2026-07-03", "19:30", "Defensores del Chaco", "olimpia", "cerro", 2, 1, "FINALIZADO"],
  ["m2", "primera", 1, "2026-07-04", "17:00", "La Huerta", "libertad", "guarani", 1, 1, "FINALIZADO"],
  ["m3", "primera", 2, "2026-07-06", "20:00", "Feliciano Cáceres", "luqueno", "nacional", 0, 0, "EN_VIVO"],
  ["m4", "primera", 2, "2026-07-07", "18:30", "Martín Torres", "trinidense", "ameliano", null, null, "PROGRAMADO"],
  ["m5", "primera", 2, "2026-07-08", "19:00", "Ka'arendy", "general-caballero", "2-de-mayo", null, null, "PROGRAMADO"],
  ["m6", "primera", 3, "2026-07-12", "17:00", "Luis Alfonso Giagni", "tembetary", "recoleta", null, null, "PROGRAMADO"],
];

const eventos = [
  ["e1", "m1", 18, "GOL", "olimpia", "p1", "p7"],
  ["e2", "m1", 55, "GOL", "cerro", "p2", "p8"],
  ["e3", "m1", 82, "GOL_PENAL", "olimpia", "p1", null],
  ["e4", "m1", 72, "TARJETA_AMARILLA", "cerro", "p2", null],
  ["e5", "m2", 21, "GOL", "libertad", "p3", null],
  ["e6", "m2", 88, "GOL", "guarani", "p4", null],
];

async function main() {
  await crearEstructuraSiNoExiste();

  await prisma.eventoPartido.deleteMany();
  await prisma.partido.deleteMany();
  await prisma.transferencia.deleteMany();
  await prisma.jugador.deleteMany();
  await prisma.club.deleteMany();
  await prisma.competicion.deleteMany();

  for (const competicion of competiciones) {
    await prisma.competicion.create({ data: competicion });
  }

  for (const [id, nombre, ciudad, estadio, entrenador, colores] of clubes) {
    await prisma.club.create({
      data: {
        id,
        nombre,
        slug: id,
        ciudad,
        estadio,
        entrenador,
        colores: JSON.stringify(colores),
        logoUrl: `/clubs/${id}.svg`,
      },
    });
  }

  for (const [id, clubId, nombre, slug, posicion, nacionalidad, numeroCamiseta] of jugadores) {
    await prisma.jugador.create({
      data: { id, clubId, nombre, slug, posicion, nacionalidad, numeroCamiseta },
    });
  }

  for (const [id, competicionId, fechaNumero, dia, hora, estadio, localId, visitanteId, golesLocal, golesVisitante, estado] of partidos) {
    await prisma.partido.create({
      data: { id, competicionId, fechaNumero, dia, hora, estadio, localId, visitanteId, golesLocal, golesVisitante, estado },
    });
  }

  for (const [id, partidoId, minuto, tipo, clubId, jugadorId, jugadorRelacionadoId] of eventos) {
    await prisma.eventoPartido.create({
      data: { id, partidoId, minuto, tipo, clubId, jugadorId, jugadorRelacionadoId },
    });
  }

  await prisma.transferencia.create({
    data: {
      jugadorNombre: "Rodrigo Melgarejo",
      clubOrigenId: "guarani",
      clubDestinoId: "cerro",
      tipo: "Préstamo",
      estado: "OFICIAL",
      fecha: "2026-07-03",
      fuente: "Club destino",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

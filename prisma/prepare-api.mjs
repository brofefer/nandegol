import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const sentencias = [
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

async function main() {
  for (const sentencia of sentencias) await prisma.$executeRawUnsafe(sentencia);
  console.log("Infraestructura de API-Football preparada.");
}

main()
  .finally(async () => prisma.$disconnect())
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

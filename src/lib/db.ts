import "server-only";

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

// La conexion sale de DATABASE_URL, unica fuente para la aplicacion. Debe
// apuntar al usuario de minimo privilegio: la cuenta con permisos de DDL se usa
// solo para migraciones y respaldos, via DATABASE_URL_ADMIN.
//
// Cliente unico de Prisma para evitar multiples conexiones en desarrollo cuando
// Next.js recarga modulos con hot reload.
export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

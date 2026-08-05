import "server-only";

import { PrismaClient } from "@prisma/client";
import { construirUrlMysql } from "@/lib/mysql-url";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

// Cliente único de Prisma para evitar múltiples conexiones en desarrollo
// cuando Next.js recarga módulos con hot reload.
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: construirUrlMysql(),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

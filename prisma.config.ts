import { config } from "dotenv";
import { defineConfig } from "prisma/config";
import { construirUrlMysql } from "./src/lib/mysql-url";

config({ path: ".env.local" });
config();

const urlMysql = construirUrlMysql();
// Prisma 6 valida tambien la variable declarada dentro de schema.prisma.
// La asignacion solo vive en este proceso y no escribe la clave en archivos.
process.env.DATABASE_URL = urlMysql;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.mjs",
  },
  engine: "classic",
  datasource: {
    url: urlMysql,
  },
});

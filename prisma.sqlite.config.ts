import { resolve } from "node:path";
import { defineConfig } from "prisma/config";

const rutaSqlite = resolve("prisma/dev.db").replaceAll("\\", "/");
const urlSqlite = `file:${rutaSqlite}`;
process.env.DATABASE_URL = urlSqlite;

// Esta configuracion existe solo para regenerar el cliente lector utilizado
// por la migracion. La aplicacion nunca utiliza SQLite en tiempo de ejecucion.
export default defineConfig({
  schema: "prisma/schema.sqlite.prisma",
  engine: "classic",
  datasource: {
    url: urlSqlite,
  },
});

import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });
config();

// Las migraciones y el seed necesitan DDL, que el usuario de la aplicacion no
// tiene. Si DATABASE_URL_ADMIN no esta definida se recurre a DATABASE_URL, lo
// que permite trabajar en desarrollo con una sola cuenta.
const url = process.env.DATABASE_URL_ADMIN?.trim() || process.env.DATABASE_URL?.trim();

if (!url) {
  throw new Error("Falta DATABASE_URL (o DATABASE_URL_ADMIN) en .env.local.");
}

// Prisma valida tambien la variable declarada dentro de schema.prisma.
process.env.DATABASE_URL = url;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.mjs",
  },
  engine: "classic",
  datasource: {
    url,
  },
});

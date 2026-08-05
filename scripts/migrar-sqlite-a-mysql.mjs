import { resolve } from "node:path";
import { config } from "dotenv";
import mysqlPackage from "@prisma/client";
import sqlitePackage from "../prisma/generated/sqlite-client/index.js";

config({ path: ".env.local" });

const { PrismaClient: MysqlPrismaClient } = mysqlPackage;
const { PrismaClient: SqlitePrismaClient } = sqlitePackage;

function construirUrlMysql() {
  const usuario = process.env.MYSQL_ADMIN_USER?.trim();
  const contrasena = process.env.MYSQL_ADMIN_PASSWORD;
  const host = process.env.MYSQL_HOST?.trim() || "127.0.0.1";
  const puerto = process.env.MYSQL_PORT?.trim() || "3307";
  if (!usuario || !contrasena) throw new Error("Faltan las credenciales MySQL.");
  return `mysql://${encodeURIComponent(usuario)}:${encodeURIComponent(contrasena)}@${host}:${puerto}/nandegol`;
}

const rutaSqlite = resolve("prisma/dev.db").replaceAll("\\", "/");
const sqlite = new SqlitePrismaClient({ datasourceUrl: `file:${rutaSqlite}` });
const mysql = new MysqlPrismaClient({ datasourceUrl: construirUrlMysql() });

// El orden respeta todas las claves foraneas: primero se crean catalogos y
// entidades principales; luego planteles, participaciones, partidos y eventos.
const modelos = [
  "competicion",
  "club",
  "jugador",
  "competicionExterna",
  "temporadaCompeticionExterna",
  "equipoExterno",
  "jugadorExterno",
  "plantelEquipoExterno",
  "entrenadorExterno",
  "equipoEntrenadorExterno",
  "transferenciaExterna",
  "partidoExterno",
  "participacionEquipoExterna",
  "partido",
  "eventoPartido",
  "noticia",
  "transferencia",
  "cacheApi",
  "ejecucionSincronizacion",
];

function dividir(lista, tamano) {
  const lotes = [];
  for (let indice = 0; indice < lista.length; indice += tamano) {
    lotes.push(lista.slice(indice, indice + tamano));
  }
  return lotes;
}

async function migrar() {
  const resumen = [];

  for (const nombre of modelos) {
    const origen = sqlite[nombre];
    const destino = mysql[nombre];
    const registros = await origen.findMany();

    // CacheApi puede contener respuestas cercanas a 1 MB. Se inserta de a una
    // para no superar max_allowed_packet; los demas modelos usan lotes de 250.
    const tamanoLote = nombre === "cacheApi" ? 1 : 250;
    for (const lote of dividir(registros, tamanoLote)) {
      if (lote.length) await destino.createMany({ data: lote });
    }

    const totalDestino = await destino.count();
    if (totalDestino !== registros.length) {
      throw new Error(
        `${nombre}: SQLite=${registros.length}, MySQL=${totalDestino}`,
      );
    }
    resumen.push({ modelo: nombre, registros: totalDestino });
    console.log(`${nombre}: ${totalDestino}`);
  }

  console.log(`Migracion completada: ${resumen.length} modelos verificados.`);
}

migrar()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.all([sqlite.$disconnect(), mysql.$disconnect()]);
  });

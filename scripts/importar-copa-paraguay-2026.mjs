import prismaPackage from "@prisma/client";
import { copaParaguay2026 } from "../src/data/copa-paraguay-2026.ts";

const { PrismaClient } = prismaPackage;

function construirUrlMysql() {
  if (process.env.DATABASE_URL?.startsWith("mysql:")) return process.env.DATABASE_URL;
  const usuario = process.env.MYSQL_ADMIN_USER?.trim();
  const contrasena = process.env.MYSQL_ADMIN_PASSWORD;
  const host = process.env.MYSQL_HOST?.trim() || "127.0.0.1";
  const puerto = process.env.MYSQL_PORT?.trim() || "3307";
  if (!usuario || !contrasena) throw new Error("Faltan las credenciales MySQL.");
  return `mysql://${encodeURIComponent(usuario)}:${encodeURIComponent(contrasena)}@${host}:${puerto}/nandegol`;
}

function idEquipo(nombre) {
  let valor = 17;
  for (const caracter of nombre) valor = (valor * 31 + caracter.codePointAt(0)) % 900000;
  return -(1000000 + valor);
}

function fechaHora(partido) {
  if (!partido.time) return `${partido.date}T03:00:00.000Z`;
  return new Date(`${partido.date}T${partido.time}:00-03:00`).toISOString();
}

const db = new PrismaClient({ datasourceUrl: construirUrlMysql() });

try {
  for (const [indice, partido] of copaParaguay2026.entries()) {
    const datos = {
      proveedor: "NANDEGOL_EDITORIAL",
      externoId: -(50126000 + indice + 1),
      competicionExternoId: 501,
      competicionNombre: "Copa Paraguay",
      competicionPais: "Paraguay",
      temporada: 2026,
      ronda: `Fase 2 - Llave ${indice + 1}`,
      fechaHora: fechaHora(partido),
      zonaHoraria: "America/Asuncion",
      estadio: null,
      ciudad: null,
      estado: partido.status === "finished" ? "FT" : "NS",
      minuto: null,
      localExternoId: idEquipo(partido.homeTeamName),
      localNombre: partido.homeTeamName,
      localLogoUrl: null,
      golesLocal: partido.homeScore,
      visitanteExternoId: idEquipo(partido.awayTeamName),
      visitanteNombre: partido.awayTeamName,
      visitanteLogoUrl: null,
      golesVisitante: partido.awayScore,
      datosMarcador: JSON.stringify({
        fulltime: { home: partido.homeScore, away: partido.awayScore },
        penalty: {
          home: partido.homePenaltyScore ?? null,
          away: partido.awayPenaltyScore ?? null,
        },
        nandegol: { horaConfirmada: Boolean(partido.time) },
      }),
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
  const cantidad = await db.partidoExterno.count({
    where: { temporada: 2026, competicionExternoId: 501 },
  });
  console.log(`Copa Paraguay 2026: ${cantidad} partidos disponibles en MySQL.`);
} finally {
  await db.$disconnect();
}

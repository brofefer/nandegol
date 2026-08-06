// Retencion de datos operativos: bitacora de sincronizacion, sesiones vencidas
// e intentos de acceso.
//
//   node --env-file=.env.local scripts/limpiar-datos-operativos.mjs --simular
//   node --env-file=.env.local scripts/limpiar-datos-operativos.mjs
//
// Pensado para correr desde un timer. El polling en vivo agrega una fila por
// ejecucion aunque no haya partidos y no consuma cuota, asi que sin retencion la
// tabla crece de forma indefinida sin aportar informacion.
//
// No toca CacheApi: los snapshots son la fuente que leen las paginas publicas y
// un snapshot vencido sigue sirviendo como respaldo hasta que se renueva.

import prismaPackage from "@prisma/client";
import { urlAplicacion } from "./url-base.mjs";

const { PrismaClient } = prismaPackage;

// Las ejecuciones sin consultas ni recursos solo dicen "no habia nada que
// hacer"; se conservan pocos dias para poder revisar el comportamiento reciente
// del polling.
const DIAS_EJECUCIONES_VACIAS = 2;
// Las que si hicieron trabajo son evidencia util para investigar problemas.
const DIAS_EJECUCIONES = 90;
const DIAS_INTENTOS_ACCESO = 30;
// Los trabajos ya terminados solo sirven para revisar lo reciente; los que
// siguen pendientes o en curso nunca se borran.
const DIAS_TRABAJOS_TERMINADOS = 14;

const simular = process.argv.includes("--simular");
const db = new PrismaClient({ datasourceUrl: urlAplicacion() });

function hace(dias) {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000);
}

const tareas = [
  {
    nombre: `ejecuciones vacias de mas de ${DIAS_EJECUCIONES_VACIAS} dias`,
    modelo: db.ejecucionSincronizacion,
    donde: {
      solicitudesRealizadas: 0,
      recursosActualizados: 0,
      iniciadaEn: { lt: hace(DIAS_EJECUCIONES_VACIAS) },
      // Nunca se borra una ejecucion todavia en curso.
      estado: { not: "EN_PROGRESO" },
    },
  },
  {
    nombre: `ejecuciones de mas de ${DIAS_EJECUCIONES} dias`,
    modelo: db.ejecucionSincronizacion,
    donde: {
      iniciadaEn: { lt: hace(DIAS_EJECUCIONES) },
      estado: { not: "EN_PROGRESO" },
    },
  },
  {
    nombre: "sesiones vencidas",
    modelo: db.sesionAdmin,
    donde: { expiraEn: { lt: new Date() } },
  },
  {
    nombre: `intentos de acceso de mas de ${DIAS_INTENTOS_ACCESO} dias`,
    modelo: db.intentoAcceso,
    donde: { creadoEn: { lt: hace(DIAS_INTENTOS_ACCESO) } },
  },
  {
    nombre: `trabajos terminados de mas de ${DIAS_TRABAJOS_TERMINADOS} dias`,
    modelo: db.trabajoSincronizacion,
    donde: {
      estado: { in: ["COMPLETO", "PARCIAL", "FALLIDO", "CANCELADO"] },
      creadoEn: { lt: hace(DIAS_TRABAJOS_TERMINADOS) },
    },
  },
];

try {
  console.log(simular ? "Simulacion: no se borra nada.\n" : "Aplicando retencion.\n");
  let total = 0;

  for (const tarea of tareas) {
    const cantidad = simular
      ? await tarea.modelo.count({ where: tarea.donde })
      : (await tarea.modelo.deleteMany({ where: tarea.donde })).count;
    total += cantidad;
    console.log(`  ${tarea.nombre.padEnd(46)} ${String(cantidad).padStart(6)} ${simular ? "a borrar" : "borradas"}`);
  }

  console.log(`\n  ${"total".padEnd(46)} ${String(total).padStart(6)}`);

  const restantes = await db.ejecucionSincronizacion.count();
  console.log(`\nEjecuciones que quedan en la bitacora: ${restantes}`);
} finally {
  await db.$disconnect();
}

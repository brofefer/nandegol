// Normaliza PartidoExterno.fechaHora a instantes UTC.
//
//   node --env-file=.env.local scripts/normalizar-fechas-utc.mjs --simular
//   node --env-file=.env.local scripts/normalizar-fechas-utc.mjs
//
// Por que hace falta: API-Football responde la hora local de America/Asuncion
// con desfase -04:00, un horario de verano que Paraguay ya no aplica. La hora
// local es la correcta, la etiqueta no. Ademas convivian dos formatos —con
// desfase los importados, en UTC los cargados a mano— y cada consumidor los
// interpretaba distinto, con lo cual el mismo partido se mostraba con horas
// diferentes segun de donde saliera el dato.
//
// La conversion conserva la hora local: 17:30-04:00 pasa a 20:30Z, que vuelto a
// hora paraguaya es otra vez 17:30. Las cadenas ya en UTC no se tocan.
//
// Idempotente: volver a ejecutarlo no cambia nada.

import prismaPackage from "@prisma/client";
import { urlAplicacion } from "./url-base.mjs";

const { PrismaClient } = prismaPackage;
const db = new PrismaClient({ datasourceUrl: urlAplicacion() });
const simular = process.argv.includes("--simular");

const DESFASE_PARAGUAY = "-03:00";

function aInstanteUtc(cadena) {
  const valor = String(cadena).trim();
  if (/Z$/i.test(valor)) {
    const enUtc = new Date(valor);
    return Number.isNaN(enUtc.getTime()) ? null : enUtc;
  }
  const partes = valor.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (!partes) return null;
  const [, anio, mes, dia, hora, minuto] = partes;
  const instante = new Date(`${anio}-${mes}-${dia}T${hora}:${minuto}:00${DESFASE_PARAGUAY}`);
  return Number.isNaN(instante.getTime()) ? null : instante;
}

/** Hora local paraguaya de un instante, para verificar que se conserve. */
function horaParaguaya(instante) {
  const local = new Date(instante.getTime() - 180 * 60_000);
  const dos = (n) => String(n).padStart(2, "0");
  return `${dos(local.getUTCHours())}:${dos(local.getUTCMinutes())}`;
}

try {
  const filas = await db.partidoExterno.findMany({
    select: { id: true, fechaHora: true, localNombre: true, visitanteNombre: true },
  });

  let cambiados = 0;
  let sinCambio = 0;
  const invalidos = [];
  const ejemplos = [];

  for (const fila of filas) {
    const instante = aInstanteUtc(fila.fechaHora);
    if (!instante) {
      invalidos.push(fila);
      continue;
    }

    const nuevo = instante.toISOString();
    if (nuevo === fila.fechaHora) {
      sinCambio += 1;
      continue;
    }

    // Control: la hora local visible tiene que ser la misma antes y despues.
    const localAntes = fila.fechaHora.slice(11, 16);
    const localDespues = horaParaguaya(instante);
    const conserva = /Z$/i.test(fila.fechaHora) || localAntes === localDespues;

    if (ejemplos.length < 5) {
      ejemplos.push(
        `  ${fila.localNombre} vs ${fila.visitanteNombre}\n` +
          `    ${fila.fechaHora}  ->  ${nuevo}   hora local ${localAntes} -> ${localDespues} ${conserva ? "OK" : "CAMBIO"}`,
      );
    }

    if (!conserva) {
      invalidos.push({ ...fila, motivo: `la hora local cambiaria de ${localAntes} a ${localDespues}` });
      continue;
    }

    if (!simular) {
      await db.partidoExterno.update({ where: { id: fila.id }, data: { fechaHora: nuevo } });
    }
    cambiados += 1;
  }

  console.log(simular ? "Simulacion: no se escribe nada.\n" : "Aplicando normalizacion.\n");
  if (ejemplos.length) {
    console.log("Ejemplos:");
    console.log(ejemplos.join("\n"));
    console.log("");
  }
  console.log(`total de partidos:     ${filas.length}`);
  console.log(`a normalizar:          ${cambiados}`);
  console.log(`ya estaban en UTC:     ${sinCambio}`);
  console.log(`no interpretables:     ${invalidos.length}`);

  if (invalidos.length) {
    console.log("\nFilas que no se tocaron:");
    for (const fila of invalidos.slice(0, 10)) {
      console.log(`  ${fila.id} ${JSON.stringify(fila.fechaHora)} ${fila.motivo ?? "formato no reconocido"}`);
    }
  }
} finally {
  await db.$disconnect();
}

// Ejecuta el ciclo diario, que se guia por el fixture.
//
//   node --env-file=.env.local scripts/procesar-ciclo-diario.mjs
//
// Conviene correrlo cada 15 minutos: la ventana de alineaciones dura 30 (de 45 a
// 15 minutos antes del inicio), asi que ese intervalo garantiza entrar en ella.
//
// Cuando no hay partidos cerca el modo no consume cuota, de modo que ejecutarlo
// seguido no tiene costo. Es complementario del minuto a minuto, que corre mucho
// mas seguido pero solo opera con partidos ya en juego.

const base = (process.env.NANDEGOL_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const secreto = process.env.APISPORTS_SYNC_SECRET?.trim();

if (!secreto || secreto.length < 16) {
  console.error("Falta APISPORTS_SYNC_SECRET (minimo 16 caracteres) en el entorno.");
  process.exit(1);
}

const respuesta = await fetch(`${base}/api/integracion/sincronizar`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${secreto}` },
  body: JSON.stringify({ modo: "diaria" }),
});

const texto = await respuesta.text();
if (!respuesta.ok) {
  console.error(`El ciclo diario respondio ${respuesta.status}: ${texto.slice(0, 500)}`);
  process.exit(1);
}

let datos;
try {
  datos = JSON.parse(texto);
} catch {
  console.error(`Respuesta no interpretable: ${texto.slice(0, 500)}`);
  process.exit(1);
}

console.log(`estado: ${datos.estado}`);
console.log(`consultas: ${datos.solicitudesRealizadas} | recursos: ${datos.recursosActualizados} | cuota restante: ${datos.solicitudesRestantes ?? "?"}`);
for (const detalle of datos.detalles ?? []) console.log(`  ${detalle}`);

if (datos.errores?.length) {
  for (const error of datos.errores) console.error(`  error: ${error}`);
  // Un resultado parcial no es motivo de alarma, pero un fallo completo si.
  if (datos.estado === "ERROR") process.exit(2);
}

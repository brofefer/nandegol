// Worker de la cola de sincronizacion. Pensado para un timer de systemd o el
// Programador de tareas de Windows.
//
//   node --env-file=.env.local scripts/procesar-cola.mjs
//   node --env-file=.env.local scripts/procesar-cola.mjs --max 10
//
// Llama al endpoint en lugar de importar el sincronizador: asi el trabajo corre
// dentro del mismo proceso de Next que sirve el sitio, comparte su bloqueo
// global y su cliente de Prisma, y no hace falta un segundo juego de
// credenciales ni una segunda conexion a la base.
//
// Sale con codigo distinto de cero si la peticion falla, para que el timer lo
// registre como error.

const base = (process.env.NANDEGOL_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const secreto = process.env.APISPORTS_SYNC_SECRET?.trim();

if (!secreto || secreto.length < 16) {
  console.error("Falta APISPORTS_SYNC_SECRET (minimo 16 caracteres) en el entorno.");
  process.exit(1);
}

const indiceMax = process.argv.indexOf("--max");
const maxTrabajos = indiceMax > -1 ? Number(process.argv[indiceMax + 1]) || 5 : 5;

const respuesta = await fetch(`${base}/api/integracion/cola`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${secreto}`,
  },
  body: JSON.stringify({ accion: "procesar", maxTrabajos }),
});

const texto = await respuesta.text();
if (!respuesta.ok) {
  console.error(`La cola respondio ${respuesta.status}: ${texto.slice(0, 500)}`);
  process.exit(1);
}

let datos;
try {
  datos = JSON.parse(texto);
} catch {
  console.error(`Respuesta no interpretable: ${texto.slice(0, 500)}`);
  process.exit(1);
}

if (datos.procesados.length === 0) {
  console.log(datos.detenido ?? "No habia trabajos pendientes.");
  process.exit(0);
}

for (const trabajo of datos.procesados) {
  const liga = trabajo.ligaId ? ` liga ${trabajo.ligaId}` : "";
  console.log(`${trabajo.modo}${liga} -> ${trabajo.estado}`);
}

console.log(`\n${datos.procesados.length} trabajo(s) procesado(s).`);
if (datos.solicitudesRestantes !== null) console.log(`Cuota restante: ${datos.solicitudesRestantes}.`);
if (datos.detenido) console.log(`Detenido: ${datos.detenido}`);

// Un trabajo que quedo FALLIDO merece atencion del monitoreo.
const fallidos = datos.procesados.filter((trabajo) => trabajo.estado === "FALLIDO");
if (fallidos.length > 0) {
  console.error(`${fallidos.length} trabajo(s) agotaron sus reintentos.`);
  process.exit(2);
}

const baseUrl = (process.env.NANDEGOL_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const secreto = process.env.APISPORTS_SYNC_SECRET;
const argumentoCiclos = process.argv.find((argumento) => argumento.startsWith("--ciclos="));
const argumentoIntervalo = process.argv.find((argumento) => argumento.startsWith("--intervalo="));
const ciclos = Math.max(1, Math.min(4, Number(argumentoCiclos?.split("=")[1]) || 1));
const intervaloSegundos = Math.max(15, Number(argumentoIntervalo?.split("=")[1]) || 15);

if (!secreto || secreto.length < 16) {
  throw new Error("Falta APISPORTS_SYNC_SECRET en el entorno.");
}

async function sincronizar() {
  const respuesta = await fetch(`${baseUrl}/api/integracion/sincronizar`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secreto}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ modo: "en-vivo" }),
  });
  const resultado = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(resultado.error || `La sincronización respondió ${respuesta.status}.`);
  }
  console.log(JSON.stringify(resultado));
}

for (let ciclo = 0; ciclo < ciclos; ciclo += 1) {
  await sincronizar();
  if (ciclo < ciclos - 1) {
    await new Promise((resolver) => setTimeout(resolver, intervaloSegundos * 1000));
  }
}

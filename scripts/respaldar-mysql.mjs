// Respaldo de la base MySQL con rotacion, y verificacion opcional de que el
// archivo generado se puede restaurar de verdad.
//
//   node --env-file=.env.local scripts/respaldar-mysql.mjs
//   node --env-file=.env.local scripts/respaldar-mysql.mjs --verificar
//
// La verificacion restaura el respaldo en una base temporal, compara la
// cantidad de filas contra el origen y elimina la temporal. Un respaldo que
// nunca se restauro no es un respaldo, es una suposicion.

import { spawnSync } from "node:child_process";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readdirSync,
  statSync,
  unlinkSync,
} from "node:fs";
import { join, resolve } from "node:path";

const DIRECTORIO = resolve("prisma/backups");
const BASE = "nandegol";
const BASE_VERIFICACION = "nandegol_verificacion";
const RESPALDOS_A_CONSERVAR = 7;

// Tablas comparadas al verificar. No hace falta cubrirlas todas: alcanza con
// las que concentran el volumen y el contenido editorial.
const TABLAS_CONTROL = [
  "JugadorExterno",
  "TransferenciaExterna",
  "PartidoExterno",
  "EquipoExterno",
  "CompeticionExterna",
  "Noticia",
  "UsuarioAdmin",
  "CacheApi",
];

const RUTAS_WINDOWS = [
  "C:/Program Files/MySQL/MySQL Server 8.0/bin",
  "C:/xampp/mysql/bin",
];

function ubicarBinario(nombre, variableEntorno) {
  const configurado = process.env[variableEntorno]?.trim();
  if (configurado) return configurado;

  const sufijo = process.platform === "win32" ? ".exe" : "";
  for (const carpeta of RUTAS_WINDOWS) {
    const candidato = join(carpeta, `${nombre}${sufijo}`);
    if (existsSync(candidato)) return candidato;
  }
  // En Linux se resuelve por PATH, que es el caso de la VPS.
  return nombre;
}

function conexion() {
  const usuario = process.env.MYSQL_ADMIN_USER?.trim();
  const contrasena = process.env.MYSQL_ADMIN_PASSWORD;
  if (!usuario || contrasena === undefined) {
    throw new Error("Faltan MYSQL_ADMIN_USER o MYSQL_ADMIN_PASSWORD en el entorno.");
  }
  return {
    usuario,
    host: process.env.MYSQL_HOST?.trim() || "127.0.0.1",
    puerto: process.env.MYSQL_PORT?.trim() || "3307",
    // MYSQL_PWD evita que la contrasena aparezca en la lista de procesos, cosa
    // que si ocurre al pasarla como argumento.
    entorno: { ...process.env, MYSQL_PWD: contrasena },
  };
}

function argumentosBase(cnx) {
  return ["-h", cnx.host, "-P", cnx.puerto, "-u", cnx.usuario];
}

function correr(binario, argumentos, cnx, opciones = {}) {
  const resultado = spawnSync(binario, argumentos, {
    encoding: "utf8",
    env: cnx.entorno,
    ...opciones,
  });
  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) {
    const detalle = (resultado.stderr || "").trim();
    throw new Error(`${binario} fallo con codigo ${resultado.status}: ${detalle}`);
  }
  return resultado.stdout ?? "";
}

function consultar(mysql, cnx, base, sql) {
  return correr(mysql, [...argumentosBase(cnx), "-N", "-s", "-e", sql, ...(base ? [base] : [])], cnx).trim();
}

function marcaDeTiempo() {
  const ahora = new Date();
  const dos = (valor) => String(valor).padStart(2, "0");
  return (
    `${ahora.getFullYear()}${dos(ahora.getMonth() + 1)}${dos(ahora.getDate())}` +
    `-${dos(ahora.getHours())}${dos(ahora.getMinutes())}`
  );
}

function rotar() {
  const respaldos = readdirSync(DIRECTORIO)
    .filter((nombre) => nombre.startsWith(`${BASE}-`) && nombre.endsWith(".sql"))
    .map((nombre) => ({ nombre, ruta: join(DIRECTORIO, nombre) }))
    .sort((a, b) => statSync(b.ruta).mtimeMs - statSync(a.ruta).mtimeMs);

  for (const sobrante of respaldos.slice(RESPALDOS_A_CONSERVAR)) {
    unlinkSync(sobrante.ruta);
    console.log(`rotacion: eliminado ${sobrante.nombre}`);
  }
}

function respaldar(mysqldump, cnx) {
  const destino = join(DIRECTORIO, `${BASE}-${marcaDeTiempo()}.sql`);
  console.log(`Respaldando ${BASE} desde ${cnx.host}:${cnx.puerto}`);

  // La salida va directo al archivo por descriptor: un dump de cientos de MB no
  // tiene por que pasar por la memoria del proceso.
  const fd = openSync(destino, "w");
  try {
    correr(
      mysqldump,
      [
        ...argumentosBase(cnx),
        // --single-transaction toma una vista consistente sin bloquear
        // escrituras, que es lo que permite respaldar con el sitio en linea.
        "--single-transaction",
        "--routines",
        "--triggers",
        "--events",
        "--default-character-set=utf8mb4",
        BASE,
      ],
      cnx,
      { stdio: ["ignore", fd, "pipe"] },
    );
  } finally {
    closeSync(fd);
  }

  const tamano = (statSync(destino).size / (1024 * 1024)).toFixed(1);
  console.log(`Respaldo escrito: ${destino} (${tamano} MB)`);
  return destino;
}

function verificar(mysql, cnx, archivo) {
  console.log(`\nVerificando la restauracion de ${archivo}`);

  const bases = consultar(mysql, cnx, null, "SHOW DATABASES;");
  if (bases.split("\n").some((linea) => linea.trim() === BASE_VERIFICACION)) {
    throw new Error(
      `La base ${BASE_VERIFICACION} ya existe. Revisala y eliminala a mano antes de verificar.`,
    );
  }

  correr(
    mysql,
    [...argumentosBase(cnx), "-e", `CREATE DATABASE \`${BASE_VERIFICACION}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`],
    cnx,
  );

  let diferencias = 0;
  try {
    const fd = openSync(archivo, "r");
    try {
      correr(
        mysql,
        [...argumentosBase(cnx), "--default-character-set=utf8mb4", BASE_VERIFICACION],
        cnx,
        { stdio: [fd, "pipe", "pipe"] },
      );
    } finally {
      closeSync(fd);
    }

    for (const tabla of TABLAS_CONTROL) {
      const origen = consultar(mysql, cnx, BASE, `SELECT COUNT(*) FROM \`${tabla}\`;`);
      const restaurado = consultar(mysql, cnx, BASE_VERIFICACION, `SELECT COUNT(*) FROM \`${tabla}\`;`);
      const coincide = origen === restaurado;
      if (!coincide) diferencias += 1;
      console.log(
        `  ${tabla.padEnd(24)} origen=${origen.padEnd(8)} restaurado=${restaurado.padEnd(8)} ${coincide ? "OK" : "DIFIERE"}`,
      );
    }
  } finally {
    // El drop va en finally para que un fallo a mitad de camino no deje la base
    // temporal ocupando disco.
    correr(mysql, [...argumentosBase(cnx), "-e", `DROP DATABASE \`${BASE_VERIFICACION}\`;`], cnx);
    console.log(`  base temporal ${BASE_VERIFICACION} eliminada`);
  }

  if (diferencias > 0) {
    throw new Error(`La restauracion no coincide en ${diferencias} tabla(s). El respaldo no es confiable.`);
  }
  console.log("Restauracion verificada: todos los conteos coinciden.");
}

function principal() {
  mkdirSync(DIRECTORIO, { recursive: true });

  const cnx = conexion();
  const mysqldump = ubicarBinario("mysqldump", "MYSQLDUMP_BIN");
  const mysql = ubicarBinario("mysql", "MYSQL_BIN");

  const destino = respaldar(mysqldump, cnx);
  rotar();

  if (process.argv.includes("--verificar")) verificar(mysql, cnx, destino);
}

principal();

// Crea el usuario MySQL de minimo privilegio que usa la aplicacion.
//
//   node --env-file=.env.local scripts/crear-usuario-app.mjs
//   node --env-file=.env.local scripts/crear-usuario-app.mjs --mostrar-sql
//
// La aplicacion solo necesita leer y escribir filas. Si el proceso web se
// conecta con una cuenta administrativa, cualquier vulnerabilidad de la
// aplicacion alcanza tambien a crear y borrar tablas o leer otras bases.
//
// Requiere DATABASE_URL_ADMIN (o DATABASE_URL) apuntando a una cuenta con
// permisos para crear usuarios. Es idempotente: se puede volver a ejecutar
// para rotar la contrasena.

import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { partesConexion, urlAdmin } from "./url-base.mjs";

const USUARIO_APP = "nandegol_app";
// La aplicacion nunca crea ni altera estructuras: eso queda para las
// migraciones, que corren con la cuenta administrativa.
const PRIVILEGIOS = ["SELECT", "INSERT", "UPDATE", "DELETE"];

const RUTAS_WINDOWS = ["C:/Program Files/MySQL/MySQL Server 8.0/bin", "C:/xampp/mysql/bin"];

function ubicarMysql() {
  const configurado = process.env.MYSQL_BIN?.trim();
  if (configurado) return configurado;
  const sufijo = process.platform === "win32" ? ".exe" : "";
  for (const carpeta of RUTAS_WINDOWS) {
    const candidato = join(carpeta, `mysql${sufijo}`);
    if (existsSync(candidato)) return candidato;
  }
  return "mysql";
}

function ejecutarSql(mysql, admin, sql) {
  const resultado = spawnSync(
    mysql,
    ["-h", admin.host, "-P", admin.puerto, "-u", admin.usuario, "-e", sql],
    { encoding: "utf8", env: { ...process.env, MYSQL_PWD: admin.contrasena } },
  );
  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) {
    throw new Error(`mysql fallo con codigo ${resultado.status}: ${(resultado.stderr || "").trim()}`);
  }
  return resultado.stdout ?? "";
}

const admin = partesConexion(urlAdmin());
const mysql = ubicarMysql();

// 24 bytes en base64url: suficiente entropia y sin caracteres que compliquen la
// URL de conexion ni el archivo de entorno.
const contrasena = randomBytes(24).toString("base64url");

// Se otorga solo sobre la base del proyecto, no sobre *.*.
const sentencias = [
  `CREATE USER IF NOT EXISTS '${USUARIO_APP}'@'localhost' IDENTIFIED BY '<contrasena>';`,
  `ALTER USER '${USUARIO_APP}'@'localhost' IDENTIFIED BY '<contrasena>';`,
  `GRANT ${PRIVILEGIOS.join(", ")} ON \`${admin.base}\`.* TO '${USUARIO_APP}'@'localhost';`,
  "FLUSH PRIVILEGES;",
];

if (process.argv.includes("--mostrar-sql")) {
  console.log("-- Ejecutar en la VPS reemplazando <contrasena> por un valor propio:");
  for (const sentencia of sentencias) console.log(sentencia);
  process.exit(0);
}

const sqlReal = sentencias.map((s) => s.replaceAll("<contrasena>", contrasena)).join("\n");
ejecutarSql(mysql, admin, sqlReal);

console.log(`Usuario ${USUARIO_APP}@localhost creado o actualizado en la base ${admin.base}.`);
console.log(`Privilegios otorgados: ${PRIVILEGIOS.join(", ")} (sin DDL ni acceso a otras bases).`);

/**
 * Escribe la variable en .env.local conservando el resto del archivo. La
 * contrasena nunca se imprime: pasa directo del generador al archivo, para que
 * no quede en el historial de la terminal.
 */
function definirVariable(contenido, clave, valor) {
  const linea = `${clave}="${valor}"`;
  const patron = new RegExp(`^${clave}=.*$`, "m");
  return patron.test(contenido) ? contenido.replace(patron, linea) : `${contenido.trimEnd()}\n${linea}\n`;
}

const urlApp = `mysql://${USUARIO_APP}:${encodeURIComponent(contrasena)}@${admin.host}:${admin.puerto}/${admin.base}`;
const urlAdministrativa = `mysql://${encodeURIComponent(admin.usuario)}:${encodeURIComponent(admin.contrasena)}@${admin.host}:${admin.puerto}/${admin.base}`;

const rutaEnv = ".env.local";
let contenido = readFileSync(rutaEnv, "utf8");
// La cuenta administrativa se preserva bajo su propia variable antes de que
// DATABASE_URL deje de apuntar a ella.
if (!/^DATABASE_URL_ADMIN=/m.test(contenido)) {
  contenido = definirVariable(contenido, "DATABASE_URL_ADMIN", urlAdministrativa);
}
contenido = definirVariable(contenido, "DATABASE_URL", urlApp);
writeFileSync(rutaEnv, contenido, "utf8");

console.log(`\n${rutaEnv} actualizado: DATABASE_URL usa ${USUARIO_APP}, DATABASE_URL_ADMIN conserva la cuenta administrativa.`);

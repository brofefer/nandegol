const BASE_MYSQL = "nandegol";

/**
 * Construye la URL sin guardar la contrasena completa en otra variable.
 * encodeURIComponent protege caracteres especiales del usuario y la clave.
 */
export function construirUrlMysql(base = BASE_MYSQL) {
  const usuario = process.env.MYSQL_ADMIN_USER?.trim();
  const contrasena = process.env.MYSQL_ADMIN_PASSWORD;
  const host = process.env.MYSQL_HOST?.trim() || "127.0.0.1";
  const puerto = process.env.MYSQL_PORT?.trim() || "3307";

  if (!usuario || !contrasena) {
    throw new Error(
      "Faltan MYSQL_ADMIN_USER o MYSQL_ADMIN_PASSWORD en .env.local.",
    );
  }

  return `mysql://${encodeURIComponent(usuario)}:${encodeURIComponent(contrasena)}@${host}:${puerto}/${base}`;
}

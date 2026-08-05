// Resolucion de la cadena de conexion para los scripts de mantenimiento.
//
// La aplicacion y los scripts que solo leen y escriben datos usan DATABASE_URL,
// que debe apuntar al usuario de minimo privilegio. Las operaciones que
// requieren DDL o volcados completos usan DATABASE_URL_ADMIN.

function exigir(valor, nombre) {
  const url = valor?.trim();
  if (!url) throw new Error(`Falta ${nombre} en el entorno. Ejecuta con --env-file=.env.local.`);
  if (!url.startsWith("mysql://")) {
    throw new Error(`${nombre} debe ser una URL mysql://. Recibido: ${url.split(":")[0]}:`);
  }
  return url;
}

export function urlAplicacion() {
  return exigir(process.env.DATABASE_URL, "DATABASE_URL");
}

/**
 * Cuenta con permisos de DDL. Cae a DATABASE_URL cuando no esta definida, para
 * que en desarrollo alcance con una sola cuenta.
 */
export function urlAdmin() {
  const admin = process.env.DATABASE_URL_ADMIN?.trim();
  return admin ? exigir(admin, "DATABASE_URL_ADMIN") : urlAplicacion();
}

/**
 * Descompone la URL en las partes que necesitan los binarios de MySQL, que no
 * aceptan una cadena de conexion.
 */
export function partesConexion(url) {
  const analizada = new URL(url);
  return {
    host: analizada.hostname || "127.0.0.1",
    puerto: analizada.port || "3306",
    usuario: decodeURIComponent(analizada.username),
    contrasena: decodeURIComponent(analizada.password),
    base: analizada.pathname.replace(/^\//, "") || "nandegol",
  };
}

import "server-only";

import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { rolTienePermiso, type Permiso } from "@/lib/admin/permisos";

const scrypt = promisify(scryptCallback);
const COOKIE_SESION = "nandegol_admin";
const DURACION_SESION_MS = 8 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivada = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derivada.toString("hex")}`;
}

export async function verificarPassword(password: string, almacenado: string) {
  const [salt, hashHex] = almacenado.split(":");
  if (!salt || !hashHex) return false;
  const esperado = Buffer.from(hashHex, "hex");
  const recibido = (await scrypt(password, salt, esperado.length)) as Buffer;
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
}

// Hash de descarte con el mismo costo que uno real: mismo formato y misma
// longitud derivada, generado una vez por proceso. Ninguna contrasena puede
// coincidir con el.
const HASH_SENUELO = `${randomBytes(16).toString("hex")}:${randomBytes(64).toString("hex")}`;

/**
 * Ejecuta el mismo trabajo que una verificacion real y descarta el resultado.
 *
 * Sin esto, un correo inexistente responde de inmediato (nunca se llama a
 * scrypt) y uno valido tarda lo que cuesta derivar la clave. Esa diferencia de
 * tiempo alcanza para descubrir que cuentas estan dadas de alta sin acertar
 * ninguna contrasena.
 */
export async function consumirTiempoDeVerificacion(password: string) {
  await verificarPassword(password, HASH_SENUELO);
}

export async function crearSesionAdmin(usuarioId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiraEn = new Date(Date.now() + DURACION_SESION_MS);

  // Las sesiones vencidas de este usuario se descartan aca, ademas de la
  // limpieza periodica: asi la tabla no acumula una fila por cada ingreso
  // aunque el trabajo de retencion no llegue a ejecutarse.
  await db.sesionAdmin.deleteMany({
    where: { usuarioId, expiraEn: { lt: new Date() } },
  });

  await db.sesionAdmin.create({
    data: { usuarioId, tokenHash: hashToken(token), expiraEn },
  });

  const almacen = await cookies();
  almacen.set(COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiraEn,
  });
}

export async function cerrarSesionAdmin() {
  const almacen = await cookies();
  const token = almacen.get(COOKIE_SESION)?.value;
  if (token) {
    await db.sesionAdmin.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  almacen.delete(COOKIE_SESION);
}

export async function obtenerSesionAdmin() {
  const token = (await cookies()).get(COOKIE_SESION)?.value;
  if (!token) return null;

  return db.sesionAdmin.findFirst({
    where: {
      tokenHash: hashToken(token),
      expiraEn: { gt: new Date() },
      usuario: { activo: true },
    },
    include: { usuario: true },
  });
}

export async function requerirAdmin() {
  const sesion = await obtenerSesionAdmin();
  if (!sesion) redirect("/acceso-nandegol");
  return sesion.usuario;
}

/**
 * Exige un permiso concreto, no solo una sesion valida.
 *
 * Sin esto el campo rol se guardaba pero no se usaba, con lo cual un periodista
 * tenia el mismo poder que un administrador. La falta de permiso responde 403 y
 * no un redirect al login: quien la recibe ya esta autenticado, y mandarlo a
 * iniciar sesion sugeriria que el problema es la sesion.
 */
export async function requerirPermiso(permiso: Permiso) {
  const usuario = await requerirAdmin();
  if (!rolTienePermiso(usuario.rol, permiso)) forbidden();
  return usuario;
}

export async function tienePermiso(permiso: Permiso) {
  const sesion = await obtenerSesionAdmin();
  return Boolean(sesion && rolTienePermiso(sesion.usuario.rol, permiso));
}

/**
 * Cuenta cualquier usuario, activo o no. Si se contaran solo los activos, una
 * cuenta desactivada dejaria el sitio mostrando otra vez el formulario de
 * instalacion, que es justo lo que no debe reabrirse.
 */
export async function hayAdministrador() {
  return (await db.usuarioAdmin.count()) > 0;
}

/**
 * Id fijo del primer administrador. Al ser clave primaria, dos peticiones
 * simultaneas no pueden crearlo las dos: la segunda choca contra la restriccion
 * de unicidad. Es lo que cierra la carrera que deja un contador consultado
 * antes de insertar.
 */
export const ID_ADMINISTRADOR_INICIAL = "administrador-inicial";

/**
 * El secreto vive solo en el entorno del servidor. Si no esta definido, la
 * instalacion queda cerrada: es preferible que el primer arranque falle de
 * forma visible a que quede una ruta abierta para que un tercero se apropie
 * del panel.
 */
export function verificarSecretoInstalacion(recibido: string) {
  const esperado = process.env.NANDEGOL_SECRETO_INSTALACION?.trim();
  if (!esperado || esperado.length < 16 || !recibido) return false;

  // Se comparan los hashes para que timingSafeEqual reciba siempre buffers de
  // igual longitud, sin filtrar el largo del secreto.
  const a = createHash("sha256").update(recibido).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

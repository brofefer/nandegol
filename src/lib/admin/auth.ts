import "server-only";

import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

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

export async function hayAdministrador() {
  return (await db.usuarioAdmin.count({ where: { activo: true } })) > 0;
}

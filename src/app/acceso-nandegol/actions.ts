"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  cerrarSesionAdmin,
  consumirTiempoDeVerificacion,
  crearSesionAdmin,
  hashPassword,
  ID_ADMINISTRADOR_INICIAL,
  verificarPassword,
  verificarSecretoInstalacion,
} from "@/lib/admin/auth";
import {
  esperaProgresiva,
  obtenerIpCliente,
  registrarIntentoAcceso,
  verificarLimiteAcceso,
} from "@/lib/admin/rate-limit";

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

export async function configurarPrimerAdministrador(formData: FormData) {
  if ((await db.usuarioAdmin.count()) > 0) redirect("/acceso-nandegol");

  if (!verificarSecretoInstalacion(texto(formData, "secreto"))) {
    const ip = await obtenerIpCliente();
    await registrarIntentoAcceso("instalacion", ip, false);
    redirect("/acceso-nandegol?error=instalacion");
  }

  const nombre = texto(formData, "nombre");
  const email = texto(formData, "email").toLowerCase();
  const password = texto(formData, "password");
  if (nombre.length < 2 || !email.includes("@") || password.length < 10) {
    redirect("/acceso-nandegol?error=configuracion");
  }

  const passwordHash = await hashPassword(password);
  try {
    await db.usuarioAdmin.create({
      data: {
        id: ID_ADMINISTRADOR_INICIAL,
        nombre,
        email,
        passwordHash,
        rol: "ADMINISTRADOR",
      },
    });
  } catch {
    // La clave primaria fija hace que una segunda peticion simultanea falle
    // aqui en lugar de crear un administrador extra.
    redirect("/acceso-nandegol?error=instalacion");
  }

  await crearSesionAdmin(ID_ADMINISTRADOR_INICIAL);
  redirect("/admin");
}

export async function iniciarSesionAdmin(formData: FormData) {
  const email = texto(formData, "email").toLowerCase();
  const password = texto(formData, "password");
  const ip = await obtenerIpCliente();

  const limite = await verificarLimiteAcceso(email, ip);
  if (limite.bloqueado) {
    // No se ejecuta scrypt: bloquear antes de derivar la clave es lo que evita
    // que el propio login sirva para agotar la CPU del servidor.
    await registrarIntentoAcceso(email, ip, false);
    redirect("/acceso-nandegol?error=limite");
  }

  const usuario = await db.usuarioAdmin.findUnique({ where: { email } });
  const valido = usuario?.activo
    ? await verificarPassword(password, usuario.passwordHash)
    : await consumirTiempoDeVerificacion(password).then(() => false);

  if (!valido || !usuario) {
    await registrarIntentoAcceso(email, ip, false);
    await esperaProgresiva(Math.max(limite.fallosIp, limite.fallosEmail) + 1);
    redirect("/acceso-nandegol?error=credenciales");
  }

  await registrarIntentoAcceso(email, ip, true);
  await crearSesionAdmin(usuario.id);
  redirect("/admin");
}

export async function salirDelPanel() {
  await cerrarSesionAdmin();
  redirect("/acceso-nandegol");
}

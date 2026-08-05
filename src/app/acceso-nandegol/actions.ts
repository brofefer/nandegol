"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  cerrarSesionAdmin,
  consumirTiempoDeVerificacion,
  crearSesionAdmin,
  hashPassword,
  verificarPassword,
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

  const nombre = texto(formData, "nombre");
  const email = texto(formData, "email").toLowerCase();
  const password = texto(formData, "password");
  if (nombre.length < 2 || !email.includes("@") || password.length < 10) {
    redirect("/acceso-nandegol?error=configuracion");
  }

  const usuario = await db.usuarioAdmin.create({
    data: {
      nombre,
      email,
      passwordHash: await hashPassword(password),
      rol: "ADMINISTRADOR",
    },
  });
  await crearSesionAdmin(usuario.id);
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

"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  cerrarSesionAdmin,
  crearSesionAdmin,
  hashPassword,
  verificarPassword,
} from "@/lib/admin/auth";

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
  const usuario = await db.usuarioAdmin.findUnique({ where: { email } });

  if (!usuario?.activo || !(await verificarPassword(password, usuario.passwordHash))) {
    redirect("/acceso-nandegol?error=credenciales");
  }
  await crearSesionAdmin(usuario.id);
  redirect("/admin");
}

export async function salirDelPanel() {
  await cerrarSesionAdmin();
  redirect("/acceso-nandegol");
}

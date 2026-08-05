import type { Metadata } from "next";
import Image from "next/image";
import { KeyRound, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import {
  configurarPrimerAdministrador,
  iniciarSesionAdmin,
} from "@/app/acceso-nandegol/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { hayAdministrador, obtenerSesionAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Acceso interno",
  robots: { index: false, follow: false },
};

type Parametros = Promise<{ error?: string }>;

export default async function AccesoAdminPage({ searchParams }: { searchParams: Parametros }) {
  if (await obtenerSesionAdmin()) redirect("/admin");
  const configurado = await hayAdministrador();
  const { error } = await searchParams;

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-4 py-10">
      <Card className="w-full max-w-md overflow-hidden border-slate-800 bg-white shadow-2xl">
        <div className="border-b border-slate-100 px-6 py-6 text-center">
          <Image src="/brand/nandegol-logo.png" alt="Ñandegol" width={88} height={88} className="mx-auto h-20 w-20 object-contain" priority />
          <h1 className="mt-3 text-2xl font-black text-slate-950">Consola Ñandegol</h1>
          <p className="mt-1 text-sm text-slate-500">Acceso exclusivo para el equipo editorial</p>
        </div>

        <form action={configurado ? iniciarSesionAdmin : configurarPrimerAdministrador} className="grid gap-4 p-6">
          {!configurado && (
            <>
              <Field label="Secreto de instalación">
                <Input name="secreto" type="password" autoComplete="off" required />
              </Field>
              <Field label="Nombre"><Input name="nombre" autoComplete="name" required /></Field>
            </>
          )}
          <Field label="Correo electrónico"><Input name="email" type="email" autoComplete="username" required /></Field>
          <Field label="Contraseña"><Input name="password" type="password" minLength={10} autoComplete={configurado ? "current-password" : "new-password"} required /></Field>
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
              {error === "credenciales"
                ? "Correo o contraseña incorrectos."
                : error === "limite"
                  ? "Demasiados intentos fallidos. Esperá 15 minutos antes de volver a probar."
                  : error === "instalacion"
                    ? "Secreto de instalación inválido o instalación ya realizada."
                    : "Completá los datos; la contraseña debe tener al menos 10 caracteres."}
            </p>
          )}
          <Button type="submit" className="mt-1 w-full">
            {configurado ? <KeyRound className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            {configurado ? "Ingresar" : "Crear administrador"}
          </Button>
        </form>
      </Card>
    </main>
  );
}

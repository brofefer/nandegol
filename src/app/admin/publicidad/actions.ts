"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requerirPermiso } from "@/lib/admin/auth";
import { eliminarImagenPublicidad, guardarImagenPublicidad } from "@/lib/admin/imagenes";
import { db } from "@/lib/db";
import { UBICACIONES, type Campana, type EspacioCampana, type Ubicacion } from "@/lib/publicidad/datos";

class ErrorPublico extends Error {}
const campo = (f: FormData, key: string) => String(f.get(key) ?? "").trim();
function instante(valor: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) throw new ErrorPublico("Indica fechas y horas válidas.");
  const fecha = new Date(`${valor}:00-03:00`);
  if (Number.isNaN(fecha.getTime()) || new Date(fecha.getTime() - 3 * 3600000).toISOString().slice(0, 16) !== valor) throw new ErrorPublico("Indica fechas y horas válidas.");
  return fecha;
}
function destinoSeguro(valor: string) {
  let url: URL;
  try { url = new URL(valor); } catch { throw new ErrorPublico("Indica una URL de destino válida."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new ErrorPublico("El enlace debe comenzar con https:// y no contener credenciales.");
  return url.toString();
}

export async function guardarCampana(form: FormData) {
  await requerirPermiso("publicidad.gestionar");
  const archivosNuevos: string[] = [];
  let guardada = false;
  try {
    const id = campo(form, "id");
    const anterior = id ? (await db.$queryRaw<Campana[]>`SELECT * FROM PublicidadCampana WHERE id = ${id}`)[0] : null;
    if (id && !anterior) throw new ErrorPublico("No se encontró la campaña.");
    const anteriores = id ? await db.$queryRaw<EspacioCampana[]>`SELECT campanaId, ubicacion, imagenEscritorio, imagenMovil FROM PublicidadUbicacion WHERE campanaId=${id}` : [];
    const nombre = campo(form, "nombre"), anunciante = campo(form, "anunciante");
    if (!nombre || nombre.length > 160 || !anunciante || anunciante.length > 160) throw new ErrorPublico("Completa campaña y anunciante (máximo 160 caracteres).");
    const elegidas = form.getAll("ubicaciones").map(String);
    if (!elegidas.length || elegidas.some(u => !Object.hasOwn(UBICACIONES, u)) || new Set(elegidas).size !== elegidas.length) throw new ErrorPublico("Selecciona al menos un espacio válido.");
    const ubicaciones = (Object.keys(UBICACIONES) as Ubicacion[]).filter(u => elegidas.includes(u));
    const bytes = ubicaciones.flatMap(u => [form.get(`escritorio:${u}`), form.get(`movil:${u}`)]).reduce<number>((total, archivo) => total + (archivo instanceof File ? archivo.size : 0), 0);
    if (bytes > 6 * 1024 * 1024) throw new ErrorPublico("Las imágenes de un envío no pueden superar 6 MB en total.");
    const destino = destinoSeguro(campo(form, "destino"));
    if (destino.length > 2000) throw new ErrorPublico("El enlace es demasiado largo.");
    const inicio = instante(campo(form, "inicio")), fin = instante(campo(form, "fin"));
    if (fin <= inicio) throw new ErrorPublico("La fecha final debe ser posterior al inicio.");
    const activa = form.get("activa") === "on";
    const campanaId = id || randomUUID();
    const espacios: EspacioCampana[] = [];
    for (const ubicacion of ubicaciones) {
      const anteriorEspacio = anteriores.find(e => e.ubicacion === ubicacion);
      const escritorio = form.get(`escritorio:${ubicacion}`), movil = form.get(`movil:${ubicacion}`);
      if ((! (escritorio instanceof File) || !escritorio.size) && !anteriorEspacio) throw new ErrorPublico(`Sube una imagen principal para ${UBICACIONES[ubicacion]}.`);
      let imagenEscritorio = anteriorEspacio?.imagenEscritorio ?? "";
      let imagenMovil = form.get(`quitarMovil:${ubicacion}`) === "on" ? null : anteriorEspacio?.imagenMovil ?? null;
      if (escritorio instanceof File && escritorio.size) { imagenEscritorio = await guardarImagenPublicidad(escritorio); archivosNuevos.push(imagenEscritorio); }
      if (movil instanceof File && movil.size) { imagenMovil = await guardarImagenPublicidad(movil); archivosNuevos.push(imagenMovil); }
      espacios.push({ campanaId, ubicacion, imagenEscritorio, imagenMovil });
    }
    const principal = espacios[0];
    await db.$transaction(async tx => {
      // Los campos originales se conservan sincronizados para compatibilidad con respaldos anteriores.
      if (anterior) await tx.$executeRaw`UPDATE PublicidadCampana SET nombre=${nombre}, anunciante=${anunciante}, ubicacion=${principal.ubicacion}, destino=${destino}, imagenEscritorio=${principal.imagenEscritorio}, imagenMovil=${principal.imagenMovil}, inicio=${inicio}, fin=${fin}, activa=${activa} WHERE id=${campanaId}`;
      else await tx.$executeRaw`INSERT INTO PublicidadCampana (id,nombre,anunciante,ubicacion,destino,imagenEscritorio,imagenMovil,inicio,fin,activa) VALUES (${campanaId},${nombre},${anunciante},${principal.ubicacion},${destino},${principal.imagenEscritorio},${principal.imagenMovil},${inicio},${fin},${activa})`;
      await tx.$executeRaw`DELETE FROM PublicidadUbicacion WHERE campanaId=${campanaId}`;
      for (const e of espacios) await tx.$executeRaw`INSERT INTO PublicidadUbicacion (campanaId,ubicacion,imagenEscritorio,imagenMovil) VALUES (${campanaId},${e.ubicacion},${e.imagenEscritorio},${e.imagenMovil})`;
    });
    guardada = true;
    revalidatePath("/"); revalidatePath("/admin/publicidad");
  } catch (error) {
    if (!guardada) await Promise.all(archivosNuevos.map(eliminarImagenPublicidad));
    const mensaje = error instanceof ErrorPublico ? error.message : "No se pudo guardar. Revisa las imágenes y vuelve a intentarlo.";
    redirect(`/admin/publicidad?error=${encodeURIComponent(mensaje.slice(0, 250))}`);
  }
  redirect("/admin/publicidad?guardada=1");
}

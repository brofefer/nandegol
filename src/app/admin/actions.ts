"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slugify";

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

function numeroOpcional(formData: FormData, campo: string) {
  const valor = texto(formData, campo);
  return valor === "" ? null : Number(valor);
}

export async function crearNoticia(formData: FormData) {
  const titulo = texto(formData, "titulo");

  await db.noticia.create({
    data: {
      titulo,
      slug: texto(formData, "slug") || slugify(titulo),
      bajada: texto(formData, "bajada"),
      categoria: texto(formData, "categoria"),
      autor: texto(formData, "autor"),
      imagenDestacada: texto(formData, "imagenDestacada"),
      cuerpo: texto(formData, "cuerpo"),
      etiquetas: texto(formData, "etiquetas"),
      estado: texto(formData, "estado") || "BORRADOR",
      destacada: formData.get("destacada") === "on",
      ultimaHora: formData.get("ultimaHora") === "on",
    },
  });

  revalidatePath("/admin/noticias");
  revalidatePath("/noticias");
}

export async function crearPartido(formData: FormData) {
  await db.partido.create({
    data: {
      competicionId: texto(formData, "competicionId"),
      fechaNumero: Number(texto(formData, "fechaNumero")),
      dia: texto(formData, "dia"),
      hora: texto(formData, "hora"),
      estadio: texto(formData, "estadio"),
      localId: texto(formData, "localId"),
      visitanteId: texto(formData, "visitanteId"),
      estado: texto(formData, "estado") || "PROGRAMADO",
    },
  });

  revalidatePath("/admin/fixture");
  revalidatePath("/partidos");
}

export async function actualizarPartido(formData: FormData) {
  const partidoId = texto(formData, "partidoId");

  await db.partido.update({
    where: { id: partidoId },
    data: {
      golesLocal: numeroOpcional(formData, "golesLocal"),
      golesVisitante: numeroOpcional(formData, "golesVisitante"),
      estado: texto(formData, "estado"),
      figuraPartido: texto(formData, "figuraPartido"),
      observaciones: texto(formData, "observaciones"),
    },
  });

  revalidatePath("/admin/partidos");
  revalidatePath("/tabla");
  revalidatePath("/estadisticas");
}

export async function crearClub(formData: FormData) {
  const nombre = texto(formData, "nombre");
  const colores = [texto(formData, "colorPrimario"), texto(formData, "colorSecundario")].filter(Boolean);

  await db.club.create({
    data: {
      nombre,
      slug: texto(formData, "slug") || slugify(nombre),
      ciudad: texto(formData, "ciudad"),
      estadio: texto(formData, "estadio"),
      entrenador: texto(formData, "entrenador"),
      logoUrl: texto(formData, "logoUrl") || null,
      colores: JSON.stringify(colores.length ? colores : ["#061d38", "#d4af37"]),
      activo: formData.get("activo") === "on",
    },
  });

  revalidatePath("/admin/clubes");
  revalidatePath("/clubes");
}

export async function crearJugador(formData: FormData) {
  const nombre = texto(formData, "nombre");

  await db.jugador.create({
    data: {
      nombre,
      slug: texto(formData, "slug") || slugify(nombre),
      clubId: texto(formData, "clubId"),
      posicion: texto(formData, "posicion"),
      nacionalidad: texto(formData, "nacionalidad"),
      fechaNacimiento: texto(formData, "fechaNacimiento") || null,
      numeroCamiseta: numeroOpcional(formData, "numeroCamiseta"),
      fotoUrl: texto(formData, "fotoUrl") || null,
      activo: formData.get("activo") === "on",
    },
  });

  revalidatePath("/admin/jugadores");
}

export async function crearTransferencia(formData: FormData) {
  await db.transferencia.create({
    data: {
      jugadorNombre: texto(formData, "jugadorNombre"),
      clubOrigenId: texto(formData, "clubOrigenId") || null,
      clubDestinoId: texto(formData, "clubDestinoId") || null,
      tipo: texto(formData, "tipo"),
      estado: texto(formData, "estado"),
      fecha: texto(formData, "fecha"),
      fuente: texto(formData, "fuente"),
    },
  });

  revalidatePath("/admin/mercado");
  revalidatePath("/mercado");
}


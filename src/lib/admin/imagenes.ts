import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const tiposPermitidos = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);
const TAMANO_MAXIMO = 6 * 1024 * 1024;

async function guardarImagen(archivo: File, subcarpeta: "noticias" | "clubes", limite: number) {
  const extension = tiposPermitidos.get(archivo.type);
  if (!extension) throw new Error("La imagen debe ser JPG, PNG, WebP o AVIF.");
  if (archivo.size > limite) throw new Error(`La imagen no puede superar los ${limite / 1024 / 1024} MB.`);

  const nombre = `${randomUUID()}.${extension}`;
  const carpeta = path.join(process.cwd(), "public", "uploads", subcarpeta);
  await mkdir(carpeta, { recursive: true });
  await writeFile(path.join(carpeta, nombre), Buffer.from(await archivo.arrayBuffer()));
  return `/uploads/${subcarpeta}/${nombre}`;
}

export async function guardarImagenNoticia(archivo: File) {
  return guardarImagen(archivo, "noticias", TAMANO_MAXIMO);
}

export async function guardarImagenClub(archivo: File) {
  return guardarImagen(archivo, "clubes", 2 * 1024 * 1024);
}

export function validarUrlImagen(valor: string) {
  if (!valor) return "";
  let url: URL;
  try {
    url = new URL(valor);
  } catch {
    throw new Error("La URL de imagen no es válida.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("La URL de imagen debe comenzar con http:// o https://.");
  }
  return url.toString();
}

export async function eliminarImagenLocalNoticia(ruta: string) {
  return eliminarImagenLocal(ruta, "noticias");
}

export async function eliminarImagenLocalClub(ruta: string) {
  return eliminarImagenLocal(ruta, "clubes");
}

async function eliminarImagenLocal(ruta: string, subcarpeta: "noticias" | "clubes") {
  if (!ruta.startsWith(`/uploads/${subcarpeta}/`)) return;
  const carpeta = path.resolve(process.cwd(), "public", "uploads", subcarpeta);
  const archivo = path.resolve(process.cwd(), "public", ruta.replace(/^\//, ""));
  if (!archivo.startsWith(`${carpeta}${path.sep}`)) return;
  await unlink(archivo).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
}

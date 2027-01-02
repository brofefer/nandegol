import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

type Formato = "jpg" | "png" | "webp" | "avif";

const TAMANO_MAXIMO = 6 * 1024 * 1024;

// Tope de pixeles decodificados. Un archivo chico puede describir un bitmap
// enorme y agotar la memoria del proceso al abrirlo; el limite corta eso antes
// de decodificar, no despues.
const PIXELES_MAXIMOS = 50_000_000;

/**
 * Reconoce el formato por los bytes iniciales del archivo.
 *
 * El tipo declarado por el navegador (File.type) lo elige quien sube el
 * archivo, asi que no prueba nada: basta con renombrar un script a .png para
 * que llegue como image/png.
 */
export function detectarFormato(datos: Buffer): Formato | null {
  if (datos.length < 12) return null;

  if (datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff) return "jpg";
  if (datos.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (datos.subarray(0, 4).toString("ascii") === "RIFF" && datos.subarray(8, 12).toString("ascii") === "WEBP") return "webp";

  // AVIF y HEIF comparten la caja ftyp; solo se acepta la marca avif.
  if (datos.subarray(4, 8).toString("ascii") === "ftyp") {
    const marca = datos.subarray(8, 12).toString("ascii");
    if (marca === "avif" || marca === "avis") return "avif";
  }

  return null;
}

async function guardarImagen(
  archivo: File,
  subcarpeta: "noticias" | "clubes" | "publicidad",
  limite: number,
  ladoMaximo: number,
) {
  if (archivo.size > limite) {
    throw new Error(`La imagen no puede superar los ${limite / 1024 / 1024} MB.`);
  }

  const original = Buffer.from(await archivo.arrayBuffer());
  const formato = detectarFormato(original);
  if (!formato) throw new Error("La imagen debe ser JPG, PNG, WebP o AVIF.");

  // Se decodifica y se vuelve a exportar en lugar de guardar los bytes que
  // llegaron. Eso descarta metadatos, neutraliza archivos poliglota que son
  // imagen valida y otra cosa a la vez, y garantiza que lo guardado sea
  // exactamente lo que sharp produjo.
  const procesador = sharp(original, { limitInputPixels: PIXELES_MAXIMOS, failOn: "error" });

  let metadatos;
  try {
    metadatos = await procesador.metadata();
  } catch {
    throw new Error("La imagen esta danada o no se puede procesar.");
  }
  if (!metadatos.width || !metadatos.height) {
    throw new Error("La imagen esta danada o no se puede procesar.");
  }

  const redimensionado = procesador.rotate().resize({
    width: ladoMaximo,
    height: ladoMaximo,
    fit: "inside",
    withoutEnlargement: true,
  });

  const salida =
    formato === "jpg"
      ? await redimensionado.jpeg({ quality: 82, mozjpeg: true }).toBuffer()
      : formato === "png"
        ? await redimensionado.png({ compressionLevel: 9 }).toBuffer()
        : formato === "avif"
          ? await redimensionado.avif({ quality: 60 }).toBuffer()
          : await redimensionado.webp({ quality: 82 }).toBuffer();

  const nombre = `${randomUUID()}.${formato}`;
  const carpeta = path.join(process.cwd(), "public", "uploads", subcarpeta);
  await mkdir(carpeta, { recursive: true });
  await writeFile(path.join(carpeta, nombre), salida);
  return `/uploads/${subcarpeta}/${nombre}`;
}

export async function guardarImagenNoticia(archivo: File) {
  return guardarImagen(archivo, "noticias", TAMANO_MAXIMO, 2400);
}

export async function guardarImagenClub(archivo: File) {
  return guardarImagen(archivo, "clubes", 2 * 1024 * 1024, 512);
}

export async function guardarImagenPublicidad(archivo: File) {
  const ruta = await guardarImagen(archivo, "publicidad", 2 * 1024 * 1024, 2400);
  return ruta.replace("/uploads/publicidad/", "/api/publicidad/imagen/");
}

export async function eliminarImagenPublicidad(ruta: string) {
  const nombre = ruta.match(/^\/api\/publicidad\/imagen\/([a-f0-9-]+\.(?:jpg|png|webp|avif))$/)?.[1];
  if (!nombre) return;
  await unlink(path.join(process.cwd(), "public", "uploads", "publicidad", nombre)).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
}

export function validarUrlImagen(valor: string) {
  if (!valor) return "";
  let url: URL;
  try {
    url = new URL(valor);
  } catch {
    throw new Error("La URL de imagen no es válida.");
  }
  // http quedaria como contenido mixto dentro de una pagina servida por https,
  // y el navegador lo bloquea. En desarrollo se tolera para poder probar con
  // recursos locales.
  const permitidos = process.env.NODE_ENV === "production" ? ["https:"] : ["https:", "http:"];
  if (!permitidos.includes(url.protocol)) {
    throw new Error("La URL de imagen debe comenzar con https://.");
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

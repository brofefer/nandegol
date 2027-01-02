import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET(_request: Request, { params }: { params: Promise<{ nombre: string }> }) {
  const { nombre } = await params;
  if (!/^[a-f0-9-]+\.(jpg|png|webp|avif)$/.test(nombre)) return new Response(null, { status: 404 });
  const tipos: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };
  try {
    const datos = await readFile(path.join(process.cwd(), "public/uploads/publicidad", nombre));
    return new Response(datos, { headers: { "Content-Type": tipos[nombre.split(".").pop()!], "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
  } catch { return new Response(null, { status: 404 }); }
}

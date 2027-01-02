import "server-only";

import { existsSync } from "node:fs";
import path from "node:path";

// Los ajustes importados pueden referirse a archivos que no llegaron con el
// respaldo. Conservar el ajuste y usar el escudo del proveedor mientras falte.
export function escudoEquipo(ajuste: string | null | undefined, original: string | null | undefined) {
  if (!ajuste) return original ?? undefined;
  if (!ajuste.startsWith("/uploads/")) return ajuste;
  if (!/^\/uploads\/clubes\/[a-z0-9_-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(ajuste)) return original ?? undefined;
  return existsSync(path.join(process.cwd(), "public", ajuste)) ? ajuste : original ?? undefined;
}

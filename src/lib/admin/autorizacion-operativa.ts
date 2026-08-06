import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { obtenerSesionAdmin } from "@/lib/admin/auth";
import { rolTienePermiso, type Permiso } from "@/lib/admin/permisos";
import { CONFIGURACION_API_FOOTBALL } from "@/lib/sports-data/api-football/config";

/**
 * Autoriza las rutas operativas: sincronizacion y salud.
 *
 * Acepta dos credenciales porque hay dos consumidores distintos. Los trabajos
 * programados y las sondas de monitoreo usan el secreto por Bearer, que no
 * depende de una sesion de navegador. Desde el panel alcanza una sesion, pero
 * ademas se exige el permiso correspondiente: sin eso cualquier rol con acceso
 * al panel podria lanzar una sincronizacion y consumir la cuota diaria.
 */
export async function autorizadoOperativo(request: Request, permiso: Permiso) {
  const esperado = CONFIGURACION_API_FOOTBALL.secretoSincronizacion;
  const recibido = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";

  if (esperado.length >= 16 && recibido.length > 0) {
    // Se comparan los hashes para que timingSafeEqual reciba buffers de igual
    // longitud, sin que la comparacion revele el largo del secreto.
    const a = createHash("sha256").update(recibido).digest();
    const b = createHash("sha256").update(esperado).digest();
    if (timingSafeEqual(a, b)) return true;
  }

  const sesion = await obtenerSesionAdmin();
  return Boolean(sesion && rolTienePermiso(sesion.usuario.rol, permiso));
}

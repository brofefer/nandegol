import "server-only";

import { headers } from "next/headers";
import { db } from "@/lib/db";

const VENTANA_MS = 15 * 60 * 1000;
const MAX_FALLOS_POR_IP = 10;
const MAX_FALLOS_POR_EMAIL = 5;
const ESPERA_POR_FALLO_MS = 250;
const ESPERA_MAXIMA_MS = 2000;
const RETENCION_DIAS = 30;

/**
 * IP del cliente segun las cabeceras del proxy.
 *
 * Importante para el despliegue: x-forwarded-for es falsificable si el proceso
 * queda expuesto directo a Internet. Nginx debe sobrescribir la cabecera con
 * la IP real de la conexion, no agregarla. Aun con la IP falsificada sigue
 * vigente el limite por correo, que no depende del cliente.
 */
export async function obtenerIpCliente() {
  const cabeceras = await headers();
  const reenviada = cabeceras.get("x-forwarded-for")?.split(",")[0]?.trim();
  const directa = cabeceras.get("x-real-ip")?.trim();
  return (reenviada || directa || "desconocida").slice(0, 45);
}

export async function registrarIntentoAcceso(email: string, ip: string, exitoso: boolean) {
  await db.intentoAcceso.create({
    data: { email: email.slice(0, 191), ip, exitoso },
  });
}

/**
 * Cuenta los fallos recientes por IP y por correo. Se usan dos limites porque
 * cubren ataques distintos: muchas cuentas desde un mismo origen, y muchas
 * contrasenas contra una misma cuenta desde origenes rotativos.
 */
export async function verificarLimiteAcceso(email: string, ip: string) {
  const desde = new Date(Date.now() - VENTANA_MS);
  const [fallosIp, fallosEmail] = await Promise.all([
    db.intentoAcceso.count({ where: { ip, exitoso: false, creadoEn: { gte: desde } } }),
    db.intentoAcceso.count({ where: { email, exitoso: false, creadoEn: { gte: desde } } }),
  ]);

  return {
    bloqueado: fallosIp >= MAX_FALLOS_POR_IP || fallosEmail >= MAX_FALLOS_POR_EMAIL,
    fallosIp,
    fallosEmail,
  };
}

/**
 * Espera creciente antes de responder a un intento fallido. Se mantiene corta y
 * con tope: el freno real es el bloqueo por conteo, no la demora, que si fuera
 * larga se convertiria en su propio vector de agotamiento de conexiones.
 */
export async function esperaProgresiva(fallos: number) {
  const espera = Math.min(fallos * ESPERA_POR_FALLO_MS, ESPERA_MAXIMA_MS);
  if (espera > 0) await new Promise((resolver) => setTimeout(resolver, espera));
}

export async function limpiarIntentosAntiguos() {
  const limite = new Date(Date.now() - RETENCION_DIAS * 24 * 60 * 60 * 1000);
  const { count } = await db.intentoAcceso.deleteMany({
    where: { creadoEn: { lt: limite } },
  });
  return count;
}

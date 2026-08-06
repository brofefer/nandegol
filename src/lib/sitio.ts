/**
 * URL publica del sitio.
 *
 * Sale del entorno y no de una constante: es lo que usan metadataBase, el
 * sitemap y robots, y con un valor fijo las URLs canonicas y las de Open Graph
 * apuntarian al dominio equivocado en produccion.
 *
 * El valor por defecto es localhost, no un dominio inventado: si falta la
 * variable conviene que se note en desarrollo antes que publicar enlaces a un
 * dominio que no existe.
 */
export function urlSitio() {
  const configurada = process.env.NANDEGOL_BASE_URL?.trim();
  if (!configurada) return "http://localhost:3000";
  return configurada.replace(/\/$/, "");
}

export function urlAbsoluta(ruta: string) {
  return new URL(ruta.startsWith("/") ? ruta : `/${ruta}`, `${urlSitio()}/`).toString();
}

// Sin "server-only" a proposito: la interfaz necesita saber que puede hacer el
// rol para no ofrecer acciones que van a fallar. No hay secreto que proteger, es
// una tabla de decisiones. La autorizacion real ocurre igual en el servidor.

/**
 * Permisos por recurso y accion.
 *
 * Se verifican por permiso y no por rol: si manana se agrega un rol, alcanza
 * con declarar que permisos tiene, sin repasar cada Server Action buscando
 * comparaciones contra nombres de rol.
 */
export const PERMISOS = [
  "noticias.crear",
  "noticias.editar",
  "noticias.publicar",
  "noticias.eliminar",
  "partidos.ajustar",
  "partidos.crear",
  "clubes.ajustar",
  "clubes.crear",
  "jugadores.crear",
  "mercado.crear",
  "alineaciones.gestionar",
  "integracion.ejecutar",
  "usuarios.gestionar",
  "publicidad.gestionar",
] as const;

export type Permiso = (typeof PERMISOS)[number];

export const ROLES = ["ADMINISTRADOR", "EDITOR", "PERIODISTA", "CARGADOR_ESTADISTICAS"] as const;
export type Rol = (typeof ROLES)[number];

const PERMISOS_POR_ROL: Record<Rol, readonly Permiso[]> = {
  ADMINISTRADOR: PERMISOS,

  // Responsable del contenido editorial: escribe, publica y corrige datos
  // deportivos, pero no ejecuta sincronizaciones ni administra cuentas.
  EDITOR: [
    "noticias.crear",
    "noticias.editar",
    "noticias.publicar",
    "noticias.eliminar",
    "partidos.ajustar",
    "clubes.ajustar",
    "alineaciones.gestionar",
  ],

  // Escribe y edita, pero no publica ni elimina: la decision de que sale
  // publicado queda en manos de un editor.
  PERIODISTA: ["noticias.crear", "noticias.editar"],

  // Carga datos deportivos sin tocar el contenido editorial.
  CARGADOR_ESTADISTICAS: [
    "partidos.ajustar",
    "partidos.crear",
    "clubes.ajustar",
    "clubes.crear",
    "jugadores.crear",
    "mercado.crear",
    "alineaciones.gestionar",
  ],
};

export function esRol(valor: string): valor is Rol {
  return (ROLES as readonly string[]).includes(valor);
}

/**
 * Un rol desconocido no recibe ningun permiso. Ante un valor inesperado en la
 * base conviene negar y que el problema se note, en lugar de conceder de mas.
 */
export function permisosDeRol(rol: string): readonly Permiso[] {
  return esRol(rol) ? PERMISOS_POR_ROL[rol] : [];
}

export function rolTienePermiso(rol: string, permiso: Permiso) {
  return permisosDeRol(rol).includes(permiso);
}

export const ETIQUETAS_ROL: Record<Rol, string> = {
  ADMINISTRADOR: "Administrador",
  EDITOR: "Editor",
  PERIODISTA: "Periodista",
  CARGADOR_ESTADISTICAS: "Cargador de estadísticas",
};

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Paginacion por enlaces, sin estado en cliente.
 *
 * Se construye sobre los parametros de consulta actuales para no perder los
 * filtros activos al cambiar de pagina.
 */
export function Paginacion({
  ruta,
  parametros,
  pagina,
  porPagina,
  total,
}: {
  ruta: string;
  parametros: Record<string, string | undefined>;
  pagina: number;
  porPagina: number;
  total: number;
}) {
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  if (paginas <= 1) return null;

  const desde = (pagina - 1) * porPagina + 1;
  const hasta = Math.min(pagina * porPagina, total);

  function enlace(destino: number) {
    const consulta = new URLSearchParams();
    for (const [clave, valor] of Object.entries(parametros)) {
      if (valor) consulta.set(clave, valor);
    }
    consulta.set("pagina", String(destino));
    return `${ruta}?${consulta.toString()}`;
  }

  const claseBoton = "flex h-10 items-center gap-1 rounded-md border border-slate-300 px-3 text-sm font-bold text-slate-800 hover:bg-slate-100";
  const claseInactiva = "flex h-10 items-center gap-1 rounded-md border border-slate-200 px-3 text-sm font-bold text-slate-400";

  return (
    <nav className="mt-5 flex flex-wrap items-center justify-between gap-3" aria-label="Paginación">
      <p className="text-sm text-slate-600">
        Mostrando {desde}–{hasta} de {total.toLocaleString("es-PY")}
      </p>
      <div className="flex items-center gap-2">
        {pagina > 1 ? (
          <Link href={enlace(pagina - 1)} className={claseBoton} rel="prev">
            <ChevronLeft className="h-4 w-4" />Anterior
          </Link>
        ) : (
          <span className={claseInactiva} aria-disabled="true"><ChevronLeft className="h-4 w-4" />Anterior</span>
        )}
        <span className="text-sm font-bold text-slate-700">Página {pagina} de {paginas}</span>
        {pagina < paginas ? (
          <Link href={enlace(pagina + 1)} className={claseBoton} rel="next">
            Siguiente<ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className={claseInactiva} aria-disabled="true">Siguiente<ChevronRight className="h-4 w-4" /></span>
        )}
      </div>
    </nav>
  );
}

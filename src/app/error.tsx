"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Pantalla de error del sitio publico.
 *
 * No muestra el mensaje del error: puede contener detalles de la base o del
 * proveedor. Se expone unicamente el digest, que sirve para localizar la
 * ocurrencia en los registros del servidor.
 */
export default function ErrorGlobal({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // En desarrollo conviene verlo en consola; en produccion el registro real lo
    // hace el servidor.
    if (process.env.NODE_ENV !== "production") console.error("Error en la pagina:", error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-20 text-center">
      <div className="max-w-xl">
        <AlertTriangle className="mx-auto h-14 w-14 text-amber-600" />
        <h1 className="mt-6 text-3xl font-black text-slate-950">Algo falló de nuestro lado</h1>
        <p className="mt-3 text-slate-600">
          No pudimos cargar esta sección. Ya quedó registrado; podés reintentar o volver a la
          portada.
        </p>
        {error.digest && (
          <p className="mt-4 font-mono text-xs text-slate-400">referencia: {error.digest}</p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />Reintentar
          </button>
          <Link
            href="/"
            className="rounded-md border border-slate-300 px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-100"
          >
            Ir a la portada
          </Link>
        </div>
      </div>
    </main>
  );
}

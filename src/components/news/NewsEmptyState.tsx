import { Newspaper } from "lucide-react";

export function NewsEmptyState({ busqueda }: { busqueda?: string }) {
  return (
    <div className="grid min-h-56 place-items-center border-y border-slate-200 bg-white px-6 text-center">
      <div>
        <Newspaper className="mx-auto h-9 w-9 text-slate-300" />
        <h2 className="mt-3 text-lg font-black text-slate-800">{busqueda ? "Sin resultados" : "No hay noticias publicadas"}</h2>
        <p className="mt-1 text-sm text-slate-500">{busqueda ? `No encontramos noticias para “${busqueda}”.` : "Las nuevas publicaciones aparecerán aquí."}</p>
      </div>
    </div>
  );
}

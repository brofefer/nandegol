import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata: Metadata = {
  title: "Página no encontrada",
  // Un 404 no aporta nada al indice y consume presupuesto de rastreo.
  robots: { index: false, follow: true },
};

const ATAJOS = [
  { href: "/noticias", texto: "Últimas noticias" },
  { href: "/partidos", texto: "Fixture y resultados" },
  { href: "/tabla", texto: "Tabla de posiciones" },
  { href: "/estadisticas", texto: "Estadísticas" },
];

export default function NoEncontrado() {
  return (
    <SiteShell>
      <main className="mx-auto grid max-w-3xl place-items-center px-4 py-20 text-center">
        <Compass className="h-14 w-14 text-red-700" />
        <h1 className="mt-6 text-4xl font-black text-slate-950">Esta página no existe</h1>
        <p className="mt-3 max-w-xl text-slate-600">
          Puede que el enlace esté mal escrito, o que la nota que buscabas se haya movido. Te dejamos
          los accesos más usados.
        </p>
        <nav className="mt-8 flex flex-wrap justify-center gap-3">
          {ATAJOS.map((atajo) => (
            <Link
              key={atajo.href}
              href={atajo.href}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100"
            >
              {atajo.texto}
            </Link>
          ))}
        </nav>
        <Link href="/" className="mt-8 rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white">
          Volver a la portada
        </Link>
      </main>
    </SiteShell>
  );
}

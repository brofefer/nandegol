import Link from "next/link";
import { ShieldX } from "lucide-react";

export default function Forbidden() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-md border border-slate-800 bg-white p-8 text-center shadow-2xl">
        <ShieldX className="mx-auto h-12 w-12 text-red-700" />
        <h1 className="mt-4 text-2xl font-black text-slate-950">Sin permiso</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tu cuenta está activa, pero tu rol no habilita esta acción. Si necesitás acceso, pedíselo
          a un administrador.
        </p>
        <Link
          href="/admin"
          className="mt-6 inline-block rounded-md bg-slate-950 px-4 py-2 text-sm font-bold text-white"
        >
          Volver al panel
        </Link>
      </div>
    </main>
  );
}

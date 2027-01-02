import Image from "next/image";
import Link from "next/link";
import { BotonPreferenciasAnalytics } from "@/components/analytics/AnalyticsConsent";

export function Footer() {
  return (
    <footer className="mt-12 bg-[#061d38] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-slate-950 p-2 ring-2 ring-amber-300/70">
              <Image src="/brand/nandegol-logo.png" alt="Ñandegol" width={80} height={80} className="h-full w-full object-contain" />
            </span>
            <div>
              <div className="text-3xl font-black text-white">ÑANDE<span className="text-amber-300">GOL</span></div>
              <div className="text-xs font-bold uppercase text-amber-100/80">Noticias & análisis de fútbol</div>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">Portal deportivo paraguayo con noticias, datos, fixture, tabla, estadísticas y mercado de pases.</p>
        </div>
        <div className="grid gap-2 text-sm">
          <strong>Secciones</strong>
          <Link href="/copa-paraguay">Copa Paraguay</Link>
          <Link href="/partidos">Partidos</Link>
          <Link href="/tabla">Tabla</Link>
          <Link href="/estadisticas">Estadísticas</Link>
        </div>
        <div className="grid gap-2 text-sm">
          <strong>Ñandegol</strong>
          <Link href="/contacto">Contacto</Link>
          <Link href="/privacidad">Privacidad y medición</Link>
          <BotonPreferenciasAnalytics />
        </div>
      </div>
    </footer>
  );
}

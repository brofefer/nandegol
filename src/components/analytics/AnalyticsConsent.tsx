"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import { detenerAnalytics, iniciarAnalytics } from "./control";

const CLAVE = "nandegol_analytics_consentimiento";
const ABRIR = "nandegol-configurar-analitica";
type Decision = "aceptado" | "rechazado" | "pendiente" | "cargando";

function leerDecision(): Decision {
  try { const valor = localStorage.getItem(CLAVE); return valor === "aceptado" || valor === "rechazado" ? valor : "pendiente"; }
  catch { return "pendiente"; }
}

export function AnalyticsConsent() {
  const ruta = usePathname();
  const privada = ruta.startsWith("/admin") || ruta.startsWith("/acceso-nandegol");
  const [decision, setDecision] = useState<Decision>("cargando");
  const [abierto, setAbierto] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setDecision(leerDecision()), 0);
    const abrir = () => setAbierto(true);
    const cambio = (evento: StorageEvent) => { if (evento.key === CLAVE) { detenerAnalytics(); window.location.reload(); } };
    window.addEventListener(ABRIR, abrir);
    window.addEventListener("storage", cambio);
    return () => { clearTimeout(timer); window.removeEventListener(ABRIR, abrir); window.removeEventListener("storage", cambio); };
  }, []);
  useEffect(() => {
    if (privada) { detenerAnalytics(); return; }
    if (decision === "aceptado") iniciarAnalytics();
  }, [decision, privada]);
  function elegir(valor: "aceptado" | "rechazado") {
    const estabaActivo = Boolean(document.getElementById("nandegol-google-analytics"));
    let guardado = false;
    try { localStorage.setItem(CLAVE, valor); guardado = true; } catch { /* La decisión dura esta visita si el navegador bloquea el almacenamiento. */ }
    if (valor === "rechazado") detenerAnalytics();
    setDecision(valor); setAbierto(false);
    if (guardado && ((valor === "rechazado" && estabaActivo) || (valor === "aceptado" && estabaActivo))) window.location.reload();
  }
  if (privada || decision === "cargando" || (!abierto && decision !== "pendiente")) return null;
  return <section aria-label="Preferencias de medición" className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[100] mx-auto max-w-6xl rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-lg md:bottom-4 md:flex md:items-center md:gap-5">
    <p className="min-w-0 flex-1 text-[13px] leading-5 text-slate-700"><strong className="text-slate-950">Tu privacidad.</strong> Con tu permiso usamos Google Analytics y sus cookies para conocer las visitas. Puedes cambiar tu decisión cuando quieras. <Link className="font-bold text-red-700 underline" href="/privacidad">Más información</Link>.</p>
    <div className="mt-2 flex gap-2 md:mt-0 md:shrink-0"><button type="button" onClick={() => elegir("rechazado")} className="min-h-10 flex-1 rounded-md border border-slate-300 px-4 text-sm font-bold hover:bg-slate-50 md:flex-none">Rechazar</button><button type="button" onClick={() => elegir("aceptado")} className="min-h-10 flex-1 rounded-md bg-red-700 px-4 text-sm font-bold text-white hover:bg-red-800 md:flex-none">Aceptar</button></div>
  </section>;
}
export function BotonPreferenciasAnalytics() {
  return <button type="button" className="w-fit text-left hover:underline" onClick={() => window.dispatchEvent(new Event(ABRIR))}>Preferencias de medición</button>;
}

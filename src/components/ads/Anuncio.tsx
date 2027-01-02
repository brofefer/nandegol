"use client";

import { useEffect, useRef } from "react";

type AnuncioProps = { id: string; nombre: string; destino: string; imagenEscritorio: string; imagenMovil: string | null; formato: "leaderboard" | "horizontal" | "rectangle" | "vertical"; soloMovil: boolean };
function registrar(id: string, tipo: "carga" | "visible" | "clic") {
  const datos = JSON.stringify({ id, tipo });
  if (!navigator.sendBeacon || !navigator.sendBeacon("/api/publicidad/evento", new Blob([datos], { type: "application/json" }))) void fetch("/api/publicidad/evento", { method: "POST", headers: { "Content-Type": "application/json" }, body: datos, keepalive: true });
}
export function Anuncio({ id, nombre, destino, imagenEscritorio, imagenMovil, formato, soloMovil }: AnuncioProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || (soloMovil && window.matchMedia("(min-width: 640px)").matches)) return;
    registrar(id, "carga");
    let tiempo: ReturnType<typeof setTimeout> | undefined;
    let registrado = false;
    const observador = new IntersectionObserver(([entrada]) => {
      clearTimeout(tiempo);
      if (!registrado && entrada.isIntersecting && entrada.intersectionRatio >= 0.5 && document.visibilityState === "visible") {
        tiempo = setTimeout(() => { registrado = true; registrar(id, "visible"); observador.disconnect(); }, 1000);
      }
    }, { threshold: [0.5] });
    const visibilidad = () => { if (document.visibilityState !== "visible") clearTimeout(tiempo); else if (!registrado) { observador.unobserve(elemento); observador.observe(elemento); } };
    document.addEventListener("visibilitychange", visibilidad);
    observador.observe(elemento);
    return () => { clearTimeout(tiempo); observador.disconnect(); document.removeEventListener("visibilitychange", visibilidad); };
  }, [id, soloMovil]);
  return <aside ref={ref} aria-label="Publicidad" className="w-full text-center"><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Publicidad</p><a href={destino} target="_blank" rel="sponsored noopener noreferrer" aria-label={`Publicidad: ${nombre}`} onClick={() => registrar(id, "clic")} className="block overflow-hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"><picture className={`mx-auto flex w-full items-center justify-center ${formato === "rectangle" || formato === "vertical" ? "max-w-[300px]" : "max-w-[728px]"}`}>{imagenMovil && <source media="(max-width: 639px)" srcSet={imagenMovil} />}<img src={imagenEscritorio} alt={nombre} className={`block h-auto max-h-[250px] w-auto max-w-full object-contain ${formato === "vertical" ? "lg:max-h-[600px]" : ""}`} /></picture></a></aside>;
}

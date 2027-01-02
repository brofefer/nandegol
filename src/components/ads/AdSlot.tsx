"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { AnuncioPublico, Ubicacion } from "@/lib/publicidad/datos";
import { siguienteCampana } from "@/lib/publicidad/rotacion";
import { Anuncio } from "./Anuncio";
import { usePublicidad } from "./ProveedorPublicidad";

const SIN_ANUNCIOS: AnuncioPublico[] = [];
const INTERVALO_MS = 15_000;

export function AdSlot({ ubicacion, formato, className }: { ubicacion: Ubicacion; formato: "leaderboard" | "horizontal" | "rectangle" | "vertical"; className?: string }) {
  const lista = usePublicidad()[ubicacion] ?? SIN_ANUNCIOS;
  const [seleccionado, setSeleccionado] = useState<string | null>(() => lista[0]?.id ?? null);
  const [visible, setVisible] = useState(false);
  const [alturaMinima, setAlturaMinima] = useState(0);
  const contenedor = useRef<HTMLDivElement>(null);
  const anuncio = lista.find(c => c.id === seleccionado) ?? lista[0];
  useEffect(() => {
    const elemento = contenedor.current;
    if (!elemento) return;
    const observador = new IntersectionObserver(([entrada]) => { setVisible(entrada.isIntersecting && entrada.intersectionRatio >= 0.5); }, { threshold: [0.5] });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [lista.length]);
  useEffect(() => {
    const elemento = contenedor.current;
    if (!elemento || lista.length < 2) return;
    // Conserva el mayor alto observado para que la portada no salte cada vez
    // que alternan piezas de distintas proporciones.
    const medir = () => {
      const altura = elemento.getBoundingClientRect().height;
      setAlturaMinima(anterior => altura > anterior + 0.5 ? altura : anterior);
    };
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    const redimensionar = () => setAlturaMinima(0);
    window.addEventListener("resize", redimensionar);
    return () => { observador.disconnect(); window.removeEventListener("resize", redimensionar); };
  }, [lista.length]);
  useEffect(() => {
    if (lista.length < 2 || !visible) return;
    let intervalo: number | undefined;
    const programar = () => {
      clearInterval(intervalo);
      if (document.visibilityState !== "visible") return;
      intervalo = window.setInterval(() => {
        setSeleccionado(actual => siguienteCampana(lista, lista.some(c => c.id === actual) ? actual : lista[0]?.id ?? null, Date.now()));
      }, INTERVALO_MS);
    };
    programar();
    document.addEventListener("visibilitychange", programar);
    return () => { clearInterval(intervalo); document.removeEventListener("visibilitychange", programar); };
  }, [lista, visible]);
  if (!anuncio) return null;
  return <div ref={contenedor} className={cn(className)} style={lista.length > 1 && alturaMinima ? { minHeight: alturaMinima } : undefined}><Anuncio key={`${ubicacion}:${anuncio.id}`} id={anuncio.id} nombre={anuncio.nombre} destino={anuncio.destino} imagenEscritorio={anuncio.imagenEscritorio} imagenMovil={anuncio.imagenMovil} formato={formato} soloMovil={ubicacion === "portada-flujo-movil"} /></div>;
}

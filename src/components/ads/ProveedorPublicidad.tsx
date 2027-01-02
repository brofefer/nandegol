"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { AnunciosPorUbicacion } from "@/lib/publicidad/datos";

const PublicidadContexto = createContext<AnunciosPorUbicacion>({});
export function ProveedorPublicidad({ inicial, children }: { inicial: AnunciosPorUbicacion; children: React.ReactNode }) {
  const [anuncios, setAnuncios] = useState(inicial);
  useEffect(() => {
    let vigente = true;
    const actualizar = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const respuesta = await fetch("/api/publicidad/activas", { cache: "no-store" });
        if (respuesta.ok && vigente) setAnuncios(await respuesta.json() as AnunciosPorUbicacion);
      } catch { /* Ante una falla se conserva la última lista disponible. */ }
    };
    const intervalo = window.setInterval(actualizar, 60_000);
    const visibilidad = () => { if (document.visibilityState === "visible") void actualizar(); };
    document.addEventListener("visibilitychange", visibilidad);
    return () => { vigente = false; clearInterval(intervalo); document.removeEventListener("visibilitychange", visibilidad); };
  }, []);
  useEffect(() => {
    const ahora = Date.now();
    const vencimientos = Object.values(anuncios).flatMap(lista => lista?.map(c => Date.parse(c.fin)).filter(fin => Number.isFinite(fin) && fin > ahora) ?? []);
    if (!vencimientos.length) return;
    const espera = Math.min(Math.min(...vencimientos) - ahora + 50, 2_147_483_647);
    const timer = window.setTimeout(() => setAnuncios(actual => {
      const resultado: AnunciosPorUbicacion = {};
      for (const [ubicacion, lista] of Object.entries(actual)) resultado[ubicacion as keyof AnunciosPorUbicacion] = lista?.filter(c => Date.parse(c.fin) > Date.now());
      return resultado;
    }), espera);
    return () => clearTimeout(timer);
  }, [anuncios]);
  return <PublicidadContexto.Provider value={anuncios}>{children}</PublicidadContexto.Provider>;
}
export function usePublicidad() { return useContext(PublicidadContexto); }

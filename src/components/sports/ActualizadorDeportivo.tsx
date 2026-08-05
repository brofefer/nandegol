"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Renueva los componentes de servidor sin recargar la página completa.
 * La tarea se pausa en pestañas ocultas para evitar consultas innecesarias.
 */
export function ActualizadorDeportivo({ intervalo = 60_000 }: { intervalo?: number }) {
  const router = useRouter();

  useEffect(() => {
    function actualizar() {
      if (document.visibilityState === "visible") router.refresh();
    }

    const temporizador = window.setInterval(actualizar, intervalo);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      window.clearInterval(temporizador);
      document.removeEventListener("visibilitychange", actualizar);
    };
  }, [intervalo, router]);

  return null;
}

// Resolvedor del alias "@/" para el runner de pruebas de Node.
//
// tsconfig mapea "@/*" a "src/*", pero eso lo entiende TypeScript, no Node. Sin
// este hook cualquier modulo que importe "@/lib/algo" falla al cargarse.
//
// Se resuelve con un hook propio en lugar de sumar un runner con soporte de
// alias: el proyecto no tiene ninguna dependencia de pruebas y no hace falta
// agregar una para esto.

import { existsSync } from "node:fs";
import { resolve as resolverRuta } from "node:path";
import { pathToFileURL } from "node:url";

const RAIZ_SRC = resolverRuta("src");

// TypeScript permite importar sin extension; Node exige la ruta completa, asi
// que se prueban las formas habituales.
const CANDIDATOS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

export function resolve(especificador, contexto, siguiente) {
  if (!especificador.startsWith("@/")) return siguiente(especificador, contexto);

  const base = resolverRuta(RAIZ_SRC, especificador.slice(2));
  for (const sufijo of CANDIDATOS) {
    const ruta = `${base}${sufijo}`;
    if (existsSync(ruta)) {
      return siguiente(pathToFileURL(ruta).href, contexto);
    }
  }

  throw new Error(`No se pudo resolver ${especificador} dentro de ${RAIZ_SRC}.`);
}

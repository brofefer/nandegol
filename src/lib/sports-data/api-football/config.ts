import "server-only";

import { DESFASE_HORARIO_PARAGUAY, ZONA_HORARIA_PARAGUAY } from "@/lib/fecha-hora";

export type LigaApiFootball = {
  id: number;
  clave: "apertura" | "intermedia" | "clausura" | "copa-paraguay" | "supercopa";
  nombre: string;
};

function enteroPositivo(valor: string | undefined, respaldo: number) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : respaldo;
}

export const LIGAS_API_FOOTBALL: LigaApiFootball[] = [
  {
    id: enteroPositivo(process.env.APISPORTS_LIGA_APERTURA_ID, 250),
    clave: "apertura",
    nombre: "Division Profesional - Apertura",
  },
  {
    id: enteroPositivo(process.env.APISPORTS_LIGA_INTERMEDIA_ID, 251),
    clave: "intermedia",
    nombre: "Division Intermedia",
  },
  {
    id: enteroPositivo(process.env.APISPORTS_LIGA_CLAUSURA_ID, 252),
    clave: "clausura",
    nombre: "Division Profesional - Clausura",
  },
  {
    id: enteroPositivo(process.env.APISPORTS_COPA_PARAGUAY_ID, 501),
    clave: "copa-paraguay",
    nombre: "Copa Paraguay",
  },
  {
    id: enteroPositivo(process.env.APISPORTS_SUPERCOPA_ID, 961),
    clave: "supercopa",
    nombre: "Supercopa",
  },
];

export const CONFIGURACION_API_FOOTBALL = {
  baseUrl: "https://v3.football.api-sports.io",
  temporada: enteroPositivo(process.env.APISPORTS_TEMPORADA, 2026),
  zonaHoraria: ZONA_HORARIA_PARAGUAY,
  desfaseHorario: DESFASE_HORARIO_PARAGUAY,
  ligaPrincipalId: enteroPositivo(process.env.APISPORTS_LIGA_PRINCIPAL_ID, 252),
  reservaSolicitudes: enteroPositivo(process.env.APISPORTS_RESERVA_SOLICITUDES, 15),
  claveApi: process.env.APISPORTS_KEY?.trim() || "",
  secretoSincronizacion: process.env.APISPORTS_SYNC_SECRET?.trim() || "",
} as const;

export type ModoProveedorDeportivo = "auto" | "simulado" | "api-football";

export function obtenerModoProveedor(): ModoProveedorDeportivo {
  const valor = process.env.SPORTS_DATA_PROVIDER?.trim().toLowerCase();
  if (valor === "simulado" || valor === "api-football") return valor;
  return "auto";
}

export function apiFootballConfigurada() {
  return CONFIGURACION_API_FOOTBALL.claveApi.length > 0;
}

export function obtenerLigaPrincipal() {
  return (
    LIGAS_API_FOOTBALL.find(
      (liga) => liga.id === CONFIGURACION_API_FOOTBALL.ligaPrincipalId,
    ) ?? LIGAS_API_FOOTBALL[0]
  );
}

export function obtenerLigaClausura() {
  return (
    LIGAS_API_FOOTBALL.find((liga) => liga.clave === "clausura")
    ?? obtenerLigaPrincipal()
  );
}

export function esLigaPermitida(id: number) {
  return LIGAS_API_FOOTBALL.some((liga) => liga.id === id);
}

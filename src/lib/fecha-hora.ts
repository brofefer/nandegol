// Paraguay mantiene UTC-03:00 durante todo el año. Usamos el identificador
// IANA porque es el formato aceptado por Intl y por API-Football.
export const ZONA_HORARIA_PARAGUAY = "America/Asuncion";
export const DESFASE_HORARIO_PARAGUAY = "UTC-03:00";

function valorParte(partes: Intl.DateTimeFormatPart[], tipo: Intl.DateTimeFormatPartTypes) {
  return partes.find((parte) => parte.type === tipo)?.value ?? "";
}

export function formatearFecha(fecha: string | Date) {
  if (typeof fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fecha.slice(0, 10)) && !fecha.includes("T")) {
    const [anio, mes, dia] = fecha.slice(0, 10).split("-");
    return `${dia}-${mes}-${anio}`;
  }

  const valor = fecha instanceof Date ? fecha : new Date(fecha);
  if (Number.isNaN(valor.getTime())) return "";
  const partes = new Intl.DateTimeFormat("es-PY", {
    timeZone: ZONA_HORARIA_PARAGUAY,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(valor);
  return `${valorParte(partes, "day")}-${valorParte(partes, "month")}-${valorParte(partes, "year")}`;
}

export function formatearFechaHoraParaguay(fecha: string | Date) {
  const valor = fecha instanceof Date ? fecha : new Date(fecha);
  if (Number.isNaN(valor.getTime())) return "";
  const partes = new Intl.DateTimeFormat("es-PY", {
    timeZone: ZONA_HORARIA_PARAGUAY,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(valor);
  return `${valorParte(partes, "day")}-${valorParte(partes, "month")}-${valorParte(partes, "year")} ${valorParte(partes, "hour")}:${valorParte(partes, "minute")}`;
}

// datetime-local exige YYYY-MM-DDTHH:mm aunque la fecha visible use DD-MM-YYYY.
export function valorFechaHoraLocalParaguay(fecha: Date | null) {
  if (!fecha) return "";
  const partes = new Intl.DateTimeFormat("es-PY", {
    timeZone: ZONA_HORARIA_PARAGUAY,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(fecha);
  return `${valorParte(partes, "year")}-${valorParte(partes, "month")}-${valorParte(partes, "day")}T${valorParte(partes, "hour")}:${valorParte(partes, "minute")}`;
}

// Paraguay dejo de aplicar horario de verano y mantiene UTC-03:00 todo el año.
//
// El identificador IANA se conserva porque es lo que espera API-Football, pero
// NO se usa para formatear: la base de datos horaria del runtime puede ser
// anterior a ese cambio y devolver UTC-04:00 entre marzo y octubre. Node 22.14
// trae tzdata 2024b, que todavia aplica la regla vieja, con lo cual medio año de
// horarios de partidos se mostraba una hora antes de lo real.
//
// Al ser un desfase fijo, calcularlo a mano es a la vez mas simple y mas
// confiable que depender de que el servidor tenga tzdata al dia.
export const ZONA_HORARIA_PARAGUAY = "America/Asuncion";
export const DESFASE_HORARIO_PARAGUAY = "UTC-03:00";
const DESFASE_MINUTOS_PARAGUAY = -180;

function dos(valor: number) {
  return String(valor).padStart(2, "0");
}

/**
 * Descompone un instante en las partes de la hora paraguaya.
 *
 * Se desplaza el instante por el desfase y se leen los componentes en UTC, de
 * modo que el resultado no dependa de la zona del sistema ni de su tzdata.
 */
function partesParaguay(valor: Date) {
  const desplazada = new Date(valor.getTime() + DESFASE_MINUTOS_PARAGUAY * 60_000);
  return {
    anio: String(desplazada.getUTCFullYear()),
    mes: dos(desplazada.getUTCMonth() + 1),
    dia: dos(desplazada.getUTCDate()),
    hora: dos(desplazada.getUTCHours()),
    minuto: dos(desplazada.getUTCMinutes()),
  };
}

function comoFecha(fecha: string | Date) {
  const valor = fecha instanceof Date ? fecha : new Date(fecha);
  return Number.isNaN(valor.getTime()) ? null : valor;
}

export function formatearFecha(fecha: string | Date) {
  // Una fecha sin hora se formatea tal cual. Convertirla a Date la interpretaria
  // como medianoche UTC, que en Paraguay es el dia anterior a las 21:00.
  if (typeof fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fecha.slice(0, 10)) && !fecha.includes("T")) {
    const [anio, mes, dia] = fecha.slice(0, 10).split("-");
    return `${dia}-${mes}-${anio}`;
  }

  const valor = comoFecha(fecha);
  if (!valor) return "";
  const { dia, mes, anio } = partesParaguay(valor);
  return `${dia}-${mes}-${anio}`;
}

export function formatearFechaHoraParaguay(fecha: string | Date) {
  const valor = comoFecha(fecha);
  if (!valor) return "";
  const { dia, mes, anio, hora, minuto } = partesParaguay(valor);
  return `${dia}-${mes}-${anio} ${hora}:${minuto}`;
}

export function formatearHoraParaguay(fecha: string | Date) {
  const valor = comoFecha(fecha);
  if (!valor) return "";
  const { hora, minuto } = partesParaguay(valor);
  return `${hora}:${minuto}`;
}

/**
 * Fecha y hora paraguayas por separado, listas para los DTO publicos.
 *
 * Antes cada consumidor resolvia esto por su cuenta: unos recortaban la cadena
 * guardada y otros la convertian, con lo cual el mismo partido se mostraba con
 * horas distintas segun de donde viniera el dato.
 */
export function fechaYHoraParaguay(fecha: string | Date) {
  const valor = comoFecha(fecha);
  if (!valor) return { fecha: "", hora: "" };
  const { anio, mes, dia, hora, minuto } = partesParaguay(valor);
  return { fecha: `${anio}-${mes}-${dia}`, hora: `${hora}:${minuto}` };
}

/**
 * Convierte a un instante UTC lo que entrega API-Football.
 *
 * API-Football responde la hora local de la zona pedida, pero con el desfase que
 * cree vigente: para America/Asuncion devuelve -04:00, un horario de verano que
 * Paraguay ya no aplica. La parte local es correcta; la etiqueta no. Por eso se
 * toma la hora tal como viene y se le aplica el desfase real de -03:00.
 *
 * Las cadenas ya expresadas en UTC (terminan en Z) se respetan sin tocar: son
 * instantes absolutos, no horas locales mal etiquetadas.
 */
export function instanteDesdeApiFootball(cadena: string) {
  const valor = cadena.trim();
  if (/Z$/i.test(valor)) {
    const enUtc = new Date(valor);
    return Number.isNaN(enUtc.getTime()) ? null : enUtc;
  }

  const partes = valor.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (!partes) {
    const suelto = new Date(valor);
    return Number.isNaN(suelto.getTime()) ? null : suelto;
  }

  const [, anio, mes, dia, hora, minuto] = partes;
  return new Date(`${anio}-${mes}-${dia}T${hora}:${minuto}:00${DESFASE_HORARIO_PARAGUAY.replace("UTC", "")}`);
}

// datetime-local exige YYYY-MM-DDTHH:mm aunque la fecha visible use DD-MM-YYYY.
export function valorFechaHoraLocalParaguay(fecha: Date | null) {
  if (!fecha) return "";
  const { anio, mes, dia, hora, minuto } = partesParaguay(fecha);
  return `${anio}-${mes}-${dia}T${hora}:${minuto}`;
}

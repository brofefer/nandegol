import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  fechaYHoraParaguay,
  formatearFecha,
  formatearFechaHoraParaguay,
  instanteDesdeApiFootball,
  valorFechaHoraLocalParaguay,
} from "@/lib/fecha-hora";

describe("formatearFecha", () => {
  it("usa el orden dia-mes-anio", () => {
    assert.equal(formatearFecha("2026-08-05"), "05-08-2026");
  });

  it("no corre el dia con una fecha sin hora", () => {
    // Una fecha suelta se interpretaria como medianoche UTC, que en Paraguay es
    // el dia anterior a las 21:00. Por eso el formateo no pasa por Date.
    assert.equal(formatearFecha("2026-01-01"), "01-01-2026");
    assert.equal(formatearFecha("2026-12-31"), "31-12-2026");
  });

  it("convierte un instante UTC a la fecha paraguaya", () => {
    // 02:00 UTC del 6 de agosto son las 23:00 del 5 en Paraguay.
    assert.equal(formatearFecha(new Date("2026-08-06T02:00:00Z")), "05-08-2026");
  });

  it("devuelve cadena vacia ante una fecha invalida", () => {
    assert.equal(formatearFecha("no-es-una-fecha"), "");
    assert.equal(formatearFecha(new Date("invalido")), "");
  });
});

describe("formatearFechaHoraParaguay", () => {
  it("aplica el desfase de tres horas", () => {
    assert.equal(formatearFechaHoraParaguay(new Date("2026-08-05T23:30:00Z")), "05-08-2026 20:30");
  });

  it("usa reloj de 24 horas", () => {
    assert.equal(formatearFechaHoraParaguay(new Date("2026-08-05T18:00:00Z")), "05-08-2026 15:00");
    // Sin hour12:false esto diria "12:00 a. m." en lugar de 00:00.
    assert.equal(formatearFechaHoraParaguay(new Date("2026-08-05T03:00:00Z")), "05-08-2026 00:00");
  });

  it("cruza correctamente el cambio de dia", () => {
    assert.equal(formatearFechaHoraParaguay(new Date("2026-08-06T01:00:00Z")), "05-08-2026 22:00");
  });

  it("Paraguay no aplica horario de verano", () => {
    // El desfase es el mismo en enero y en julio; si alguna vez cambiara, estas
    // dos aserciones dejarian de coincidir.
    assert.equal(formatearFechaHoraParaguay(new Date("2026-01-15T15:00:00Z")), "15-01-2026 12:00");
    assert.equal(formatearFechaHoraParaguay(new Date("2026-07-15T15:00:00Z")), "15-07-2026 12:00");
  });
});

describe("valorFechaHoraLocalParaguay", () => {
  it("entrega el formato que exige datetime-local", () => {
    const valor = valorFechaHoraLocalParaguay(new Date("2026-08-05T23:30:00Z"));
    assert.equal(valor, "2026-08-05T20:30");
    assert.match(valor, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });

  it("devuelve cadena vacia sin fecha", () => {
    assert.equal(valorFechaHoraLocalParaguay(null), "");
  });

  it("es reversible con el desfase del panel", () => {
    // El panel reconstruye la fecha agregando ":00-03:00". Ese ida y vuelta debe
    // devolver el mismo instante, que es lo que hace confiable la programacion
    // de noticias.
    const original = new Date("2026-08-05T23:30:00Z");
    const reconstruida = new Date(`${valorFechaHoraLocalParaguay(original)}:00-03:00`);
    assert.equal(reconstruida.toISOString(), original.toISOString());
  });
});

describe("instanteDesdeApiFootball", () => {
  it("reinterpreta el desfase equivocado que devuelve la API", () => {
    // API-Football responde -04:00 para America/Asuncion por tener una base
    // horaria previa a la abolicion del horario de verano. La hora local (17:30)
    // es la correcta; el desfase real es -03:00, o sea 20:30 UTC.
    const instante = instanteDesdeApiFootball("2026-08-07T17:30:00-04:00");
    assert.equal(instante?.toISOString(), "2026-08-07T20:30:00.000Z");
  });

  it("respeta un desfase que ya viene correcto", () => {
    const instante = instanteDesdeApiFootball("2026-08-07T17:30:00-03:00");
    assert.equal(instante?.toISOString(), "2026-08-07T20:30:00.000Z");
  });

  it("no toca las cadenas que ya estan en UTC", () => {
    // Son instantes absolutos, no horas locales mal etiquetadas.
    const instante = instanteDesdeApiFootball("2026-08-07T20:30:00.000Z");
    assert.equal(instante?.toISOString(), "2026-08-07T20:30:00.000Z");
  });

  it("la hora local se conserva al volver a formatear", () => {
    // Es la propiedad que importa: lo que la API dijo como hora local es lo que
    // el hincha tiene que ver.
    const instante = instanteDesdeApiFootball("2026-08-07T17:30:00-04:00");
    assert.equal(fechaYHoraParaguay(instante!).hora, "17:30");
  });

  it("devuelve null ante una cadena invalida", () => {
    assert.equal(instanteDesdeApiFootball("no-es-fecha"), null);
    assert.equal(instanteDesdeApiFootball(""), null);
  });
});

describe("fechaYHoraParaguay", () => {
  it("separa fecha y hora en horario paraguayo", () => {
    const resultado = fechaYHoraParaguay(new Date("2026-08-07T20:30:00Z"));
    assert.equal(resultado.fecha, "2026-08-07");
    assert.equal(resultado.hora, "17:30");
  });

  it("cruza el cambio de dia correctamente", () => {
    const resultado = fechaYHoraParaguay(new Date("2026-08-08T01:00:00Z"));
    assert.equal(resultado.fecha, "2026-08-07");
    assert.equal(resultado.hora, "22:00");
  });

  it("devuelve vacio ante una fecha invalida", () => {
    assert.deepEqual(fechaYHoraParaguay("no-es-fecha"), { fecha: "", hora: "" });
  });
});

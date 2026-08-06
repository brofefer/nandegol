import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { faseDePartido, resumirVentanas } from "@/lib/sports-data/api-football/ventanas";

const AHORA = new Date("2026-08-05T23:00:00Z").getTime();

/** Inicio del partido a N minutos de ahora. Negativo = ya empezo. */
function enMinutos(minutos: number) {
  return new Date(AHORA + minutos * 60_000);
}

describe("faseDePartido: partido en curso", () => {
  it("cualquier estado activo va a minuto a minuto", () => {
    for (const estado of ["1H", "HT", "2H", "ET", "BT", "P", "INT", "LIVE"]) {
      assert.equal(faseDePartido({ estado, inicio: enMinutos(-30), ahora: AHORA }), "en-juego", estado);
    }
  });

  it("un estado activo manda incluso si el horario no cuadra", () => {
    // Si la API dice que se esta jugando, se le cree por encima del reloj.
    assert.equal(faseDePartido({ estado: "1H", inicio: enMinutos(500), ahora: AHORA }), "en-juego");
  });
});

describe("faseDePartido: ventana de alineaciones", () => {
  it("se abre 45 minutos antes", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(45), ahora: AHORA }), "alineaciones");
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(44), ahora: AHORA }), "alineaciones");
  });

  it("sigue abierta a mitad de la ventana", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(30), ahora: AHORA }), "alineaciones");
  });

  it("se cierra 15 minutos antes y pasa a minuto a minuto", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(16), ahora: AHORA }), "alineaciones");
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(15), ahora: AHORA }), "en-juego");
  });

  it("todavia no se abre a 46 minutos", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(46), ahora: AHORA }), "programado");
  });

  it("tambien aplica a un partido con horario a confirmar", () => {
    assert.equal(faseDePartido({ estado: "TBD", inicio: enMinutos(30), ahora: AHORA }), "alineaciones");
  });
});

describe("faseDePartido: seguimiento del partido", () => {
  it("un NS cuyo horario ya paso se sigue igual", () => {
    // La API puede tardar en pasar el estado a 1H; esperar la actualizacion
    // dejaria el marcador atrasado justo al comienzo.
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(-5), ahora: AHORA }), "en-juego");
  });

  it("se sigue hasta tres horas y media despues del inicio", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(-209), ahora: AHORA }), "en-juego");
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(-211), ahora: AHORA }), "fuera");
  });
});

describe("faseDePartido: fuera de ventana", () => {
  it("un partido programado para mas tarde solo cuenta como programado", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(180), ahora: AHORA }), "programado");
  });

  it("mas alla de doce horas queda fuera", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: enMinutos(13 * 60), ahora: AHORA }), "fuera");
  });

  it("un partido terminado o cancelado queda fuera", () => {
    for (const estado of ["FT", "AET", "PEN", "CANC", "PST", "ABD", "WO", "AWD"]) {
      assert.equal(faseDePartido({ estado, inicio: enMinutos(-30), ahora: AHORA }), "fuera", estado);
    }
  });

  it("sin fecha de inicio queda fuera", () => {
    assert.equal(faseDePartido({ estado: "NS", inicio: null, ahora: AHORA }), "fuera");
    assert.equal(faseDePartido({ estado: "NS", inicio: "no-es-fecha", ahora: AHORA }), "fuera");
  });
});

describe("resumirVentanas", () => {
  it("un partido en juego manda sobre los demas", () => {
    const resumen = resumirVentanas(["programado", "alineaciones", "en-juego"]);
    assert.equal(resumen.fase, "en-juego");
    assert.equal(resumen.activa, true);
  });

  it("sin partidos en juego manda la ventana de alineaciones", () => {
    const resumen = resumirVentanas(["programado", "alineaciones", "fuera"]);
    assert.equal(resumen.fase, "alineaciones");
    assert.equal(resumen.activa, true);
  });

  it("solo programados no justifica gastar cuota en cada pasada", () => {
    // Es la diferencia entre el ciclo diario y el minuto a minuto: un partido a
    // la noche no amerita consultar la API cada 15 segundos desde la mañana.
    const resumen = resumirVentanas(["programado", "programado"]);
    assert.equal(resumen.fase, "programado");
    assert.equal(resumen.activa, false);
    assert.equal(resumen.programados, 2);
  });

  it("sin nada que hacer queda inactiva", () => {
    const resumen = resumirVentanas(["fuera", "fuera"]);
    assert.equal(resumen.fase, "inactiva");
    assert.equal(resumen.activa, false);
  });

  it("una lista vacia queda inactiva", () => {
    assert.equal(resumirVentanas([]).fase, "inactiva");
    assert.equal(resumirVentanas([]).activa, false);
  });

  it("cuenta cada fase por separado", () => {
    const resumen = resumirVentanas(["en-juego", "en-juego", "alineaciones", "programado", "fuera"]);
    assert.equal(resumen.enJuego, 2);
    assert.equal(resumen.alineaciones, 1);
    assert.equal(resumen.programados, 1);
  });
});

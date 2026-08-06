import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ESTADOS_TRABAJO,
  debeDetenerLote,
  esTerminal,
  esperaAntesDeReintentar,
  resumirLote,
  siguienteEstado,
  type ResultadoIntento,
} from "@/lib/sports-data/api-football/cola-estados";

const completo: ResultadoIntento = { tipo: "completo", recursosActualizados: 5, solicitudes: 20 };
const parcial: ResultadoIntento = { tipo: "parcial", recursosActualizados: 2, solicitudes: 20, error: "x" };
const fallo: ResultadoIntento = { tipo: "error", error: "timeout", solicitudes: 3 };
const ocupado: ResultadoIntento = { tipo: "ocupado" };

describe("esTerminal", () => {
  it("los estados terminados no vuelven a tomarse", () => {
    for (const estado of ["COMPLETO", "PARCIAL", "FALLIDO", "CANCELADO"] as const) {
      assert.equal(esTerminal(estado), true, estado);
    }
  });

  it("pendiente y ejecutando siguen en curso", () => {
    assert.equal(esTerminal("PENDIENTE"), false);
    assert.equal(esTerminal("EJECUTANDO"), false);
  });
});

describe("siguienteEstado", () => {
  it("un exito cierra el trabajo", () => {
    assert.deepEqual(siguienteEstado(completo, 0, 3), { estado: "COMPLETO", consumeIntento: true });
  });

  it("un resultado parcial tambien cierra: no conviene repetir lo ya hecho", () => {
    assert.deepEqual(siguienteEstado(parcial, 0, 3), { estado: "PARCIAL", consumeIntento: true });
  });

  it("un fallo vuelve a la cola mientras queden intentos", () => {
    assert.deepEqual(siguienteEstado(fallo, 0, 3), { estado: "PENDIENTE", consumeIntento: true });
    assert.deepEqual(siguienteEstado(fallo, 1, 3), { estado: "PENDIENTE", consumeIntento: true });
  });

  it("al agotar los intentos queda fallido", () => {
    assert.deepEqual(siguienteEstado(fallo, 2, 3), { estado: "FALLIDO", consumeIntento: true });
  });

  it("con un solo intento permitido, el primer fallo es definitivo", () => {
    assert.deepEqual(siguienteEstado(fallo, 0, 1), { estado: "FALLIDO", consumeIntento: true });
  });

  it("estar ocupado no gasta un intento", () => {
    // El bloqueo global lo puede tener una sincronizacion manual. Si consumiera
    // intentos, un trabajo podria agotarlos sin haberse ejecutado nunca.
    assert.deepEqual(siguienteEstado(ocupado, 0, 3), { estado: "PENDIENTE", consumeIntento: false });
    assert.deepEqual(siguienteEstado(ocupado, 2, 3), { estado: "PENDIENTE", consumeIntento: false });
  });
});

describe("esperaAntesDeReintentar", () => {
  it("crece con cada intento", () => {
    assert.ok(esperaAntesDeReintentar(2) > esperaAntesDeReintentar(1));
    assert.ok(esperaAntesDeReintentar(3) > esperaAntesDeReintentar(2));
  });

  it("tiene tope de quince minutos", () => {
    assert.equal(esperaAntesDeReintentar(50), 15 * 60_000);
  });

  it("nunca es negativa", () => {
    assert.ok(esperaAntesDeReintentar(0) >= 0);
    assert.ok(esperaAntesDeReintentar(-3) >= 0);
  });
});

describe("debeDetenerLote", () => {
  it("no detiene cuando no se conoce la cuota", () => {
    // En la primera pasada todavia no hay lectura de cuota; detenerse ahi
    // impediria arrancar.
    assert.equal(debeDetenerLote({ solicitudesRestantes: null, reserva: 15, costoEstimadoSiguiente: 400 }), false);
  });

  it("detiene si la cuota cayo a la reserva", () => {
    assert.ok(debeDetenerLote({ solicitudesRestantes: 15, reserva: 15, costoEstimadoSiguiente: 1 }));
    assert.ok(debeDetenerLote({ solicitudesRestantes: 3, reserva: 15, costoEstimadoSiguiente: 1 }));
  });

  it("detiene si el proximo trabajo perforaria la reserva", () => {
    // 100 restantes, cuesta 90, reserva 15: quedarian 10 y hay que frenar antes.
    assert.ok(debeDetenerLote({ solicitudesRestantes: 100, reserva: 15, costoEstimadoSiguiente: 90 }));
  });

  it("continua si el proximo trabajo entra con holgura", () => {
    assert.equal(debeDetenerLote({ solicitudesRestantes: 100, reserva: 15, costoEstimadoSiguiente: 40 }), false);
  });

  it("continua cuando el costo del proximo es desconocido y hay cuota", () => {
    assert.equal(debeDetenerLote({ solicitudesRestantes: 100, reserva: 15, costoEstimadoSiguiente: null }), false);
  });
});

describe("resumirLote", () => {
  it("cuenta cada estado y calcula el avance", () => {
    const resumen = resumirLote([
      { estado: "COMPLETO" },
      { estado: "COMPLETO" },
      { estado: "PARCIAL" },
      { estado: "FALLIDO" },
      { estado: "PENDIENTE" },
    ]);
    assert.equal(resumen.total, 5);
    assert.equal(resumen.completos, 2);
    assert.equal(resumen.parciales, 1);
    assert.equal(resumen.fallidos, 1);
    assert.equal(resumen.pendientes, 1);
    // Cuatro de cinco terminaron, con exito o sin el.
    assert.equal(resumen.terminados, 4);
    assert.equal(resumen.porcentaje, 80);
  });

  it("un lote vacio no divide por cero", () => {
    assert.equal(resumirLote([]).porcentaje, 0);
    assert.equal(resumirLote([]).total, 0);
  });

  it("un lote sin terminar informa cero por ciento", () => {
    assert.equal(resumirLote([{ estado: "PENDIENTE" }, { estado: "EJECUTANDO" }]).porcentaje, 0);
  });

  it("cubre todos los estados declarados", () => {
    const resumen = resumirLote(ESTADOS_TRABAJO.map((estado) => ({ estado })));
    assert.equal(resumen.total, ESTADOS_TRABAJO.length);
    assert.equal(resumen.pendientes + resumen.ejecutando + resumen.terminados, ESTADOS_TRABAJO.length);
  });
});

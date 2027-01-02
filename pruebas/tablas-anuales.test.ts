import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calcularTablasAnuales, formatearPromedio, type PartidoAnual } from "@/lib/sports-data/tablas-anuales-calculo";

const partido = (temporada: number, localId: number, visitanteId: number, golesLocal: number | null, golesVisitante: number | null, estado = "FT", ligaId = 250): PartidoAnual => ({ temporada, ligaId, localId, visitanteId, golesLocal, golesVisitante, estado });

describe("tablas anuales", () => {
  it("suma Apertura y Clausura, resultados otorgados y solo los tres años correspondientes", () => {
    const resultado = calcularTablasAnuales([
      partido(2024, 1, 2, 1, 0), partido(2025, 2, 1, 1, 1),
      partido(2026, 1, 2, 3, 0, "AWD"), partido(2026, 2, 1, 2, 1, "FT", 252),
      partido(2026, 1, 3, null, null, "NS"), partido(2023, 1, 2, 9, 0),
      partido(2026, 1, 2, 9, 0, "FT", 501),
    ], 2026);
    assert.deepEqual(resultado.acumulada.map((fila) => [fila.equipoId, fila.puntos, fila.jugados]), [[1, 3, 2], [2, 3, 2], [3, 0, 0]]);
    const uno = resultado.promedios.find((fila) => fila.equipoId === 1)!;
    assert.equal(uno.puntos, 7);
    assert.equal(uno.jugados, 4);
    assert.deepEqual(uno.puntosPorAnio, { 2024: 3, 2025: 1, 2026: 3 });
    assert.equal(resultado.cobertura.reduce((suma, item) => suma + item.registrados, 0), 5);
    assert.equal(resultado.cobertura.reduce((suma, item) => suma + item.conResultado, 0), 4);
    assert.equal(resultado.promedios.find((fila) => fila.equipoId === 3)?.jugados, 0);
  });

  it("ordena por cociente real y trunca el promedio como la referencia", () => {
    assert.equal(formatearPromedio(239, 132), "1,810");
    assert.equal(formatearPromedio(107, 88), "1,215");
    assert.equal(formatearPromedio(30, 44), "0,681");
    assert.equal(formatearPromedio(0, 0), "—");
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contarArquerosTitulares, type PartidoConAlineaciones } from "@/lib/sports-data/normalizar-arqueros";

const alineacion = (teamId: number, jugadorId: number, name: string) => ({ team: { id: teamId }, startXI: [{ player: { id: jugadorId, name, pos: "G" } }] });
const partido = (cambios: Partial<PartidoConAlineaciones> = {}): PartidoConAlineaciones => ({ localId: 1179, visitanteId: 1176, localNombre: "Libertad Asuncion", visitanteNombre: "Cerro Porteno", estado: "FT", alineaciones: [alineacion(1179, 1, "Arquero A"), alineacion(1176, 2, "Arquero B")], alineacionesManuales: null, ...cambios });

describe("titularidades de arqueros", () => {
  it("cuenta arqueros por equipo y solo en partidos realmente disputados", () => {
    const datos = contarArquerosTitulares([partido(), partido({ estado: "NS" }), partido({ estado: "AWD" })]);
    assert.equal(datos.partidosJugados, 1);
    assert.equal(datos.alineacionesRegistradas, 2);
    assert.equal(datos.alineacionesEsperadas, 2);
    assert.deepEqual(datos.filas.map((fila) => [fila.jugador, fila.equipo, fila.titularidades]), [["Arquero A", "Libertad", 1], ["Arquero B", "Cerro Porteño", 1]]);
  });

  it("cuenta solo alineaciones identificables y usa la editorial cuando falta la del proveedor", () => {
    const datos = contarArquerosTitulares([partido({ alineaciones: [alineacion(1179, 1, "Arquero A")], alineacionesManuales: [alineacion(1176, 2, "Arquero B")] }), partido({ alineaciones: [], alineacionesManuales: null })]);
    assert.equal(datos.alineacionesRegistradas, 2);
    assert.equal(datos.alineacionesEsperadas, 4);
    assert.equal(datos.filas[0].titularidades, 1);
  });

  it("no cuenta una alineación ambigua ni toma un suplente como titular", () => {
    const ambigua = { team: { id: 1179 }, startXI: [{ player: { id: 1, name: "A", pos: "G" } }, { player: { id: 3, name: "C", pos: "G" } }], substitutes: [{ player: { id: 4, name: "D", pos: "G" } }] };
    const datos = contarArquerosTitulares([partido({ alineaciones: [ambigua] })]);
    assert.equal(datos.alineacionesRegistradas, 0);
    assert.equal(datos.filas.length, 0);
  });
});

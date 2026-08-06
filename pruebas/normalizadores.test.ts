import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizarEstadoPartido } from "@/lib/sports-data/api-football/normalizadores";

// Lista completa de codigos de estado que publica API-Football. Se cubren todos
// para que un codigo nuevo o mal mapeado no pase silenciosamente a "scheduled",
// que es lo que haria parecer programado un partido ya jugado.
const ESTADOS_ESPERADOS: Record<string, string> = {
  TBD: "to_be_defined",
  NS: "scheduled",
  "1H": "live",
  HT: "halftime",
  "2H": "live",
  ET: "live",
  BT: "live",
  P: "live",
  LIVE: "live",
  SUSP: "suspended",
  INT: "interrupted",
  FT: "finished",
  AET: "finished",
  PEN: "finished",
  PST: "postponed",
  CANC: "cancelled",
  ABD: "abandoned",
  AWD: "awarded",
  WO: "walkover",
};

describe("normalizarEstadoPartido", () => {
  for (const [codigo, esperado] of Object.entries(ESTADOS_ESPERADOS)) {
    it(`traduce ${codigo} a ${esperado}`, () => {
      assert.equal(normalizarEstadoPartido(codigo), esperado);
    });
  }

  it("un partido terminado nunca queda como programado", () => {
    // Es el error mas costoso de este mapeo: mostrar como pendiente un partido
    // que ya se jugo.
    for (const codigo of ["FT", "AET", "PEN"]) {
      assert.equal(normalizarEstadoPartido(codigo), "finished", codigo);
    }
  });

  it("un codigo desconocido cae en scheduled", () => {
    assert.equal(normalizarEstadoPartido("XX"), "scheduled");
    assert.equal(normalizarEstadoPartido(""), "scheduled");
  });

  it("distingue mayusculas, como los codigos de la API", () => {
    // La API entrega los codigos en mayusculas. Si algun dia llegaran en
    // minusculas, esta prueba deja constancia de que no se interpretan.
    assert.equal(normalizarEstadoPartido("ft"), "scheduled");
  });
});

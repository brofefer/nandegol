import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizarEstadoPartido } from "@/lib/sports-data/api-football/normalizadores";
import { nombreEquipo } from "@/lib/sports-data/nombres-equipos";
import { escudoEquipo } from "@/lib/sports-data/escudo-equipo";
import { asignarEscudosManuales } from "@/lib/sports-data/escudos-manuales";
import type { Match } from "@/types/match";

describe("nombres editoriales de equipos", () => {
  it("corrige por identificador y preserva equipos no reconocidos", () => {
    assert.equal(nombreEquipo(1179, "Libertad Asuncion"), "Libertad");
    assert.equal(nombreEquipo(1176, "Cerro Porteno"), "Cerro Porteño");
    assert.equal(nombreEquipo(1185, "Rubio NU"), "Rubio Ñu");
    assert.equal(nombreEquipo(1177, "SOL DE America"), "Sol de América");
    assert.equal(nombreEquipo(999999, "Equipo desconocido"), "Equipo desconocido");
    assert.equal(nombreEquipo(null, "Sin club informado"), "Sin club informado");
  });
});

describe("escudos editoriales", () => {
  it("recurre al original si falta el archivo local y conserva URLs editoriales", () => {
    const original = "https://media.api-sports.io/football/teams/1185.png";
    assert.equal(escudoEquipo("/uploads/clubes/archivo-inexistente.png", original), original);
    assert.equal(escudoEquipo("/uploads/clubes/../privado.png", original), original);
    assert.equal(escudoEquipo("https://example.com/escudo.png", original), "https://example.com/escudo.png");
    assert.equal(escudoEquipo(null, null), undefined);
  });

  it("completa solo coincidencias únicas en partidos manuales sin reemplazar escudos", () => {
    const partido = { homeTeamExternalId: -1, homeTeamName: "Fernando de la Mora", awayTeamExternalId: -2, awayTeamName: "Oriental" } as Match;
    const equipos = [
      { nombre: "Fernando De La Mora", logoUrl: "fernando.png" },
      { nombre: "Oriental", logoUrl: "uno.png" },
      { nombre: "Oriental", logoUrl: "dos.png" },
    ];
    const [manual] = asignarEscudosManuales([partido], equipos);
    assert.equal(manual.homeTeamLogoUrl, "fernando.png");
    assert.equal(manual.awayTeamLogoUrl, undefined);
    const [existente] = asignarEscudosManuales([{ ...partido, homeTeamLogoUrl: "editorial.png" }], equipos);
    assert.equal(existente.homeTeamLogoUrl, "editorial.png");
    const [externo] = asignarEscudosManuales([{ ...partido, homeTeamExternalId: 123 }], equipos);
    assert.equal(externo.homeTeamLogoUrl, undefined);
  });
});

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

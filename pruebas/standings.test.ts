import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calcularTabla, ordenarTabla } from "@/lib/standings";
import type { Club } from "@/types/club";
import type { Match, MatchStatus } from "@/types/match";
import type { Standing } from "@/types/standing";

const CLUBES = [
  { id: "cerro", name: "Cerro Porteño" },
  { id: "olimpia", name: "Olimpia" },
  { id: "libertad", name: "Libertad" },
  { id: "guarani", name: "Guaraní" },
] as Club[];

let contador = 0;

function partido(
  local: string,
  visitante: string,
  golesLocal: number | null,
  golesVisitante: number | null,
  estado: MatchStatus = "finished",
  fecha = "2026-03-01",
): Match {
  contador += 1;
  return {
    id: `partido-${contador}`,
    competitionId: "clausura",
    round: 1,
    date: fecha,
    time: "20:00",
    stadium: "La Nueva Olla",
    homeTeamId: local,
    awayTeamId: visitante,
    homeScore: golesLocal,
    awayScore: golesVisitante,
    status: estado,
    events: [],
  } as Match;
}

function fila(tabla: Standing[], clubId: string) {
  const encontrada = tabla.find((f) => f.clubId === clubId);
  assert.ok(encontrada, `no se encontro la fila de ${clubId}`);
  return encontrada;
}

describe("puntaje", () => {
  it("incluye adjudicaciones con marcador y no inventa resultados de walkover", () => {
    const tabla = calcularTabla([partido("olimpia", "cerro", 3, 0, "awarded"), partido("cerro", "libertad", null, null, "walkover")], CLUBES);
    assert.equal(fila(tabla, "olimpia").points, 3);
    assert.equal(fila(tabla, "cerro").played, 1);
    assert.equal(fila(tabla, "libertad").played, 0);
  });
  it("la victoria otorga tres puntos", () => {
    const tabla = calcularTabla([partido("cerro", "olimpia", 2, 0)], CLUBES);
    assert.equal(fila(tabla, "cerro").points, 3);
    assert.equal(fila(tabla, "cerro").won, 1);
    assert.equal(fila(tabla, "olimpia").points, 0);
    assert.equal(fila(tabla, "olimpia").lost, 1);
  });

  it("el empate otorga un punto a cada uno", () => {
    const tabla = calcularTabla([partido("cerro", "olimpia", 1, 1)], CLUBES);
    assert.equal(fila(tabla, "cerro").points, 1);
    assert.equal(fila(tabla, "olimpia").points, 1);
    assert.equal(fila(tabla, "cerro").drawn, 1);
  });

  it("acumula goles a favor y en contra desde ambos lados", () => {
    const tabla = calcularTabla(
      [partido("cerro", "olimpia", 3, 1), partido("olimpia", "cerro", 2, 0)],
      CLUBES,
    );
    const cerro = fila(tabla, "cerro");
    assert.equal(cerro.goalsFor, 3);
    assert.equal(cerro.goalsAgainst, 3);
    assert.equal(cerro.goalDifference, 0);
    assert.equal(cerro.played, 2);
    assert.equal(cerro.points, 3);
  });
});

describe("partidos que no deben contar", () => {
  it("ignora los que no estan finalizados", () => {
    for (const estado of ["scheduled", "live", "halftime", "postponed", "suspended", "cancelled"] as MatchStatus[]) {
      const tabla = calcularTabla([partido("cerro", "olimpia", 5, 0, estado)], CLUBES);
      assert.equal(fila(tabla, "cerro").played, 0, estado);
      assert.equal(fila(tabla, "cerro").points, 0, estado);
    }
  });

  it("ignora un finalizado sin marcador", () => {
    // Ocurre cuando la API marca el partido como jugado pero todavia no publica
    // el resultado. Sumarlo como 0-0 inventaria un empate.
    const tabla = calcularTabla([partido("cerro", "olimpia", null, null)], CLUBES);
    assert.equal(fila(tabla, "cerro").played, 0);
    assert.equal(fila(tabla, "olimpia").played, 0);
  });

  it("ignora un finalizado con un solo marcador cargado", () => {
    const tabla = calcularTabla([partido("cerro", "olimpia", 2, null)], CLUBES);
    assert.equal(fila(tabla, "cerro").played, 0);
  });
});

describe("orden y desempates", () => {
  it("ordena por puntos", () => {
    const tabla = calcularTabla(
      [partido("cerro", "olimpia", 1, 0), partido("libertad", "guarani", 1, 1)],
      CLUBES,
    );
    assert.equal(tabla[0].clubId, "cerro");
    assert.equal(tabla[0].position, 1);
  });

  it("con puntos iguales desempata por diferencia de gol", () => {
    const tabla = calcularTabla(
      [partido("cerro", "guarani", 1, 0), partido("olimpia", "libertad", 4, 0)],
      CLUBES,
    );
    assert.equal(tabla[0].clubId, "olimpia");
    assert.equal(tabla[1].clubId, "cerro");
  });

  it("con misma diferencia desempata por goles a favor", () => {
    const tabla = calcularTabla(
      [partido("cerro", "guarani", 1, 0), partido("olimpia", "libertad", 3, 2)],
      CLUBES,
    );
    // Ambos ganaron con +1; Olimpia convirtio mas.
    assert.equal(tabla[0].clubId, "olimpia");
    assert.equal(tabla[1].clubId, "cerro");
  });

  it("empatado en todo, ordena por nombre para que la posicion sea estable", () => {
    const tabla = ordenarTabla(
      [
        { clubId: "olimpia", points: 3, goalDifference: 1, goalsFor: 1 } as Standing,
        { clubId: "cerro", points: 3, goalDifference: 1, goalsFor: 1 } as Standing,
      ],
      CLUBES,
    );
    // "Cerro Porteño" antes que "Olimpia" en orden alfabetico español.
    assert.equal(tabla[0].clubId, "cerro");
    assert.equal(tabla[1].clubId, "olimpia");
  });

  it("asigna posiciones consecutivas desde 1", () => {
    const tabla = calcularTabla(
      [partido("cerro", "olimpia", 2, 0), partido("libertad", "guarani", 1, 0)],
      CLUBES,
    );
    assert.deepEqual(
      tabla.map((f) => f.position),
      [1, 2, 3, 4],
    );
  });

  it("incluye a los clubes sin partidos jugados", () => {
    const tabla = calcularTabla([partido("cerro", "olimpia", 1, 0)], CLUBES);
    assert.equal(tabla.length, 4);
    assert.equal(fila(tabla, "libertad").played, 0);
  });
});

describe("ultimos cinco", () => {
  it("guarda como maximo cinco resultados", () => {
    const partidos = Array.from({ length: 7 }, (_, i) =>
      partido("cerro", "olimpia", 1, 0, "finished", `2026-03-0${i + 1}`),
    );
    assert.equal(fila(calcularTabla(partidos, CLUBES), "cerro").lastFive.length, 5);
  });

  it("registra el resultado desde la perspectiva de cada club", () => {
    const tabla = calcularTabla([partido("cerro", "olimpia", 2, 1)], CLUBES);
    assert.deepEqual(fila(tabla, "cerro").lastFive, ["W"]);
    assert.deepEqual(fila(tabla, "olimpia").lastFive, ["L"]);
  });

  it("el mas reciente queda primero", () => {
    const tabla = calcularTabla(
      [
        partido("cerro", "olimpia", 1, 0, "finished", "2026-03-01"),
        partido("cerro", "libertad", 0, 0, "finished", "2026-03-08"),
        partido("cerro", "guarani", 0, 2, "finished", "2026-03-15"),
      ],
      CLUBES,
    );
    assert.deepEqual(fila(tabla, "cerro").lastFive, ["L", "D", "W"]);
  });

  it("respeta el orden cronologico aunque la entrada venga desordenada", () => {
    // La entrada real llega de la base y no necesariamente ordenada por fecha.
    // Si el calculo confia en el orden del arreglo, la racha sale invertida y el
    // ultimo resultado mostrado no es el ultimo partido jugado.
    const tabla = calcularTabla(
      [
        partido("cerro", "guarani", 0, 2, "finished", "2026-03-15"),
        partido("cerro", "olimpia", 1, 0, "finished", "2026-03-01"),
        partido("cerro", "libertad", 0, 0, "finished", "2026-03-08"),
      ],
      CLUBES,
    );
    assert.deepEqual(fila(tabla, "cerro").lastFive, ["L", "D", "W"]);
  });
});

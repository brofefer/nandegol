import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculatePlayerStats } from "@/lib/stats";
import type { Match, MatchEvent } from "@/types/match";
import type { Player } from "@/types/player";

// Solo se cubren los conteos que se derivan de eventos reales: goles,
// asistencias y tarjetas.
//
// Los campos cleanSheets, goalsAgainst, played y goalAverage NO se prueban a
// proposito. Sus formulas actuales (3 - rojas, amarillas + 1, 2 + goles +
// asistencias) no calculan nada, son relleno de la etapa de maqueta. Fijarlas en
// una prueba las haria parecer deliberadas y mas dificiles de reemplazar.

function evento(parcial: Partial<MatchEvent> & Pick<MatchEvent, "type">): MatchEvent {
  return {
    id: `evento-${Math.random()}`,
    matchId: "partido-1",
    minute: 10,
    teamId: "club-1",
    playerId: "jugador-1",
    ...parcial,
  } as MatchEvent;
}

function partido(eventos: MatchEvent[]): Match {
  return { id: "partido-1", events: eventos } as Match;
}

function jugador(parcial: Partial<Player> = {}): Player {
  return {
    id: "jugador-1",
    name: "Jugador Uno",
    clubId: "club-1",
    position: "forward",
    photoUrl: "",
    ...parcial,
  } as Player;
}

describe("calculatePlayerStats", () => {
  it("cuenta los goles de jugada y de penal, no los errados", () => {
    const stats = calculatePlayerStats(
      [
        partido([
          evento({ type: "goal" }),
          evento({ type: "penalty_goal" }),
          evento({ type: "penalty_missed" }),
        ]),
      ],
      [jugador()],
    );
    assert.equal(stats[0].goals, 2);
  });

  it("no atribuye el gol en contra al goleador", () => {
    const stats = calculatePlayerStats([partido([evento({ type: "own_goal" })])], [jugador()]);
    assert.equal(stats[0].goals, 0);
  });

  it("cuenta la asistencia por el jugador relacionado", () => {
    const stats = calculatePlayerStats(
      [partido([evento({ type: "goal", playerId: "jugador-2", relatedPlayerId: "jugador-1" })])],
      [jugador()],
    );
    assert.equal(stats[0].assists, 1);
    assert.equal(stats[0].goals, 0);
  });

  it("separa amarillas de rojas", () => {
    const stats = calculatePlayerStats(
      [partido([evento({ type: "yellow_card" }), evento({ type: "yellow_card" }), evento({ type: "red_card" })])],
      [jugador()],
    );
    assert.equal(stats[0].yellowCards, 2);
    assert.equal(stats[0].redCards, 1);
  });

  it("no mezcla los eventos de un jugador con los de otro", () => {
    const stats = calculatePlayerStats(
      [partido([evento({ type: "goal", playerId: "jugador-1" }), evento({ type: "goal", playerId: "jugador-2" })])],
      [jugador({ id: "jugador-1" }), jugador({ id: "jugador-2", name: "Jugador Dos" })],
    );
    assert.equal(stats[0].goals, 1);
    assert.equal(stats[1].goals, 1);
  });

  it("suma los eventos de todos los partidos", () => {
    const stats = calculatePlayerStats(
      [partido([evento({ type: "goal" })]), partido([evento({ type: "goal" })])],
      [jugador()],
    );
    assert.equal(stats[0].goals, 2);
  });

  it("devuelve ceros cuando no hay eventos", () => {
    const stats = calculatePlayerStats([partido([])], [jugador()]);
    assert.equal(stats[0].goals, 0);
    assert.equal(stats[0].assists, 0);
    assert.equal(stats[0].yellowCards, 0);
    assert.equal(stats[0].redCards, 0);
  });

  it("conserva la identidad del jugador", () => {
    const stats = calculatePlayerStats([partido([])], [jugador({ name: "Roque Santa Cruz" })]);
    assert.equal(stats[0].playerId, "jugador-1");
    assert.equal(stats[0].playerName, "Roque Santa Cruz");
    assert.equal(stats[0].clubId, "club-1");
  });
});

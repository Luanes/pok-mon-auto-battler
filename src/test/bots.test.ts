import { describe, expect, it } from "vitest";
import { botUnits } from "@/game/bots";
import { cost, makePool, starCopies } from "@/game/rules";
import { newGame, reducer, type GameState } from "@/game/state";

function accounted(state: GameState) {
  let total = Object.values(state.pool).reduce((sum, n) => sum + n, 0);
  for (const id of state.shop) if (id != null) total++;
  for (const unit of [...state.board, ...state.bench.filter((unit) => unit != null)])
    total += starCopies(unit.star);
  for (const bot of state.bots) for (const unit of botUnits(bot)) total += starCopies(unit.star);
  return total;
}

const POOL_TOTAL = Object.values(makePool()).reduce((sum, n) => sum + n, 0);

function play(seed: number, rounds: number) {
  let state = newGame(seed);
  for (let round = 0; round < rounds; round++) {
    state = reducer(state, { type: "FIGHT" });
    state = reducer(state, { type: "COMBAT_DONE" });
  }
  return state;
}

describe("rival tamers", () => {
  it("share the pool and the same gold and xp costs", () => {
    for (const seed of [1, 7, 42]) {
      const start = newGame(seed);
      expect(accounted(start)).toBe(POOL_TOTAL);
      expect(start.bots.every((bot) => bot.level === 1 && bot.gold >= 0 && bot.gold <= 5)).toBe(
        true,
      );
      expect(
        start.bots.every((bot) => bot.board.length >= 1 && bot.board.length <= bot.level),
      ).toBe(true);
      const later = play(seed, 16);
      expect(accounted(later)).toBe(POOL_TOTAL);
      expect(Object.values(later.pool).every((n) => n >= 0)).toBe(true);
      const advanced = later.bots
        .flatMap(botUnits)
        .filter((unit) => cost(unit.defId) >= 4 && unit.star === 3);
      expect(advanced).toEqual([]);
      expect(Math.max(...later.bots.map((bot) => bot.level))).toBeLessThanOrEqual(7);
    }
  });

  it("is still on a normal level when the player can first reach level 5 or 6", () => {
    const mid = play(3, 11);
    expect(mid.round).toBe(12);
    expect(Math.max(...mid.bots.map((bot) => bot.level))).toBeLessThanOrEqual(6);
    const threes = mid.bots.flatMap(botUnits).filter((unit) => unit.star === 3);
    expect(threes.filter((unit) => cost(unit.defId) >= 3)).toEqual([]);
  });
});

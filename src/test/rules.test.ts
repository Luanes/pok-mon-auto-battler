import { describe, expect, it } from "vitest";
import { addXp, interest, streakBonus, roundIncome, sellValue, activeTiers, makePool, rollShop } from "@/game/rules";
import { simulate } from "@/game/combat";
import { makeRng } from "@/game/rng";
import { mergeUnits, newGame, reducer } from "@/game/state";

describe("economy", () => {
  it("interest is 1 per 10 gold, capped at 5", () => {
    expect(interest(9)).toBe(0);
    expect(interest(27)).toBe(2);
    expect(interest(80)).toBe(5);
  });
  it("income = 5 base + interest + streak", () => {
    expect(roundIncome(30, 0)).toBe(8);
    expect(roundIncome(50, -5)).toBe(12);
  });
  it("streaks pay +1 at 3, +2 at 5, +3 at 7 (wins or losses)", () => {
    expect(streakBonus(2)).toBe(0);
    expect(streakBonus(3)).toBe(1);
    expect(streakBonus(-4)).toBe(1);
    expect(streakBonus(5)).toBe(2);
    expect(streakBonus(-7)).toBe(3);
    expect(streakBonus(10)).toBe(3);
  });
  it("sell values", () => {
    expect(sellValue(3, 1)).toBe(3);
    expect(sellValue(1, 2)).toBe(2);
  });
  it("levels up with xp", () => {
    expect(addXp(3, 4, 4)).toEqual({ level: 4, xp: 2 });
  });
});

describe("merging", () => {
  it("3 copies make a 2-star", () => {
    const s = newGame(42);
    const bench = s.bench.map((_, i) => (i < 3 ? { uid: `u${i}`, defId: 4, star: 1 as const } : null));
    const merged = mergeUnits({ ...s, bench });
    const units = merged.bench.filter(Boolean);
    expect(units).toHaveLength(1);
    expect(units[0]!.star).toBe(2);
  });
});

describe("synergies", () => {
  it("2 distinct roar units activate roar tier 1, duplicates don't count", () => {
    expect(activeTiers([5, 7]).roar).toBe(0);
    expect(activeTiers([7, 7]).roar).toBe(-1);
  });
});

describe("determinism", () => {
  it("same seed gives same shop and same fight", () => {
    expect(rollShop(5, makePool(), makeRng(7))).toEqual(rollShop(5, makePool(), makeRng(7)));
    const a = [{ uid: "a", defId: 6, star: 2 as const, row: 0, col: 3 }];
    const b = [{ uid: "b", defId: 4, star: 1 as const, row: 0, col: 3 }];
    const r1 = simulate(a, b, 99);
    expect(r1.winner).toBe(0);
    expect(simulate(a, b, 99).frames.length).toBe(r1.frames.length);
  });
  it("can't place more units than level", () => {
    let s = newGame(1);
    s = { ...s, level: 3, bench: s.bench.map((_, i) => (i < 4 ? { uid: `x${i}`, defId: [4, 7, 1, 25][i], star: 1 as const } : null)) };
    for (let i = 0; i < 4; i++) s = reducer(s, { type: "MOVE", from: { zone: "bench", i }, to: { zone: "board", row: 0, col: i } });
    expect(s.board).toHaveLength(3);
  });
});

import { SHOP_ODDS as _ODDS, POOL_SIZE as _POOL, MAX_LEVEL as _MAX } from "@/game/rules";
describe("shop & pool rules", () => {
  it("pool copies per cost", () => expect(_POOL).toEqual({ 1: 30, 2: 25, 3: 18, 4: 10, 5: 9 }));
  it("level 9 odds and max level", () => { expect(_ODDS[9]).toEqual([10, 17, 25, 33, 15]); expect(_MAX).toBe(9); });
  it("every level sums to 100", () => { for (let l = 1; l <= 9; l++) expect(_ODDS[l].reduce((a, b) => a + b, 0)).toBe(100); });
});

describe("field synergies", () => {
  it("Nightmare needs 3 distinct Digimon", () => {
    expect(activeTiers([28, 29]).nightmare).toBe(-1);
    expect(activeTiers([28, 29, 39]).nightmare).toBe(0);
  });
  it("other fields reach tier 3 at 6", () => {
    expect(activeTiers([7, 11, 1, 5, 8, 34]).roar).toBe(2);
  });
});

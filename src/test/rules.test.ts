import { describe, expect, it } from "vitest";
import { addXp, interest, roundIncome, sellValue, activeTiers, makePool, rollShop } from "@/game/rules";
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
    expect(roundIncome(50, -5)).toBe(13);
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
  it("2 distinct fire units activate fire tier 1, duplicates don't count", () => {
    expect(activeTiers([4, 77]).fire).toBe(0);
    expect(activeTiers([4, 4]).fire).toBe(-1);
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
    s = { ...s, bench: s.bench.map((_, i) => (i < 4 ? { uid: `x${i}`, defId: [4, 7, 1, 25][i], star: 1 as const } : null)) };
    for (let i = 0; i < 4; i++) s = reducer(s, { type: "MOVE", from: { zone: "bench", i }, to: { zone: "board", row: 0, col: i } });
    expect(s.board).toHaveLength(3);
  });
});

import { describe, expect, it } from "vitest";
import { initialState, reducer } from "@/game/state";
import { addXp, XP_PER_ROUND } from "@/game/rules";

describe("game start", () => {
  it("starts at level 1 with 5 gold", () => {
    const s = reducer(initialState(), { type: "NEW_GAME", seed: 1 });
    expect(s.level).toBe(1);
    expect(s.gold).toBe(5);
  });
  it("round XP reaches level 2 after one round and level 3 after two", () => {
    const r1 = addXp(1, 0, XP_PER_ROUND);
    expect(r1.level).toBe(2);
    expect(addXp(r1.level, r1.xp, XP_PER_ROUND).level).toBe(3);
  });
});

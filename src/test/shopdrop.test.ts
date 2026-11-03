import { describe, it, expect } from "vitest";
import { newGame, reducer, type GameState } from "@/game/state";

function setup(level: number): GameState {
  const s = newGame(7);
  return { ...s, level, gold: 50, board: [], bench: s.bench.map(() => null), shop: [10, 11, 12, 13, 14] };
}

describe("drag from shop", () => {
  it("buys straight onto an empty board tile when there is room", () => {
    const next = reducer(setup(2), { type: "BUY", index: 0, to: { zone: "board", row: 1, col: 2 } });
    expect(next.board).toHaveLength(1);
    expect(next.board[0]).toMatchObject({ defId: 10, row: 1, col: 2 });
    expect(next.bench.every((b) => b === null)).toBe(true);
  });
  it("falls back to the bench when the board is full", () => {
    const s = { ...setup(1), board: [{ uid: "x", defId: 1, star: 1 as const, row: 0, col: 0 }] };
    const next = reducer(s, { type: "BUY", index: 0, to: { zone: "board", row: 1, col: 2 } });
    expect(next.board).toHaveLength(1);
    expect(next.bench.filter(Boolean)).toHaveLength(1);
  });
  it("buys into the chosen bench slot", () => {
    const next = reducer(setup(1), { type: "BUY", index: 0, to: { zone: "bench", i: 4 } });
    expect(next.bench[4]?.defId).toBe(10);
  });
});

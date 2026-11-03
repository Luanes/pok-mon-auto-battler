import { describe, expect, it } from "vitest";
import { newGame, reducer, type GameState, type Loc } from "@/game/state";

function setup(): GameState {
  const state = newGame(42);
  return {
    ...state, level: 2,
    board: [
      { uid: "a", defId: 1, star: 1, row: 0, col: 0 },
      { uid: "b", defId: 2, star: 2, row: 0, col: 1 },
    ],
    bench: state.bench.map((_, i) => i < 2 ? { uid: `bench${i}`, defId: i + 3, star: 1 } : null),
  };
}

const board0: Loc = { zone: "board", row: 0, col: 0 };
const board1: Loc = { zone: "board", row: 0, col: 1 };
const bench0: Loc = { zone: "bench", i: 0 };

describe("occupied slot swaps", () => {
  it("swaps two board Digimon without changing team size", () => {
    const next = reducer(setup(), { type: "MOVE", from: board0, to: board1 });
    expect(next.board).toHaveLength(2);
    expect(next.board.find(u => u.col === 0)).toEqual({ uid: "b", defId: 2, star: 2, row: 0, col: 0 });
    expect(next.board.find(u => u.col === 1)).toEqual({ uid: "a", defId: 1, star: 1, row: 0, col: 1 });
  });
  it.each([[bench0, board0], [board0, bench0]])("swaps inventory and occupied board in either direction at team capacity", (from, to) => {
    const next = reducer(setup(), { type: "MOVE", from, to });
    expect(next.board).toHaveLength(2);
    expect(next.board.find(u => u.col === 0)).toEqual({ uid: "bench0", defId: 3, star: 1, row: 0, col: 0 });
    expect(next.bench[0]).toEqual({ uid: "a", defId: 1, star: 1 });
  });
  it("swaps two occupied inventory slots", () => {
    const next = reducer(setup(), { type: "MOVE", from: bench0, to: { zone: "bench", i: 1 } });
    expect(next.bench[0]?.uid).toBe("bench1");
    expect(next.bench[1]?.uid).toBe("bench0");
  });
  it("still rejects an extra inventory unit on an empty tile at team capacity", () => {
    const next = reducer(setup(), { type: "MOVE", from: bench0, to: { zone: "board", row: 1, col: 0 } });
    expect(next.board.map(u => u.uid)).toEqual(["a", "b"]);
    expect(next.bench[0]?.uid).toBe("bench0");
  });
});
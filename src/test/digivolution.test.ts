import { describe, expect, it } from "vitest";
import { mergeUnits, newGame, reducer } from "@/game/state";

describe("digivolution events", () => {
  it("queues the first evolution when purchasing the third Koromon", () => {
    const state = newGame(42);
    const next = reducer({
      ...state, shop: [1, null, null, null, null],
      bench: state.bench.map((_, i) => i < 2 ? { uid: `u${i}`, defId: 1, star: 1 as const } : null),
    }, { type: "BUY", index: 0 });
    expect(next.bench.filter(Boolean)).toEqual([{ uid: "u0", defId: 1, star: 2 }]);
    expect(next.digivolutions).toEqual([{ id: "u0-2", defId: 1, fromStar: 1, toStar: 2 }]);
  });

  it("preserves both stages of a chained digivolution and acknowledges them in order", () => {
    const state = newGame(42);
    const next = mergeUnits({
      ...state,
      bench: state.bench.map((_, i) => i < 9 ? { uid: `u${i}`, defId: 1, star: 1 as const } : null),
    });
    expect(next.bench.filter(Boolean)).toEqual([{ uid: "u0", defId: 1, star: 3 }]);
    expect(next.digivolutions.map(({ fromStar, toStar }) => [fromStar, toStar])).toEqual([[1, 2], [1, 2], [1, 2], [2, 3]]);
    expect(reducer(next, { type: "DIGIVOLUTION_DONE", id: "u0-3" })).toBe(next);
    let dismissed = next;
    for (const event of next.digivolutions) dismissed = reducer(dismissed, { type: "DIGIVOLUTION_DONE", id: event.id });
    expect(dismissed.digivolutions).toEqual([]);
    expect(dismissed.bench).toEqual(next.bench);
  });

  it("keeps a board unit in place and queues its second evolution", () => {
    const state = newGame(42);
    const next = mergeUnits({
      ...state,
      board: [{ uid: "board", defId: 1, star: 2, row: 1, col: 2 }],
      bench: state.bench.map((_, i) => i < 2 ? { uid: `u${i}`, defId: 1, star: 2 as const } : null),
    });
    expect(next.board).toEqual([{ uid: "board", defId: 1, star: 3, row: 1, col: 2 }]);
    expect(next.digivolutions).toEqual([{ id: "board-3", defId: 1, fromStar: 2, toStar: 3 }]);
    expect(reducer(next, { type: "NEW_GAME", seed: 42 }).digivolutions).toEqual([]);
  });
});
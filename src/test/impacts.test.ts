import { describe, expect, it } from "vitest";
import { heldDamage, impactKey, simulate, type CombatResult } from "../game/combat";

const placed = (uid: string, defId: number, row: number, col: number) => ({
  uid,
  defId,
  star: 1 as const,
  row,
  col,
});

describe("damage shown when the strike arrives", () => {
  it("keeps a hit on the bar until that impact is marked landed", () => {
    const fight = simulate(
      [placed("home", 1, 0, 3)],
      [placed("away", 2, 0, 3)],
      7,
    );
    let found: { frame: number; eventIndex: number; hitIndex: number; uid: string; hp: number } | null =
      null;
    fight.events.forEach((events, frame) => {
      if (found) return;
      events.forEach((ev, eventIndex) => {
        ev.impacts?.forEach((hit, hitIndex) => {
          if (!found && hit.hp > 0) found = { frame, eventIndex, hitIndex, uid: hit.uid, hp: hit.hp };
        });
      });
    });
    expect(found).not.toBeNull();
    const hit = found!;
    const key = impactKey(hit.frame, hit.eventIndex, hit.hitIndex);
    const before = heldDamage(fight, hit.frame, new Set());
    expect(before.get(hit.uid)?.hp).toBeGreaterThanOrEqual(hit.hp);
    const after = heldDamage(fight, hit.frame, new Set([key]));
    expect((before.get(hit.uid)?.hp ?? 0) - (after.get(hit.uid)?.hp ?? 0)).toBe(hit.hp);

    const frame = fight.frames[hit.frame].find((unit) => unit.uid === hit.uid)!;
    const shown = Math.min(frame.maxHp, frame.hp + (before.get(hit.uid)?.hp ?? 0));
    expect(shown).toBeGreaterThan(frame.hp);
    expect(shown).toBeLessThanOrEqual(frame.maxHp);
  });

  it("adds every pending hit back onto the recorded health", () => {
    const fight: CombatResult = {
      units: [],
      winner: null,
      survivors: [],
      frames: [
        [{ uid: "a", row: 0, col: 0, hp: 40, maxHp: 100, mana: 0, maxMana: 50, shield: 5, alive: true }],
        [{ uid: "a", row: 0, col: 0, hp: 10, maxHp: 100, mana: 0, maxMana: 50, shield: 0, alive: true }],
      ],
      events: [
        [],
        [
          {
            kind: "attack",
            from: "b",
            to: "a",
            ability: "strike",
            impacts: [{ uid: "a", hp: 30, shield: 5 }],
          },
        ],
      ],
    };
    const pending = heldDamage(fight, 1, new Set());
    expect(fight.frames[1][0].hp + (pending.get("a")?.hp ?? 0)).toBe(40);
    expect(fight.frames[1][0].shield + (pending.get("a")?.shield ?? 0)).toBe(5);
    expect(heldDamage(fight, 1, new Set([impactKey(1, 0, 0)])).has("a")).toBe(false);
  });
});

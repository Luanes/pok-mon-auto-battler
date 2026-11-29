import { describe, it, expect } from "vitest";
import { pullHex, skillTargets } from "../game/skills";
import { moveOf } from "../game/moves";
import { ROSTER } from "../game/data";
import { simulate } from "../game/combat";
const unit = (uid: string, row: number, col: number, hp = 100) => ({
  uid,
  row,
  col,
  hp,
  maxHp: 100,
});
describe("signature skill rules", () => {
  it("a slam includes enemies next to the target and leaves distant ones out", () => {
    const caster = unit("caster", 4, 3),
      target = unit("target", 2, 3),
      near = unit("near", 2, 4),
      far = unit("far", 0, 0);
    expect(
      skillTargets(moveOf(27, 2), caster, target, [target, near, far], [caster]).map((u) => u.uid),
    ).toEqual(["target", "near"]);
  });
  it("a piercing line hits aligned enemies and excludes off-axis ones", () => {
    const caster = unit("caster", 4, 3),
      target = unit("target", 2, 3),
      behind = unit("behind", 0, 3),
      off = unit("off", 2, 5);
    expect(
      skillTargets(moveOf(58), caster, target, [target, behind, off], [caster]).map((u) => u.uid),
    ).toEqual(["target", "behind"]);
  });
  it("a narrow cone hits the line in front and misses a wide angle and anyone behind the caster", () => {
    const caster = unit("caster", 4, 3),
      target = unit("target", 2, 3),
      ahead = unit("ahead", 0, 3),
      side = unit("side", 2, 6),
      back = unit("back", 6, 3);
    expect(
      skillTargets(moveOf(7, 2), caster, target, [target, ahead, side, back], [caster]).map(
        (u) => u.uid,
      ),
    ).toEqual(["target", "ahead"]);
  });
  it("a chain visits the nearest remaining enemies in order", () => {
    const caster = unit("caster", 4, 3),
      target = unit("target", 2, 3),
      near = unit("near", 2, 4),
      far = unit("far", 0, 0);
    expect(
      skillTargets(moveOf(13, 1), caster, target, [target, near, far], [caster]).map((u) => u.uid),
    ).toEqual(["target", "near"]);
    expect(
      skillTargets(moveOf(13, 2), caster, target, [target, near, far], [caster]).map((u) => u.uid),
    ).toEqual(["target", "near", "far"]);
  });
  it("an aura heals and shields the caster only", () => {
    const caster = unit("caster", 4, 3),
      a = unit("a", 3, 3, 20),
      b = unit("b", 3, 4, 60);
    const move = moveOf(51, 2);
    expect(move.pattern).toBe("aura");
    expect(skillTargets(move, caster, a, [], [caster, b, a]).map((u) => u.uid)).toEqual(["caster"]);
  });
  it("every roster form has a lab spell and each family keeps one delivery", () => {
    const patterns = new Set<string>();
    for (const def of ROSTER) {
      const forms = [1, 2, 3].map((star) => moveOf(def.id, star));
      for (const move of forms) {
        expect(move.name).not.toBe("Digi Strike");
        patterns.add(move.pattern);
      }
      expect(new Set(forms.map((move) => move.pattern)).size).toBe(1);
      if (forms[2].radius > 0) expect(forms[2].radius).toBeGreaterThan(forms[0].radius);
      else expect(forms[0].radius).toBe(0);
      if (forms[2].targets > 1) expect(forms[2].targets).toBeGreaterThan(forms[0].targets);
      else expect(forms[2].targets).toBe(forms[0].targets);
      if (forms[2].spread > 0) expect(forms[2].spread).toBeGreaterThan(forms[0].spread);
      else expect(forms[0].spread).toBe(0);
      if (forms[2].lane > 0) expect(forms[2].lane).toBeGreaterThan(forms[0].lane);
      else expect(forms[0].lane).toBe(0);
      expect(forms[2].visual.size).toBeGreaterThan(forms[0].visual.size);
      expect(forms[2].visual.power).toBeGreaterThan(forms[0].visual.power);
    }
    expect(patterns.size).toBe(17);
  });
  it("evolution keeps the family's skill, with its own name and a larger cast", () => {
    expect(moveOf(1, 1).name).toBe("Bubble Blow");
    expect(moveOf(1, 2).name).toBe("Pepper Breath");
    expect(moveOf(1, 3).name).toBe("Nova Blast");
    expect(moveOf(1, 1).pattern).toBe("projectile");
    expect(moveOf(1, 3).pattern).toBe("projectile");
    expect(moveOf(1, 3).visual.size).toBeGreaterThan(moveOf(1, 2).visual.size);
    expect(moveOf(7, 1).name).toBe("Little Blaze");
    expect(moveOf(7, 1).pattern).toBe("cone");
    expect(moveOf(7, 1).visual.power).toBeLessThan(0.4);
    expect(moveOf(7, 2).visual.power).toBeGreaterThan(0.6);
    expect(moveOf(7, 3).visual.power).toBeGreaterThan(1);
    expect(moveOf(7, 1).spread).toBeLessThan(moveOf(7, 3).spread);
    expect(moveOf(57, 1).pattern).toBe("beam");
    expect(moveOf(57, 3).pattern).toBe("beam");
    expect(moveOf(57, 1).name).not.toBe(moveOf(57, 3).name);
    expect(moveOf(9, 1).multiplier).toBeGreaterThan(moveOf(1, 1).multiplier);
    expect(moveOf(1, 1).multiplier).toBeGreaterThan(moveOf(27, 1).multiplier);
    expect(moveOf(1, 1).multiplier).toBeGreaterThan(moveOf(3, 1).multiplier);
    expect(moveOf(27, 1).splash).toBeLessThan(1);
    expect(moveOf(3, 1).splash).toBe(1);
  });
  it("reach grows from a small cast to a huge one", () => {
    expect(moveOf(27, 1).radius).toBe(1);
    expect(moveOf(27, 2).radius).toBe(2);
    expect(moveOf(27, 3).radius).toBe(3);
    expect([1, 2, 3].map((star) => moveOf(3, star).targets)).toEqual([2, 3, 5]);
    expect([1, 2, 3].map((star) => moveOf(13, star).targets)).toEqual([2, 3, 5]);
    expect([1, 2, 3].map((star) => moveOf(59, star).targets)).toEqual([3, 5, 7]);
    expect(moveOf(58, 1).lane).toBeGreaterThan(moveOf(6, 1).lane);
    expect(moveOf(58, 3).lane).toBeGreaterThan(moveOf(58, 1).lane);
  });
  it("replays the entire varied fight identically from a shared seed", () => {
    const home = [
      { uid: "a", defId: 19, star: 3 as const, row: 0, col: 3 },
      { uid: "b", defId: 62, star: 2 as const, row: 1, col: 3 },
    ];
    const away = [
      { uid: "c", defId: 57, star: 2 as const, row: 0, col: 3 },
      { uid: "d", defId: 20, star: 3 as const, row: 1, col: 3 },
    ];
    const fight = simulate(home, away, 42);
    expect(simulate(home, away, 42)).toEqual(fight);
    expect(fight.events.flat().some((e) => e.kind === "cast" && e.targets?.length)).toBe(true);
  });
  it("poison remains active after the cast and deals ongoing damage", () => {
    const fight = simulate(
      [{ uid: "a", defId: 9, star: 1, row: 0, col: 3 }],
      [{ uid: "b", defId: 1, star: 1, row: 0, col: 3 }],
      42,
    );
    const cast = fight.events.findIndex((events) =>
      events.some((e) => e.from === "a" && e.kind === "cast"),
    );
    expect(cast).toBeGreaterThan(0);
    const before = fight.frames[cast].find((u) => u.uid === "b");
    const after = fight.frames[cast + 1].find((u) => u.uid === "b");
    expect(after?.poisoned).toBe(true);
    expect(after?.hp).toBeLessThan(before?.hp ?? 0);
  });
  it("a rift's pull grows with the star and steps enemies into an open hex", () => {
    const caster = unit("caster", 4, 3),
      target = unit("target", 2, 3),
      near = unit("near", 2, 4),
      mid = unit("mid", 2, 5),
      far = unit("far", 0, 0);
    expect(
      skillTargets(moveOf(28, 1), caster, target, [target, near, mid, far], [caster]).map(
        (u) => u.uid,
      ),
    ).toEqual(["target", "near"]);
    expect(
      skillTargets(moveOf(28, 2), caster, target, [target, near, mid, far], [caster]).map(
        (u) => u.uid,
      ),
    ).toEqual(["target", "near", "mid"]);
    const dest = unit("dest", 2, 3),
      pulled = unit("pulled", 2, 5);
    expect(pullHex(pulled, dest, 8, 7, () => false)).toEqual({ row: 2, col: 4 });
    expect(pullHex(pulled, dest, 8, 7, (row, col) => row === 2 && col === 4)).not.toEqual({
      row: 2,
      col: 4,
    });
  });
});

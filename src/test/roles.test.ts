import { describe, expect, it } from "vitest";
import { baseStats, ROSTER, type PokeType } from "@/game/data";
import { lineRole, type CombatRole } from "@/game/roles";

const FIELDS: PokeType[] = ["roar", "deep", "jungle", "wind", "nightmare", "metal", "virus", "nature"];
const CASTERS: CombatRole[] = ["caster", "channeler", "support"];

describe("line combat profiles", () => {
  it("gives every field a front-liner, a shooter, and a spellcaster", () => {
    for (const field of FIELDS) {
      const lines = ROSTER.filter((def) => def.types.includes(field));
      const stats = lines.map((def) => baseStats(def, 1));
      const roles = lines.map((def) => lineRole(def.id).role);
      expect(stats.some((s) => s.range === 1), field).toBe(true);
      expect(stats.some((s) => s.range >= 3), field).toBe(true);
      expect(roles.some((role) => CASTERS.includes(role)), field).toBe(true);
    }
  });

  it("does not make a whole field share one range", () => {
    for (const field of FIELDS) {
      const ranges = new Set(
        ROSTER.filter((def) => def.types.includes(field)).map((def) => baseStats(def, 1).range),
      );
      expect(ranges.size, field).toBeGreaterThan(1);
    }
  });

  it("staggers mana and attack speed instead of one shared rhythm", () => {
    const mana = new Set(ROSTER.map((def) => baseStats(def, 1).maxMana));
    const speed = new Set(ROSTER.map((def) => baseStats(def, 1).as));
    expect(mana.size).toBeGreaterThan(8);
    expect(speed.size).toBeGreaterThan(8);
    const soonest = Math.min(...ROSTER.map((def) => timeToCast(def.id)));
    const latest = Math.max(...ROSTER.map((def) => timeToCast(def.id)));
    expect(latest).toBeGreaterThan(soonest * 2);
  });

  it("keeps a line's rhythm as it evolves and raises its damage", () => {
    for (const def of ROSTER) {
      const baby = baseStats(def, 1);
      const mega = baseStats(def, 3);
      expect(mega.range).toBe(baby.range);
      expect(mega.maxMana).toBe(baby.maxMana);
      expect(mega.as).toBe(baby.as);
      expect(mega.atk).toBeGreaterThan(baby.atk);
      expect(mega.power).toBeGreaterThan(baby.power * 2);
    }
  });
});

function timeToCast(id: number) {
  const def = ROSTER.find((line) => line.id === id);
  if (!def) throw new Error(String(id));
  const stats = baseStats(def, 1);
  return stats.maxMana / (10 * stats.as);
}

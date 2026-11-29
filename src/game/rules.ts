import { DEF_BY_ID, ROSTER, type PokeType } from "./data";
import type { Rng } from "./rng";

export const BOARD_ROWS = 4; // per player
export const BOARD_COLS = 7;
export const BENCH_SIZE = 9;
export const SHOP_SIZE = 5;
export const REROLL_COST = 2;
export const XP_COST = 4;
export const XP_PER_BUY = 4;
export const XP_PER_ROUND = 2;
export const START_GOLD = 5;
export const START_LEVEL = 1;
export const START_HP = 100;
export const MAX_LEVEL = 9;
export const BASE_INCOME = 5;
export const MAX_INTEREST = 5;

/** XP needed to go from level n to n+1. */
export const XP_TO_NEXT: Record<number, number> = {
  1: 2, 2: 2, 3: 6, 4: 10, 5: 20, 6: 36, 7: 56, 8: 80,
};

/** Shop odds in % for cost 1..5 at each level. */
export const SHOP_ODDS: Record<number, number[]> = {
  1: [100, 0, 0, 0, 0],
  2: [100, 0, 0, 0, 0],
  3: [75, 25, 0, 0, 0],
  4: [55, 30, 15, 0, 0],
  5: [45, 33, 20, 2, 0],
  6: [30, 40, 25, 5, 0],
  7: [19, 30, 40, 10, 1],
  8: [15, 20, 32, 30, 3],
  9: [10, 17, 25, 33, 15],
};

/** Copies of each Digimon in the shared pool, by cost. */
export const POOL_SIZE: Record<number, number> = { 1: 30, 2: 25, 3: 18, 4: 10, 5: 9 };

export function interest(gold: number) {
  return Math.min(MAX_INTEREST, Math.floor(gold / 10));
}

export function streakBonus(streak: number) {
  const s = Math.abs(streak);
  if (s >= 7) return 3;
  if (s >= 5) return 2;
  if (s >= 3) return 1;
  return 0;
}

export function roundIncome(gold: number, streak: number) {
  return BASE_INCOME + interest(gold) + streakBonus(streak);
}

/** Copies a unit represents in the shared pool. A star is three of the star below. */
export function starCopies(star: number) {
  return star <= 1 ? 1 : star === 2 ? 3 : 9;
}

/** Gold returned when selling: 1-star = cost, higher stars = cost * copies - 1. */
export function sellValue(unitCost: number, star: number) {
  if (star === 1) return unitCost;
  return unitCost * starCopies(star) - 1;
}

export function addXp(level: number, xp: number, gain: number) {
  let l = level;
  let x = xp + gain;
  while (l < MAX_LEVEL && x >= XP_TO_NEXT[l]) {
    x -= XP_TO_NEXT[l];
    l++;
  }
  if (l >= MAX_LEVEL) x = 0;
  return { level: l, xp: x };
}

export function rollCost(level: number, rng: Rng): number {
  const odds = SHOP_ODDS[level];
  let r = rng.next() * 100;
  for (let i = 0; i < 5; i++) {
    r -= odds[i];
    if (r < 0) return i + 1;
  }
  return 1;
}

export type Pool = Record<number, number>;

export function makePool(): Pool {
  const p: Pool = {};
  for (const d of ROSTER) p[d.id] = POOL_SIZE[d.cost];
  return p;
}

/** Roll a shop of SHOP_SIZE pokémon ids, drawing from the pool. */
export function rollShop(level: number, pool: Pool, rng: Rng): (number | null)[] {
  const shop: (number | null)[] = [];
  for (let i = 0; i < SHOP_SIZE; i++) {
    let cost = rollCost(level, rng);
    let candidates: number[] = [];
    while (cost >= 1) {
      candidates = ROSTER.filter((d) => d.cost === cost && pool[d.id] > 0).map((d) => d.id);
      if (candidates.length) break;
      cost--;
    }
    if (!candidates.length) {
      shop.push(null);
      continue;
    }
    const id = candidates[rng.int(candidates.length)];
    pool[id]--;
    shop.push(id);
  }
  return shop;
}

// ---------- Synergies ----------
export interface SynergyTier {
  count: number;
  text: string;
}
/** Numeric bonus per active tier, used by combat. Index = tier. */
export const SYNERGY_VALUES: Record<PokeType, number[]> = {
  roar: [0.15, 0.35, 0.6], // + attack
  deep: [20, 40, 70], // starting energy
  jungle: [0.02, 0.04, 0.07], // regen % max HP / s
  wind: [0.15, 0.35, 0.6], // + attack speed
  nightmare: [0.25, 0.6, 1.1], // + move power
  metal: [20, 45, 80], // + defense
  virus: [0.2, 0.4, 0.7], // + max HP
  nature: [0.08, 0.18, 0.3], // all stats
};
const COUNTS: Record<PokeType, number[]> = {
  roar: [2, 4, 6], deep: [2, 4, 6], jungle: [2, 4, 6], wind: [2, 4, 6],
  nightmare: [3, 6, 9], metal: [2, 4, 6], virus: [2, 4, 6], nature: [2, 4, 6],
};
const pct = (v: number) => `${Math.round(v * 100)}%`;
const TEXT: Record<PokeType, (v: number) => string> = {
  roar: (v) => `Dragon's Roar Digimon gain +${pct(v)} attack`,
  deep: (v) => `Deep Savers start combat with +${v} energy`,
  jungle: (v) => `Jungle Troopers heal ${pct(v)} max HP per second`,
  wind: (v) => `Wind Guardians gain +${pct(v)} attack speed`,
  nightmare: (v) => `Nightmare Soldiers' special moves hit +${pct(v)} harder`,
  metal: (v) => `Metal Empire Digimon gain +${v} defense`,
  virus: (v) => `Virus Busters gain +${pct(v)} max HP`,
  nature: (v) => `Nature Spirits gain +${pct(v)} HP, attack and move power`,
};
export const SYNERGIES = Object.fromEntries(
  (Object.keys(COUNTS) as PokeType[]).map((t) => [
    t,
    COUNTS[t].map((count, i) => ({ count, text: TEXT[t](SYNERGY_VALUES[t][i]) })),
  ]),
) as Record<PokeType, SynergyTier[]>;

/** Count distinct Digimon per type (duplicates don't stack, like TFT). */
export function countTypes(ids: number[]): Record<PokeType, number> {
  const counts = {
    roar: 0, deep: 0, jungle: 0, wind: 0, nightmare: 0, metal: 0, virus: 0, nature: 0,
  } as Record<PokeType, number>;
  for (const id of new Set(ids)) {
    const def = DEF_BY_ID.get(id);
    if (!def) continue;
    for (const t of def.types) counts[t]++;
  }
  return counts;
}

/** Returns active tier index (0-based) per type, or -1. */
export function activeTiers(ids: number[]): Record<PokeType, number> {
  const counts = countTypes(ids);
  const out = {} as Record<PokeType, number>;
  for (const t of Object.keys(SYNERGIES) as PokeType[]) {
    let tier = -1;
    SYNERGIES[t].forEach((s, i) => {
      if (counts[t] >= s.count) tier = i;
    });
    out[t] = tier;
  }
  return out;
}

// ---------- Merging ----------
export interface UnitInst {
  uid: string;
  defId: number;
  star: 1 | 2 | 3;
}

export function cost(defId: number) {
  return DEF_BY_ID.get(defId)?.cost ?? 1;
}

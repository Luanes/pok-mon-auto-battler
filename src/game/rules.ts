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
export const START_GOLD = 10;
export const START_LEVEL = 3;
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
  7: [19, 30, 35, 15, 1],
  8: [18, 25, 32, 22, 3],
  9: [10, 20, 25, 35, 10],
};

/** Copies of each Pokémon in the shared pool, by cost. */
export const POOL_SIZE: Record<number, number> = { 1: 29, 2: 22, 3: 18, 4: 12, 5: 10 };

export function interest(gold: number) {
  return Math.min(MAX_INTEREST, Math.floor(gold / 10));
}

export function streakBonus(streak: number) {
  const s = Math.abs(streak);
  if (s >= 5) return 3;
  if (s >= 4) return 2;
  if (s >= 2) return 1;
  return 0;
}

export function roundIncome(gold: number, streak: number) {
  return BASE_INCOME + interest(gold) + streakBonus(streak);
}

/** Gold returned when selling: 1-star = cost, higher stars = cost * copies - 1. */
export function sellValue(cost: number, star: number) {
  if (star === 1) return cost;
  const copies = star === 2 ? 3 : 9;
  return cost * copies - 1;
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
export const SYNERGIES: Record<PokeType, SynergyTier[]> = {
  fire: [
    { count: 2, text: "+15% attack" },
    { count: 4, text: "+40% attack" },
  ],
  water: [
    { count: 2, text: "Start with +25 energy" },
    { count: 4, text: "Start with +50 energy" },
  ],
  grass: [
    { count: 2, text: "Heal 2% max HP per second" },
    { count: 4, text: "Heal 5% max HP per second" },
  ],
  electric: [
    { count: 2, text: "+20% attack speed" },
    { count: 4, text: "+50% attack speed" },
  ],
  psychic: [
    { count: 2, text: "+30% move power" },
    { count: 4, text: "+75% move power" },
  ],
  rock: [
    { count: 2, text: "+25 defense" },
    { count: 4, text: "+60 defense" },
  ],
  dragon: [
    { count: 2, text: "+25% max HP" },
    { count: 3, text: "+50% max HP" },
  ],
  normal: [
    { count: 2, text: "All stats +10%" },
    { count: 4, text: "All stats +22%" },
  ],
};

/** Count distinct Pokémon per type (duplicates don't stack, like TFT). */
export function countTypes(ids: number[]): Record<PokeType, number> {
  const counts = {
    fire: 0, water: 0, grass: 0, electric: 0, psychic: 0, rock: 0, dragon: 0, normal: 0,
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

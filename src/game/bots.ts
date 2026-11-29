import type { Placed } from "./combat";
import { baseStats, DEF_BY_ID } from "./data";
import type { Rng } from "./rng";
import {
  activeTiers,
  addXp,
  BENCH_SIZE,
  BOARD_COLS,
  BOARD_ROWS,
  cost,
  countTypes,
  MAX_LEVEL,
  REROLL_COST,
  rollShop,
  roundIncome,
  sellValue,
  START_GOLD,
  START_HP,
  START_LEVEL,
  starCopies,
  SYNERGIES,
  XP_COST,
  XP_PER_BUY,
  XP_PER_ROUND,
  XP_TO_NEXT,
  type Pool,
  type UnitInst,
} from "./rules";

export interface Bot {
  name: string;
  hp: number;
  /** How eagerly this tamer levels and rolls. Every purchase still costs gold and pool copies. */
  skill: number;
  gold: number;
  level: number;
  xp: number;
  streak: number;
  bench: (UnitInst | null)[];
  board: Placed[];
  nextUid: number;
}

function rosterCap(level: number) {
  return level + BENCH_SIZE;
}

export function makeBot(name: string, skill: number): Bot {
  return {
    name,
    hp: START_HP,
    skill,
    gold: START_GOLD,
    level: START_LEVEL,
    xp: 0,
    streak: 0,
    bench: Array(BENCH_SIZE).fill(null),
    board: [],
    nextUid: 1,
  };
}

export function botUnits(bot: Bot): UnitInst[] {
  return [...bot.bench.filter((u): u is UnitInst => u != null), ...bot.board];
}

/** Level a tamer can reach by paying for XP, not a free curve. Skill only shifts it by a round. */
export function desiredLevel(round: number, skill: number) {
  const shift = round >= 4 ? (skill >= 0.75 ? 1 : skill <= 0.4 ? -1 : 0) : 0;
  const r = Math.max(1, round + shift);
  if (r <= 1) return 1;
  if (r <= 2) return 2;
  if (r <= 4) return 3;
  if (r <= 7) return 4;
  if (r <= 11) return 5;
  if (r <= 16) return 6;
  if (r <= 22) return 7;
  if (r <= 28) return 8;
  return 9;
}

export function incomeAndXp(bot: Bot): Bot {
  const gained = addXp(bot.level, bot.xp, XP_PER_ROUND);
  return {
    ...bot,
    gold: bot.gold + roundIncome(bot.gold, bot.streak),
    level: gained.level,
    xp: gained.xp,
  };
}

export function releaseUnits(pool: Pool, bot: Bot): Pool {
  const next = { ...pool };
  for (const unit of botUnits(bot))
    next[unit.defId] = (next[unit.defId] ?? 0) + starCopies(unit.star);
  return next;
}

export function clearRoster(bot: Bot): Bot {
  return { ...bot, board: [], bench: Array(BENCH_SIZE).fill(null) };
}

/**
 * Spend gold on XP and the shared shop, then field the strongest units.
 * `pool` is mutated: bought copies stay out, unsold shop slots go back.
 */
export function shopBot(bot: Bot, pool: Pool, rng: Rng, round: number): Bot {
  let next = buyXp(bot, round);
  const owned = botUnits(next);
  const hungry = owned.some((unit) => unit.star < 3 && owned.filter((other) => other.defId === unit.defId && other.star === unit.star).length === 2);
  const maxRolls = Math.min(6, (next.gold >= 20 ? 4 : 1) + (hungry ? 2 : 0) + (next.skill > 0.8 ? 2 : next.skill > 0.55 ? 1 : 0));
  let shop = rollShop(next.level, pool, rng);
  for (let roll = 0; roll < maxRolls; roll++) {
    const before = next.gold;
    next = buyFromShop(next, shop, pool, round);
    returnUnsold(shop, pool);
    const spare = next.gold - interestFloor(next.gold);
    if (roll + 1 >= maxRolls || next.gold < REROLL_COST + 1) break;
    if (next.gold === before && spare < REROLL_COST) break;
    next = { ...next, gold: next.gold - REROLL_COST };
    shop = rollShop(next.level, pool, rng);
  }
  return pack(next, botUnits(next), pool);
}

function buyXp(bot: Bot, round: number): Bot {
  let next = bot;
  const target = desiredLevel(round, bot.skill);
  for (let guard = 0; next.level < target && next.level < MAX_LEVEL && guard < 30; guard++) {
    const oneAway = next.xp + XP_PER_BUY >= (XP_TO_NEXT[next.level] ?? Infinity);
    if (!canSpend(next.gold, XP_COST, round, oneAway)) break;
    const gained = addXp(next.level, next.xp, XP_PER_BUY);
    next = { ...next, gold: next.gold - XP_COST, level: gained.level, xp: gained.xp };
  }
  return next;
}

function buyFromShop(bot: Bot, shop: (number | null)[], pool: Pool, round: number): Bot {
  let next = bot;
  const skipped = new Set<number>();
  for (let guard = 0; guard < shop.length; guard++) {
    const units = botUnits(next);
    let best = -1;
    let bestValue = -Infinity;
    for (let i = 0; i < shop.length; i++) {
      const id = shop[i];
      if (id == null || skipped.has(i)) continue;
      const value = offerValue(units, id);
      if (value > bestValue) {
        bestValue = value;
        best = i;
      }
    }
    if (best < 0) break;
    const id = shop[best];
    if (id == null) break;
    const completing = copiesUntilMerge(units, id) === 1;
    const early = units.length < 3;
    const filling = units.length < next.level;
    const worth = completing || (early && bestValue >= 0) || bestValue >= (filling ? 18 : 32);
    if (!worth || !canSpend(next.gold, cost(id), round, completing)) {
      skipped.add(best);
      continue;
    }
    const price = cost(id);
    let roster = units;
    const cap = rosterCap(next.level);
    const spare = weakestUnpaired(roster.filter((unit) => unit.defId !== id));
    const replacing = spare != null && cost(id) > cost(spare.defId);
    if (roster.length >= cap && !completing) {
      const duplicate = holding(roster, id);
      if (!spare || (!duplicate && !replacing)) {
        skipped.add(best);
        continue;
      }
      pool[spare.defId] = (pool[spare.defId] ?? 0) + starCopies(spare.star);
      next = { ...next, gold: next.gold + sellValue(cost(spare.defId), spare.star) };
      roster = roster.filter((unit) => unit.uid !== spare.uid);
    }
    if (roster.length >= cap) {
      skipped.add(best);
      continue;
    }
    const uid = `${next.name}-${next.nextUid}`;
    roster = mergeList([...roster, { uid, defId: id, star: 1 }]);
    next = pack({ ...next, gold: next.gold - price, nextUid: next.nextUid + 1 }, roster, pool);
    shop[best] = null;
  }
  return next;
}

function offerValue(units: UnitInst[], id: number) {
  return pairValue(units, id) + traitValue(units, id) + roleValue(units, id) + cost(id);
}

function pairValue(units: UnitInst[], id: number) {
  const ones = units.filter((unit) => unit.defId === id && unit.star === 1).length;
  const twos = units.filter((unit) => unit.defId === id && unit.star === 2).length;
  if (twos >= 2) return 120;
  if (ones >= 2) return 90;
  if (ones === 1) return 36;
  if (twos === 1) return 24;
  return 0;
}

function traitValue(units: UnitInst[], id: number) {
  const def = DEF_BY_ID.get(id);
  if (!def) return 0;
  const ids = units.map((unit) => unit.defId);
  const before = countTypes(ids);
  const after = countTypes([...ids, id]);
  let score = 0;
  for (const field of def.types) {
    if (after[field] <= before[field]) continue;
    score += 14;
    const crossed = SYNERGIES[field].some((tier) => before[field] < tier.count && after[field] >= tier.count);
    if (crossed) score += 46;
    else if (before[field] > 0) score += 10;
  }
  return score;
}

function roleValue(units: UnitInst[], id: number) {
  const def = DEF_BY_ID.get(id);
  if (!def) return 0;
  const range = baseStats(def, 1).range;
  let fronts = 0;
  let backs = 0;
  for (const unit of units) {
    const known = DEF_BY_ID.get(unit.defId);
    if (!known) continue;
    const other = baseStats(known, unit.star).range;
    if (other <= 1) fronts += 1;
    else if (other >= 3) backs += 1;
  }
  if (fronts === 0 && range <= 1) return 28;
  if (backs === 0 && range >= 3) return 22;
  if (units.length >= 5 && fronts >= backs + 3 && range <= 1) return -12;
  return 0;
}

function canSpend(gold: number, price: number, round: number, urgent: boolean) {
  if (gold < price) return false;
  if (urgent || round <= 3) return true;
  return gold - price >= interestFloor(gold);
}

function interestFloor(gold: number) {
  return Math.min(50, Math.floor(gold / 10) * 10);
}

function holding(units: UnitInst[], defId: number) {
  return units.some((unit) => unit.defId === defId && unit.star < 3);
}

/** 1 when one more copy of this line completes a star-up. */
function copiesUntilMerge(units: UnitInst[], defId: number) {
  const counts = new Map<number, number>();
  for (const unit of units) {
    if (unit.defId !== defId || unit.star >= 3) continue;
    counts.set(unit.star, (counts.get(unit.star) ?? 0) + 1);
  }
  for (const count of counts.values()) if (count === 2) return 1;
  return 3;
}

function weakestUnpaired(units: UnitInst[]) {
  const counts = new Map<string, number>();
  for (const unit of units) {
    const key = `${unit.defId}-${unit.star}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return (
    units
      .filter((unit) => unit.star === 1 && (counts.get(`${unit.defId}-${unit.star}`) ?? 0) < 2)
      .sort((a, b) => cost(a.defId) - cost(b.defId) || a.star - b.star)[0] ?? null
  );
}

function mergeList(units: UnitInst[]) {
  let list = units;
  let changed = true;
  while (changed) {
    changed = false;
    const groups = new Map<string, number[]>();
    list.forEach((unit, index) => {
      if (unit.star >= 3) return;
      const key = `${unit.defId}-${unit.star}`;
      groups.set(key, [...(groups.get(key) ?? []), index]);
    });
    for (const indexes of groups.values()) {
      if (indexes.length < 3) continue;
      const keep = list[indexes[0]];
      const drop = new Set(indexes.slice(0, 3));
      list = list.filter((_, index) => !drop.has(index));
      list.push({ ...keep, star: (keep.star + 1) as 2 | 3 });
      changed = true;
      break;
    }
  }
  return list;
}

function pack(bot: Bot, units = botUnits(bot), pool?: Pool): Bot {
  const ranked = [...units].sort((a, b) => strength(b) - strength(a) || (a.uid < b.uid ? -1 : 1));
  const kept = ranked.slice(0, rosterCap(bot.level));
  let gold = bot.gold;
  for (const unit of ranked.slice(rosterCap(bot.level))) {
    if (pool) pool[unit.defId] = (pool[unit.defId] ?? 0) + starCopies(unit.star);
    gold += sellValue(cost(unit.defId), unit.star);
  }
  const starters = pickStarters(kept, bot.level);
  const fielded = new Set(starters.map((unit) => unit.uid));
  const bench: (UnitInst | null)[] = Array(BENCH_SIZE).fill(null);
  kept.filter((unit) => !fielded.has(unit.uid)).forEach((unit, index) => (bench[index] = unit));
  return { ...bot, gold, bench, board: place(starters) };
}

function pickStarters(units: UnitInst[], level: number) {
  const pool = [...units];
  const chosen: UnitInst[] = [];
  while (chosen.length < level && pool.length) {
    let best = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < pool.length; i++) {
      const candidate = pool[i];
      const ids = [...chosen.map((unit) => unit.defId), candidate.defId];
      const tierScore = Object.values(activeTiers(ids)).reduce((sum, tier) => sum + (tier + 1) * 36, 0);
      const score = tierScore + candidate.star * 48 + cost(candidate.defId) * 3 + roleValue(chosen, candidate.defId);
      if (score > bestScore || (score === bestScore && candidate.uid < pool[best].uid)) {
        bestScore = score;
        best = i;
      }
    }
    const pick = pool.splice(best, 1)[0];
    if (pick) chosen.push(pick);
  }
  return chosen;
}

function strength(unit: UnitInst) {
  return unit.star * 100 + cost(unit.defId);
}

function place(units: UnitInst[]): Placed[] {
  const rows: UnitInst[][] = [[], [], [], []];
  const ranked = [...units].sort((a, b) => strength(b) - strength(a) || (a.uid < b.uid ? -1 : 1));
  for (const unit of ranked) {
    const def = DEF_BY_ID.get(unit.defId);
    const range = def ? baseStats(def, unit.star).range : 1;
    const row = range >= 3 ? BOARD_ROWS - 1 : range === 2 ? 2 : 0;
    rows[row].push(unit);
  }
  for (let row = 0; row < rows.length; row++) {
    while (rows[row].length > BOARD_COLS) {
      const spill = row === 0 ? 1 : row - 1;
      const moved = rows[row].pop();
      if (moved) rows[spill].push(moved);
    }
  }
  const taken = new Set<string>();
  const placed: Placed[] = [];
  rows.forEach((group, row) => {
    const cols = spreadCols(group.length);
    group.forEach((unit, index) => {
      let col = cols[index] ?? 3;
      for (let guard = 0; taken.has(`${row},${col}`) && guard < BOARD_COLS; guard++) col = (col + 1) % BOARD_COLS;
      taken.add(`${row},${col}`);
      placed.push({ uid: unit.uid, defId: unit.defId, star: unit.star, row, col });
    });
  });
  return placed;
}

function spreadCols(count: number) {
  if (count <= 1) return [3];
  return Array.from({ length: count }, (_, index) => Math.round((index * (BOARD_COLS - 1)) / (count - 1)));
}

function returnUnsold(shop: (number | null)[], pool: Pool) {
  for (const id of shop) if (id != null) pool[id] = (pool[id] ?? 0) + 1;
}

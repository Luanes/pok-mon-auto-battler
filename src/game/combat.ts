import { DEF_BY_ID, baseStats, type Ability, type PokeType } from "./data";
import { activeTiers, BOARD_COLS, BOARD_ROWS } from "./rules";
import { makeRng } from "./rng";

export const GRID_ROWS = BOARD_ROWS * 2;
export const TICK = 0.1; // seconds
export const MAX_TICKS = 300;

/** A unit placed on one player's own 4x7 half. row 0 = front line. */
export interface Placed {
  uid: string;
  defId: number;
  star: 1 | 2 | 3;
  row: number;
  col: number;
}

export interface FrameUnit {
  uid: string;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  shield: number;
  alive: boolean;
}
export interface CombatEvent {
  kind: "attack" | "cast";
  from: string;
  to: string | null;
  ability: Ability;
}
export interface CombatResult {
  units: { uid: string; defId: number; star: number; side: 0 | 1 }[];
  frames: FrameUnit[][];
  events: CombatEvent[][];
  winner: 0 | 1 | null; // 0 = home (bottom), 1 = away (top), null = draw
  survivors: { uid: string; star: number }[];
}

interface Sim extends FrameUnit {
  side: 0 | 1;
  defId: number;
  star: number;
  atk: number;
  def: number;
  as: number;
  range: number;
  power: number;
  ability: Ability;
  cd: number;
  moveCd: number;
  regen: number;
}

function cube(row: number, col: number) {
  const x = col - (row - (row & 1)) / 2;
  return { x, z: row, y: -x - row };
}
export function hexDist(r1: number, c1: number, r2: number, c2: number) {
  const a = cube(r1, c1);
  const b = cube(r2, c2);
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.z - b.z));
}

/** Map a player's local half to the shared 8-row grid. Home sits at the bottom. */
export function toGrid(side: 0 | 1, row: number, col: number) {
  return side === 0
    ? { row: BOARD_ROWS + row, col }
    : { row: BOARD_ROWS - 1 - row, col: BOARD_COLS - 1 - col };
}

function buildSide(placed: Placed[], side: 0 | 1): Sim[] {
  const tiers = activeTiers(placed.map((p) => p.defId));
  const t = (k: PokeType) => tiers[k];
  return placed.map((p) => {
    const def = DEF_BY_ID.get(p.defId)!;
    const s = baseStats(def, p.star);
    const has = (k: PokeType) => def.types.includes(k) && t(k) >= 0;
    let { maxHp, atk, as, power } = s;
    let defense = s.def;
    let mana = 0;
    let regen = 0;
    if (has("fire")) atk *= t("fire") === 1 ? 1.4 : 1.15;
    if (has("water")) mana += t("water") === 1 ? 50 : 25;
    if (has("grass")) regen = maxHp * (t("grass") === 1 ? 0.05 : 0.02);
    if (has("electric")) as *= t("electric") === 1 ? 1.5 : 1.2;
    if (has("psychic")) power *= t("psychic") === 1 ? 1.75 : 1.3;
    if (has("rock")) defense += t("rock") === 1 ? 60 : 25;
    if (has("dragon")) maxHp *= t("dragon") === 1 ? 1.5 : 1.25;
    if (has("normal")) {
      const m = t("normal") === 1 ? 1.22 : 1.1;
      maxHp *= m;
      atk *= m;
      power *= m;
    }
    const g = toGrid(side, p.row, p.col);
    return {
      uid: p.uid,
      side,
      defId: p.defId,
      star: p.star,
      row: g.row,
      col: g.col,
      hp: Math.round(maxHp),
      maxHp: Math.round(maxHp),
      mana: Math.min(mana, s.maxMana - 1),
      maxMana: s.maxMana,
      shield: 0,
      alive: true,
      atk,
      def: defense,
      as,
      range: s.range,
      power,
      ability: s.ability,
      cd: 0.3,
      moveCd: 0,
      regen,
    };
  });
}

/** Fully deterministic fight between two boards. */
export function simulate(home: Placed[], away: Placed[], seed: number): CombatResult {
  const rng = makeRng(seed);
  const units: Sim[] = [...buildSide(home, 0), ...buildSide(away, 1)].sort((a, b) =>
    a.uid < b.uid ? -1 : 1,
  );
  const frames: FrameUnit[][] = [];
  const events: CombatEvent[][] = [];
  const snap = () =>
    units.map((u) => ({
      uid: u.uid, row: u.row, col: u.col, hp: Math.max(0, Math.round(u.hp)), maxHp: u.maxHp,
      mana: Math.round(u.mana), maxMana: u.maxMana, shield: Math.round(u.shield), alive: u.alive,
    }));
  const damage = (target: Sim, amount: number) => {
    let dmg = amount * (100 / (100 + target.def));
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }
    target.hp -= dmg;
    target.mana = Math.min(target.maxMana, target.mana + Math.min(8, dmg * 0.04));
    if (target.hp <= 0) target.alive = false;
  };
  const occupied = (r: number, c: number) => units.some((u) => u.alive && u.row === r && u.col === c);
  const sideAlive = (s: 0 | 1) => units.some((u) => u.alive && u.side === s);

  frames.push(snap());
  events.push([]);
  let tick = 0;
  while (tick < MAX_TICKS && sideAlive(0) && sideAlive(1)) {
    tick++;
    const ev: CombatEvent[] = [];
    for (const u of units) {
      if (!u.alive) continue;
      if (u.regen) u.hp = Math.min(u.maxHp, u.hp + u.regen * TICK);
      const enemies = units.filter((e) => e.alive && e.side !== u.side);
      if (!enemies.length) break;
      let target = enemies[0];
      let best = Infinity;
      for (const e of enemies) {
        const d = hexDist(u.row, u.col, e.row, e.col);
        if (d < best) {
          best = d;
          target = e;
        }
      }
      if (u.mana >= u.maxMana) {
        u.mana = 0;
        ev.push({ kind: "cast", from: u.uid, to: target.uid, ability: u.ability });
        if (u.ability === "strike") damage(target, u.power * 1.4);
        else if (u.ability === "blast") {
          for (const e of enemies)
            if (hexDist(target.row, target.col, e.row, e.col) <= 1) damage(e, u.power * 0.8);
        } else if (u.ability === "heal") {
          const allies = units.filter((a) => a.alive && a.side === u.side);
          const low = allies.reduce((m, a) => (a.hp / a.maxHp < m.hp / m.maxHp ? a : m), allies[0]);
          low.hp = Math.min(low.maxHp, low.hp + u.power * 1.1);
          damage(target, u.power * 0.4);
        } else if (u.ability === "shield") {
          u.shield += u.power * 1.6;
        }
        continue;
      }
      if (best <= u.range) {
        u.cd -= TICK;
        if (u.cd <= 0) {
          u.cd += 1 / u.as;
          const variance = 0.9 + rng.next() * 0.2;
          damage(target, u.atk * variance);
          u.mana = Math.min(u.maxMana, u.mana + 10);
          ev.push({ kind: "attack", from: u.uid, to: target.uid, ability: u.ability });
        }
      } else {
        u.moveCd -= TICK;
        if (u.moveCd <= 0) {
          u.moveCd = 0.45;
          let step: { r: number; c: number } | null = null;
          let stepD = best;
          for (let r = u.row - 1; r <= u.row + 1; r++) {
            for (let c = u.col - 1; c <= u.col + 1; c++) {
              if (r < 0 || r >= GRID_ROWS || c < 0 || c >= BOARD_COLS) continue;
              if (hexDist(u.row, u.col, r, c) !== 1 || occupied(r, c)) continue;
              const d = hexDist(r, c, target.row, target.col);
              if (d < stepD) {
                stepD = d;
                step = { r, c };
              }
            }
          }
          if (step) {
            u.row = step.r;
            u.col = step.c;
          }
        }
      }
    }
    frames.push(snap());
    events.push(ev);
  }
  const a0 = sideAlive(0);
  const a1 = sideAlive(1);
  const winner = a0 && !a1 ? 0 : a1 && !a0 ? 1 : null;
  const survivors = units
    .filter((u) => u.alive && winner !== null && u.side === winner)
    .map((u) => ({ uid: u.uid, star: u.star }));
  return {
    units: units.map((u) => ({ uid: u.uid, defId: u.defId, star: u.star, side: u.side })),
    frames,
    events,
    winner,
    survivors,
  };
}

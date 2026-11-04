import { DEF_BY_ID, baseStats, type Ability, type PokeType } from "./data";
import { activeTiers, BOARD_COLS, BOARD_ROWS, SYNERGY_VALUES } from "./rules";
import { makeRng } from "./rng";
import { moveOf, type SkillPattern } from './moves';
import { skillTargets } from './skills';
import { nextCombatStep } from './pathfinding';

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
  stunned?: boolean;
  poisoned?: boolean;
}
export interface CombatEvent {
  kind: "attack" | "cast";
  from: string;
  to: string | null;
  ability: Ability;
  /** Ally healed by a heal cast. */
  ally?: string;
  targets?: string[];
  pattern?: SkillPattern;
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
  stun: number;
  poison: number;
  poisonDps: number;
  slow: number;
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
  return placed.map((p) => {
    const def = DEF_BY_ID.get(p.defId);
    if (!def) throw new Error(`Unknown Digimon ${p.defId}`);
    const s = baseStats(def, p.star);
    const v = (k: PokeType) => (def.types.includes(k) && tiers[k] >= 0 ? SYNERGY_VALUES[k][tiers[k]] : 0);
    let { maxHp, atk, as, power } = s;
    let defense = s.def;
    atk *= 1 + v("roar");
    const mana = v("deep");
    as *= 1 + v("wind");
    power *= 1 + v("nightmare");
    defense += v("metal");
    maxHp *= 1 + v("virus");
    const n = 1 + v("nature");
    maxHp *= n;
    atk *= n;
    power *= n;
    const regen = maxHp * v("jungle");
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
      stun: 0, poison: 0, poisonDps: 0, slow: 0,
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
      stunned: u.stun > 0, poisoned: u.poison > 0,
    }));
  const damage = (target: Sim, amount: number) => {
    if (!target.alive) return 0;
    const before = target.hp;
    let dmg = amount * (100 / (100 + target.def));
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed;
      dmg -= absorbed;
    }
    target.hp -= dmg;
    target.mana = Math.min(target.maxMana, target.mana + Math.min(8, dmg * 0.04));
    if (target.hp <= 0) target.alive = false;
    return Math.min(before, Math.max(0, before - target.hp));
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
      if (u.poison > 0) { damage(u, u.poisonDps * Math.min(TICK, u.poison)); u.poison = Math.max(0, u.poison - TICK); }
      if (!u.alive) continue;
      u.slow = Math.max(0, u.slow - TICK);
      if (u.stun > 0) { u.stun = Math.max(0, u.stun - TICK); continue; }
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
        const move = moveOf(u.defId, u.star);
        const allies = units.filter(a => a.alive && a.side === u.side);
        const recipients = skillTargets(move, u, target, enemies, allies);
        ev.push({ kind: 'cast', from: u.uid, to: target.uid, ability: move.pattern === 'heal' ? 'heal' : move.pattern === 'shield' ? 'shield' : ['burst','cone','nova','poison'].includes(move.pattern) ? 'blast' : 'strike', pattern: move.pattern, targets: recipients.map(a=>a.uid) });
        for (const recipient of recipients) {
          if (move.pattern === 'heal') { recipient.hp = Math.min(recipient.maxHp,recipient.hp + u.power * 0.9); continue; }
          if (move.pattern === 'shield') { recipient.shield += u.power * 1.2; continue; }
          const dealt = damage(recipient,u.power * move.multiplier);
          if (move.pattern === 'drain') u.hp = Math.min(u.maxHp,u.hp + dealt * 0.6);
          if (move.pattern === 'poison') { recipient.poison=move.duration; recipient.poisonDps=Math.max(recipient.poisonDps,u.power*0.18); }
          if (move.pattern === 'freeze') recipient.stun=Math.max(recipient.stun,move.duration);
          if (move.pattern === 'nova') recipient.slow=2;
        }
        if (move.pattern === 'shield') damage(target,u.power*0.4);
        continue;
      }
      if (best <= u.range) {
        u.cd -= TICK * (u.slow > 0 ? 0.7 : 1);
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
          const step = nextCombatStep(u, enemies, u.range, GRID_ROWS, BOARD_COLS, occupied, hexDist);
          if (step) {
            u.row = step.row;
            u.col = step.col;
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

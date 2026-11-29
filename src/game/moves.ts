/** Signature moves and deterministic combat profiles, shared by cards and combat. */
import {
  SPELL_LINES,
  type Delivery,
  type SpellElement,
  type SpellOverride,
  type SpellShape,
} from "./spell-roster";

export type Fx =
  | "fire"
  | "ice"
  | "thunder"
  | "water"
  | "leaf"
  | "dark"
  | "holy"
  | "steel"
  | "wind"
  | "poison"
  | "beam";
export type SkillPattern = Delivery;
export type Projectile =
  | "flame"
  | "crystal"
  | "bolt"
  | "waterjet"
  | "thorn"
  | "bat"
  | "feather"
  | "missile"
  | "crescent"
  | "sludge"
  | "laser"
  | "bubble"
  | "fish"
  | "card"
  | "star";

const FX: Record<SpellElement, Fx> = {
  fire: "fire",
  water: "water",
  ice: "ice",
  lightning: "thunder",
  wind: "wind",
  nature: "leaf",
  poison: "poison",
  metal: "steel",
  evil: "dark",
  holy: "holy",
};

interface SpellDefaults extends SpellOverride {
  dmg: number;
  charge: number;
  time?: number;
  ticks?: number;
  every?: number;
  hop?: number;
  spread?: number;
  range?: number;
  splash?: number;
  delay?: number;
  gap?: number;
  step?: number;
  pull?: number;
  finish?: number;
}

/** Pixel-stage defaults from the spell lab. Damage here is relative, not applied twice on top of star power. */
const DEFAULTS: Record<Delivery, SpellDefaults> = {
  projectile: { shape: "orb", size: 30, speed: 1000, rate: 140, charge: 0.35, dmg: 100 },
  barrage: {
    from: "caster",
    shape: "spear",
    size: 14,
    speed: 1200,
    rate: 110,
    stagger: 0.08,
    charge: 0.35,
    dmg: 70,
  },
  nova: { range: 700, time: 0.7, rate: 650, charge: 0.45, dmg: 80 },
  wave: { speed: 650, rate: 1000, charge: 0.35, dmg: 100 },
  geyser: { radius: 130, delay: 0.55, time: 0.55, rate: 700, splash: 0.6, charge: 0.35, dmg: 120 },
  cloud: {
    shape: "orb",
    size: 24,
    speed: 600,
    rate: 70,
    radius: 125,
    time: 3,
    ticks: 5,
    every: 0.6,
    charge: 0.4,
    dmg: 30,
  },
  rift: {
    radius: 160,
    time: 1.8,
    every: 0.45,
    rate: 250,
    pull: 0.55,
    finish: 3,
    charge: 0.5,
    dmg: 60,
  },
  chain: { jumps: 3, hop: 0.17, charge: 0.35, dmg: 70 },
  pierce: { shape: "spear", size: 24, speed: 1500, rate: 180, width: 44, charge: 0.45, dmg: 110 },
  beam: { width: 20, time: 0.9, ticks: 4, rate: 500, charge: 0.45, dmg: 130 },
  cone: { spread: 0.26, range: 780, time: 0.8, ticks: 4, rate: 600, charge: 0.35, dmg: 120 },
  dash: { size: 26, dur: 0.22, hits: 1, charge: 0.25, dmg: 130 },
  slam: { radius: 120, size: 28, charge: 0.35, dmg: 120, splash: 0.6 },
  smite: { radius: 70, width: 50, charge: 0.45, dmg: 140, splash: 0.6 },
  rain: {
    shape: "orb",
    size: 22,
    speed: 900,
    rate: 100,
    count: 10,
    stagger: 0.1,
    radius: 75,
    charge: 0.4,
    dmg: 70,
    splash: 0.5,
  },
  fissure: { gap: 62, step: 0.05, radius: 62, charge: 0.4, dmg: 100 },
  aura: { time: 1.2, heal: 60, charge: 0.4, dmg: 0 },
};

/** Picture only. 1★ stays a small puff, 2★ reads clearly, 3★ is the full cast. */
const SIZE_SCALE = [0.32, 0.68, 1.22];
const RADIUS_SCALE = [0.4, 0.72, 1.12];
const COUNT_SCALE = [0.35, 0.8, 1.55];
/** Who the skill reaches. 1★ is small, 2★ is the readable cast, 3★ is huge. */
const HEX_RADIUS = [1, 2, 3];
const VOLLEY_TARGETS = [2, 3, 5];
const CHAIN_TARGETS = [2, 3, 5];
const LONG_CHAIN_TARGETS = [3, 5, 7];
const LANE = [0.35, 0.55, 0.9];
const WIDE_LANE = [0.55, 0.9, 1.25];
const CONE = [0.16, 0.28, 0.48];
/** Single-target hits harder than one strike from a blast, volley, or line. */
const MULTIPLIER: Record<Delivery, number> = {
  projectile: 1.55,
  dash: 1.7,
  pierce: 1.2,
  beam: 1.2,
  fissure: 1.2,
  cone: 1.2,
  geyser: 1,
  slam: 1,
  smite: 1,
  rain: 1,
  barrage: 0.7,
  nova: 0.7,
  wave: 0.7,
  chain: 0.9,
  cloud: 0.4,
  rift: 0.7,
  aura: 0,
};

export interface SpellVisual {
  el: SpellElement;
  run: Delivery;
  shape: SpellShape;
  size: number;
  speed: number;
  rate: number;
  charge: number;
  power: number;
  radius: number;
  time: number;
  ticks: number;
  every: number;
  jumps: number;
  hop: number;
  width: number;
  spread: number;
  range: number;
  hits: number;
  dur: number;
  count: number;
  stagger: number;
  delay: number;
  gap: number;
  step: number;
  spin: number;
  swirl: boolean;
  from: "caster" | "sky";
  arc: number;
  ease: string;
  pull: number;
}

export interface Move {
  name: string;
  fx: Fx;
  element: SpellElement;
  pattern: SkillPattern;
  radius: number;
  targets: number;
  multiplier: number;
  splash: number;
  duration: number;
  /** Damage per second, as a fraction of move power, after the opening hit. */
  dot: number;
  heal: number;
  shield: number;
  healOnHit: number;
  decay: number;
  lane: number;
  spread: number;
  visual: SpellVisual;
}

export const PATTERN_LABEL: Record<SkillPattern, string> = {
  projectile: "Single target",
  barrage: "All enemies",
  nova: "Ring around caster",
  wave: "Sweeps the board",
  geyser: "Area eruption",
  cloud: "Lingering area",
  rift: "Pulls enemies in",
  chain: "Chains between enemies",
  pierce: "Piercing line",
  beam: "Sustained beam",
  cone: "Cone breath",
  dash: "Melee dash",
  slam: "Leap and slam",
  smite: "Strike from above",
  rain: "Area barrage",
  fissure: "Ground line",
  aura: "Heal and shield",
};

function num(value: number | undefined, fallback = 0) {
  return value ?? fallback;
}

export function moveOf(defId: number, star = 1): Move {
  const stage = Math.min(3, Math.max(1, star)) - 1;
  const spec = SPELL_LINES[defId - 1]?.[stage];
  const name = spec?.[0] ?? "Digi Strike";
  const element = spec?.[1] ?? "holy";
  const pattern = spec?.[2] ?? "projectile";
  const over = spec?.[3] ?? {};
  const base = DEFAULTS[pattern];
  const sizeScale = SIZE_SCALE[stage];
  const radiusScale = RADIUS_SCALE[stage];
  const merged = { ...base, ...over };
  const pixelRadius = Math.round(num(merged.radius));
  const width = Math.round(num(merged.width));
  const spread = num(merged.spread);
  const longChain = num(merged.jumps, 3) >= 5;
  const jumps = pattern === "chain" ? (longChain ? LONG_CHAIN_TARGETS : CHAIN_TARGETS)[stage] : 1;
  const volley = pattern === "barrage" || pattern === "nova" || pattern === "wave";
  const blast =
    pattern === "geyser" ||
    pattern === "slam" ||
    pattern === "smite" ||
    pattern === "rain" ||
    pattern === "cloud" ||
    pattern === "rift";
  const line = pattern === "pierce" || pattern === "beam" || pattern === "fissure";
  const cone = pattern === "cone" ? CONE[stage] : 0;
  const visual: SpellVisual = {
    el: element,
    run: pattern,
    shape: merged.shape ?? "orb",
    size: Math.round(num(merged.size, 24) * sizeScale),
    speed: num(merged.speed, 900),
    rate: Math.round(num(merged.rate, 120) * sizeScale),
    charge: num(merged.charge, 0.35),
    power: sizeScale,
    radius: Math.round(pixelRadius * radiusScale),
    time: num(merged.time, 0.8),
    ticks: num(merged.ticks, 4),
    every: num(merged.every, 0.45),
    jumps,
    hop: num(merged.hop, 0.17),
    width: Math.round(width * sizeScale),
    spread: cone || spread * sizeScale,
    range: num(merged.range, 700),
    hits: num(merged.hits, 1),
    dur: num(merged.dur, 0.22),
    count: Math.round(num(merged.count, 10) * COUNT_SCALE[stage]),
    stagger: num(merged.stagger, 0.08),
    delay: num(merged.delay, 0.4),
    gap: num(merged.gap, 62),
    step: num(merged.step, 0.05),
    spin: num(merged.spin),
    swirl: Boolean(merged.swirl),
    from: merged.from ?? "caster",
    arc: num(merged.arc),
    ease: merged.ease ?? "",
    pull: num(merged.pull, 0.55),
  };
  const contact =
    element === "poison" && ["projectile", "chain", "dash", "pierce", "beam"].includes(pattern);
  const lingering = pattern === "cloud" || pattern === "rift";
  return {
    name,
    fx: FX[element],
    element,
    pattern,
    radius: blast ? HEX_RADIUS[stage] : 0,
    targets: volley ? VOLLEY_TARGETS[stage] : jumps,
    multiplier: MULTIPLIER[pattern],
    splash: blast && pattern !== "cloud" && pattern !== "rift" ? 0.55 : 1,
    duration: pattern === "cloud" ? visual.time : lingering || contact ? 1.8 : 0,
    dot: pattern === "cloud" || pattern === "rift" ? 0.15 : contact ? 0.14 : 0,
    heal: pattern === "aura" ? 0.5 : 0,
    shield: pattern === "aura" ? 0.6 : 0,
    healOnHit: pattern !== "aura" && over.heal ? over.heal / 100 : 0,
    decay: pattern === "chain" ? 0.8 : 1,
    lane: line ? (width >= 70 ? WIDE_LANE : LANE)[stage] : 0,
    spread: cone,
    visual,
  };
}

export function skillDescription(move: Move, power: number): string {
  const d = Math.round(power * move.multiplier);
  const splash = Math.round(d * move.splash);
  const perSecond = Math.round(power * move.dot);
  const hex = `${move.radius} hex${move.radius === 1 ? "" : "es"}`;
  let text: string;
  switch (move.pattern) {
    case "projectile":
      text = `Hits the target for ${d} damage.`;
      break;
    case "dash":
      text = `Dashes into the target for ${d} damage.`;
      break;
    case "barrage":
      text = `Fires at the nearest ${move.targets} enemies for ${d} damage each.`;
      break;
    case "nova":
      text = `Bursts toward the nearest ${move.targets} enemies for ${d} damage each.`;
      break;
    case "wave":
      text = `Sweeps the nearest ${move.targets} enemies for ${d} damage each.`;
      break;
    case "geyser":
      text = `Erupts under the target for ${d} damage, and ${splash} to other enemies within ${hex}.`;
      break;
    case "slam":
      text = `Leaps onto the target for ${d} damage, and ${splash} to other enemies within ${hex}.`;
      break;
    case "smite":
      text = `Strikes from above for ${d} damage, and ${splash} to other enemies within ${hex}.`;
      break;
    case "rain":
      text = `Rains on the target for ${d} damage, and ${splash} to other enemies within ${hex}.`;
      break;
    case "cloud":
      text = `Covers enemies within ${hex} for ${d} damage, then ${perSecond} damage per second for ${move.duration}s.`;
      break;
    case "rift":
      text = `Pulls enemies within ${hex} toward the target for ${d} damage, then ${perSecond} damage per second for ${move.duration}s.`;
      break;
    case "chain":
      text = `Chains through ${move.targets} enemies for ${d} damage, losing 20% with each jump.`;
      break;
    case "pierce":
      text = `Pierces enemies in a line for ${d} damage.`;
      break;
    case "beam":
      text = `Fires a beam through enemies in a line for ${d} damage.`;
      break;
    case "fissure":
      text = `Splits the ground toward the target for ${d} damage to enemies in the line.`;
      break;
    case "cone":
      text = `Breathes a narrow cone toward the target for ${d} damage.`;
      break;
    case "aura":
      text = `Heals the caster for ${Math.round(power * move.heal)} and grants a ${Math.round(power * move.shield)} barrier.`;
      break;
  }
  if (move.dot && move.pattern !== "cloud" && move.pattern !== "rift")
    text += ` Poison lingers for ${perSecond} damage per second over ${move.duration}s.`;
  if (move.healOnHit)
    text += ` Heals the caster for ${Math.round(power * move.healOnHit)} per enemy hit.`;
  return text;
}

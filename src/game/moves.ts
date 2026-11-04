/** Signature moves and deterministic combat profiles, shared by cards and combat. */
export type Fx = "fire" | "ice" | "thunder" | "water" | "leaf" | "dark" | "holy" | "steel" | "wind" | "poison" | "beam";
export type SkillPattern = "single" | "burst" | "cone" | "line" | "chain" | "volley" | "drain" | "poison" | "freeze" | "heal" | "shield" | "nova";
export type Projectile = "flame" | "crystal" | "bolt" | "waterjet" | "thorn" | "bat" | "feather" | "missile" | "crescent" | "sludge" | "laser" | "bubble" | "fish" | "card" | "star";

export interface Move {
  name: string;
  fx: Fx;
  pattern: SkillPattern;
  radius: number;
  targets: number;
  multiplier: number;
  duration: number;
  projectile: Projectile;
}

const M: Record<number, [string, Fx]> = {
  1: ["Pepper Breath", "fire"], 2: ["Blue Blaster", "ice"], 3: ["Poison Ivy", "leaf"], 4: ["Boom Bubble", "holy"],
  5: ["Corona Knuckle", "fire"], 6: ["Gaoh Rush", "wind"], 7: ["Pyro Sphere", "fire"], 8: ["V-mon Head", "beam"],
  9: ["Sticky Net", "leaf"], 10: ["Bunny Blast", "wind"], 11: ["Metal Cannon", "steel"], 12: ["Tear Shot", "water"],
  13: ["Cat Punch", "holy"], 14: ["Blazing Ice", "ice"], 15: ["Spiral Twister", "fire"], 16: ["Diamond Storm", "beam"],
  17: ["Feather Slash", "wind"], 18: ["Rolling Stone", "steel"], 19: ["Electric Shock", "thunder"], 20: ["Nectar Mist", "leaf"],
  21: ["Rain of Pollen", "leaf"], 22: ["Rock Fist", "steel"], 23: ["Poison Thread", "poison"], 24: ["Super Shocker", "thunder"],
  25: ["Electric Thread", "thunder"], 26: ["Inferno Tornado", "fire"], 27: ["Marching Fishes", "water"], 28: ["Bug Blaster", "dark"],
  29: ["Night of Fire", "dark"], 30: ["Spiral Sword", "steel"], 31: ["Slide Blizzard", "ice"], 32: ["Poison Powder", "poison"],
  33: ["Aqua Blaster", "water"], 34: ["Demon Darts", "dark"], 35: ["Scissor Claw", "water"], 36: ["Paraffin Shot", "fire"],
  37: ["Bubble Hiccup", "water"], 38: ["Snow Ball", "ice"], 39: ["Nume-Sludge", "poison"], 40: ["Genocide Attack", "thunder"],
  41: ["Party Time", "dark"], 42: ["Kick Thrash", "wind"], 43: ["Love Serenade", "dark"], 44: ["Smiley Bomb", "steel"],
  45: ["Pummel Whack", "dark"], 46: ["Mist Breath", "ice"], 47: ["Fist of the Beast King", "beam"], 48: ["Gold Hammer", "water"],
  49: ["Octopus Trap", "water"], 50: ["Matter Flinger", "poison"], 51: ["Holy Shot", "holy"], 52: ["Bubble Shower", "water"],
  53: ["Meteor Squall", "holy"], 54: ["Fire Breath", "fire"], 55: ["Thunder Knuckle", "thunder"], 56: ["Death Claw", "dark"],
  57: ["Fire Blast", "fire"], 58: ["Solar Ray", "holy"], 59: ["Frozen Claw", "ice"], 60: ["Hell's Hand", "dark"],
  61: ["Justice Bullet", "steel"], 62: ["Spider Thread", "poison"], 63: ["Thunder Cloud", "thunder"], 64: ["Twin Beam", "beam"],
  65: ["Desperado Blaster", "beam"],
};

const PATTERNS: Record<SkillPattern, number[]> = {
  single: [6, 8, 13, 35, 42, 45, 47],
  burst: [7, 11, 22, 26, 36, 44, 53, 57],
  cone: [1, 2, 15, 31, 52, 54],
  line: [30, 40, 58, 64, 65],
  chain: [19, 24, 55, 63],
  volley: [10, 16, 17, 27, 34, 61],
  drain: [28, 29, 41, 50, 56, 60],
  poison: [21, 23, 32, 39, 43, 62],
  freeze: [9, 14, 25, 38, 46, 49, 59],
  heal: [3, 12, 20, 51],
  shield: [18, 48],
  nova: [4, 33, 37],
};
const PROJECTILES: Record<Fx, Projectile> = {
  fire: "flame", ice: "crystal", thunder: "bolt", water: "waterjet", leaf: "thorn", dark: "bat",
  holy: "feather", steel: "missile", wind: "crescent", poison: "sludge", beam: "laser",
};
export const PATTERN_LABEL: Record<SkillPattern, string> = {
  single: "Heavy strike", burst: "Area explosion", cone: "Breath cone", line: "Piercing line",
  chain: "Chain lightning", volley: "Multi-target volley", drain: "Life drain", poison: "Poison cloud",
  freeze: "Immobilize", heal: "Healing wave", shield: "Team barrier", nova: "Radial shockwave",
};
export function moveOf(defId: number, star = 1): Move {
  const m = M[defId];
  const stage = Math.min(3, Math.max(1, star));
  const pattern = (Object.keys(PATTERNS) as SkillPattern[]).find(k => PATTERNS[k].includes(defId)) ?? "single";
  const fx = m?.[1] ?? "beam";
  const projectile = defId === 27 ? (stage === 1 ? "fish" : "missile") : [4, 12, 37].includes(defId) ? "bubble" : defId === 53 ? "star" : defId === 60 && stage === 3 ? "card" : PROJECTILES[fx];
  return {
    name: FORM_MOVES[defId]?.[stage - 1] ?? m?.[0] ?? "Digi Strike", fx, pattern, projectile,
    radius: pattern === "nova" ? 2 : pattern === "cone" ? 3 : stage === 3 && ["burst", "poison"].includes(pattern) ? 2 : 1,
    targets: stage + 1,
    multiplier: pattern === "single" ? 1.6 : pattern === "drain" ? 1.1 : pattern === "line" ? 1 : pattern === "volley" ? 0.65 : pattern === "heal" ? 0 : 0.8,
    duration: pattern === "poison" ? 4 : pattern === "freeze" ? 1 + stage * 0.25 : 0,
  };
}

const FORM_MOVES: Record<number, [string, string, string]> = {
  1: ["Bubble Blow", "Pepper Breath", "Mega Flame"],
  2: ["Bubble Blow", "Blue Blaster", "Howling Blaster"],
  3: ["Healing Bubbles", "Poison Ivy", "Needle Spray"],
  4: ["Bubble Blow", "Boom Bubble", "Hand of Fate"],
  7: ["Hot Bite", "Pyro Sphere", "Exhaust Flame"],
  10: ["Bubble Blow", "Bunny Blast", "Gatling Arm"],
  16: ["Diamond Storm", "Fox Tail Inferno", "Talisman of Light"],
  19: ["Electric Shock", "Ice Blast", "Thunder Javelin"],
  27: ["Marching Fishes", "Harpoon Torpedo", "Vulcan's Hammer"],
  56: ["Death Claw", "Night Raid", "Venom Infusion"],
  57: ["Fire Blast", "Dark Shot", "Infinity Cannon"],
  60: ["Hell's Hand", "Shadow Scythe", "Trump Sword"],
  64: ["Twin Beam", "Plug Bomb", "Black Rain"],
  65: ["Desperado Blaster", "Mega Death", "Positron Laser"],
};

export function skillDescription(move: Move, power: number): string {
  const d = Math.round(power * move.multiplier);
  switch (move.pattern) {
    case "single": return `Strikes the nearest enemy for ${d} damage.`;
    case "burst": return `Explodes on the target, dealing ${d} damage to enemies within ${move.radius} hex${move.radius > 1 ? "es" : ""}.`;
    case "cone": return `Breathes a ${move.radius}-hex cone toward the target, dealing ${d} damage to every enemy caught in it.`;
    case "line": return `Pierces the board toward the target, dealing ${d} damage to every enemy along the beam.`;
    case "chain": return `Lightning jumps to ${move.targets} nearby enemies, dealing ${d} damage each. Jumps reach 3 hexes.`;
    case "volley": return `Fires at up to ${move.targets} different enemies, dealing ${d} damage to each.`;
    case "drain": return `Deals ${d} damage and heals for 60% of actual HP damage dealt.`;
    case "poison": return `Poisons enemies within ${move.radius} hex${move.radius > 1 ? "es" : ""}: ${d} damage plus ${Math.round(power * 0.18)} damage per second for ${move.duration}s.`;
    case "freeze": return `Deals ${d} damage and immobilizes the target for ${move.duration}s, preventing movement, attacks and casts.`;
    case "heal": return `Heals the ${move.targets} most injured allies for ${Math.round(power * 0.9)} HP each.`;
    case "shield": return `Gives self and allies within 1 hex a ${Math.round(power * 1.2)} HP barrier; then deals ${Math.round(power * 0.4)} damage to the target.`;
    case "nova": return `Sends a shockwave around the target, dealing ${d} damage within ${move.radius} hexes and slowing attacks by 30% for 2s.`;
  }
}

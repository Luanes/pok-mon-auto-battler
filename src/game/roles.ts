/** How a line fights. The same role follows every form in the evolution. */

export type CombatRole =
  | "guard"
  | "brawler"
  | "assassin"
  | "skirmisher"
  | "ranger"
  | "caster"
  | "channeler"
  | "support";

export type Pace = "quick" | "steady" | "heavy";

export const ROLE_LABEL: Record<CombatRole, string> = {
  guard: "Guard",
  brawler: "Fighter",
  assassin: "Striker",
  skirmisher: "Skirmisher",
  ranger: "Shooter",
  caster: "Caster",
  channeler: "Channeler",
  support: "Mender",
};

export interface RoleProfile {
  range: number;
  hp: number;
  atk: number;
  as: number;
  def: number;
  mana: number;
  power: number;
}

/** Multipliers on the cost baseline. Mana and attack speed set when the skill comes out. */
export const ROLE_PROFILE: Record<CombatRole, RoleProfile> = {
  guard: { range: 1, hp: 1.45, atk: 0.75, as: 0.58, def: 52, mana: 100, power: 0.9 },
  brawler: { range: 1, hp: 1.08, atk: 1.2, as: 0.88, def: 26, mana: 72, power: 1 },
  assassin: { range: 1, hp: 0.78, atk: 1.25, as: 1.15, def: 8, mana: 50, power: 0.92 },
  skirmisher: { range: 2, hp: 0.95, atk: 1.05, as: 0.92, def: 18, mana: 88, power: 1.05 },
  ranger: { range: 3, hp: 0.78, atk: 1, as: 1, def: 12, mana: 70, power: 1 },
  caster: { range: 3, hp: 0.7, atk: 0.62, as: 0.64, def: 8, mana: 108, power: 1.45 },
  channeler: { range: 4, hp: 0.68, atk: 0.7, as: 0.78, def: 6, mana: 46, power: 1.05 },
  support: { range: 2, hp: 0.9, atk: 0.55, as: 0.66, def: 16, mana: 96, power: 1.3 },
};

const PACE: Record<Pace, { atk: number; as: number; mana: number }> = {
  quick: { atk: 0.92, as: 1.12, mana: 0.78 },
  steady: { atk: 1, as: 1, mana: 1 },
  heavy: { atk: 1.12, as: 0.9, mana: 1.2 },
};

/** One profile per roster id, chosen from how that Digimon actually fights. */
const LINE_ROLE: [CombatRole, Pace][] = [
  ["brawler", "steady"], // Agumon
  ["ranger", "steady"], // Gabumon
  ["brawler", "quick"], // Palmon
  ["caster", "steady"], // Patamon
  ["caster", "quick"], // Coronamon
  ["assassin", "quick"], // Gaomon
  ["brawler", "heavy"], // Guilmon
  ["brawler", "steady"], // V-mon
  ["assassin", "quick"], // Wormmon
  ["ranger", "quick"], // Terriermon
  ["channeler", "steady"], // Dorumon
  ["channeler", "steady"], // Lunamon
  ["assassin", "quick"], // Tailmon
  ["assassin", "heavy"], // Lopmon
  ["ranger", "heavy"], // Birdramon
  ["brawler", "steady"], // Renamon
  ["ranger", "steady"], // Aquilamon
  ["guard", "heavy"], // Ankylomon
  ["ranger", "steady"], // Seadramon
  ["caster", "steady"], // Sunflowmon
  ["support", "steady"], // Veggiemon
  ["guard", "steady"], // Icemon
  ["brawler", "steady"], // Snimon
  ["ranger", "heavy"], // Kabuterimon
  ["brawler", "heavy"], // Kuwagamon
  ["caster", "quick"], // Kokatorimon
  ["guard", "heavy"], // Zudomon
  ["channeler", "quick"], // Infermon
  ["channeler", "quick"], // Impmon
  ["ranger", "heavy"], // Andromon
  ["guard", "heavy"], // Whamon
  ["guard", "steady"], // Woodmon
  ["guard", "steady"], // Shellmon
  ["assassin", "steady"], // Devidramon
  ["assassin", "steady"], // Scorpiomon
  ["ranger", "heavy"], // Volcamon
  ["ranger", "heavy"], // ShogunGekomon
  ["brawler", "steady"], // Frigimon
  ["guard", "steady"], // Raremon
  ["ranger", "steady"], // Airdramon
  ["caster", "heavy"], // Marinedevimon
  ["ranger", "heavy"], // Eaglemon
  ["brawler", "quick"], // Etemon
  ["brawler", "quick"], // Mamemon
  ["brawler", "heavy"], // Digitamamon
  ["guard", "heavy"], // Mammothmon
  ["brawler", "quick"], // Leomon
  ["guard", "heavy"], // JumboGamemon
  ["ranger", "heavy"], // Neptunmon
  ["caster", "steady"], // Vademon
  ["support", "quick"], // Piximon
  ["guard", "steady"], // Plesiomon
  ["ranger", "steady"], // SuperStarmon
  ["ranger", "heavy"], // Triceramon
  ["caster", "steady"], // Giromon
  ["caster", "heavy"], // Myotismon
  ["brawler", "heavy"], // Machinedramon
  ["brawler", "heavy"], // Vajramon
  ["caster", "quick"], // LadyDevimon
  ["channeler", "quick"], // Piedmon
  ["brawler", "heavy"], // Puppetmon
  ["caster", "steady"], // Parasimon
  ["caster", "steady"], // Wizardmon
  ["caster", "heavy"], // Armageddemon
  ["skirmisher", "steady"], // Imperialdramon
];

export function lineRole(id: number): { role: CombatRole; pace: Pace; profile: RoleProfile } {
  const [role, pace] = LINE_ROLE[id - 1] ?? ["brawler", "steady"];
  const base = ROLE_PROFILE[role];
  const swing = PACE[pace];
  return {
    role,
    pace,
    profile: {
      ...base,
      atk: base.atk * swing.atk,
      as: base.as * swing.as,
      mana: base.mana * swing.mana,
    },
  };
}

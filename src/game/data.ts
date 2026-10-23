export type PokeType =
  | "fire"
  | "water"
  | "grass"
  | "electric"
  | "psychic"
  | "rock"
  | "dragon"
  | "normal";

export type Ability = "strike" | "blast" | "heal" | "shield";

export interface PokemonDef {
  id: number; // national dex number, used for sprites
  name: string;
  cost: 1 | 2 | 3 | 4 | 5;
  types: PokeType[];
}

export const ROSTER: PokemonDef[] = [
  // cost 1
  { id: 4, name: "Charmander", cost: 1, types: ["fire"] },
  { id: 77, name: "Ponyta", cost: 1, types: ["fire"] },
  { id: 7, name: "Squirtle", cost: 1, types: ["water"] },
  { id: 54, name: "Psyduck", cost: 1, types: ["water"] },
  { id: 1, name: "Bulbasaur", cost: 1, types: ["grass"] },
  { id: 43, name: "Oddish", cost: 1, types: ["grass"] },
  { id: 25, name: "Pikachu", cost: 1, types: ["electric"] },
  { id: 63, name: "Abra", cost: 1, types: ["psychic"] },
  { id: 74, name: "Geodude", cost: 1, types: ["rock"] },
  { id: 19, name: "Rattata", cost: 1, types: ["normal"] },
  { id: 133, name: "Eevee", cost: 1, types: ["normal"] },
  // cost 2
  { id: 58, name: "Growlithe", cost: 2, types: ["fire"] },
  { id: 120, name: "Staryu", cost: 2, types: ["water", "psychic"] },
  { id: 2, name: "Ivysaur", cost: 2, types: ["grass"] },
  { id: 81, name: "Magnemite", cost: 2, types: ["electric"] },
  { id: 100, name: "Voltorb", cost: 2, types: ["electric"] },
  { id: 96, name: "Drowzee", cost: 2, types: ["psychic"] },
  { id: 95, name: "Onix", cost: 2, types: ["rock"] },
  { id: 147, name: "Dratini", cost: 2, types: ["dragon"] },
  { id: 39, name: "Jigglypuff", cost: 2, types: ["normal"] },
  // cost 3
  { id: 59, name: "Arcanine", cost: 3, types: ["fire"] },
  { id: 131, name: "Lapras", cost: 3, types: ["water"] },
  { id: 103, name: "Exeggutor", cost: 3, types: ["grass", "psychic"] },
  { id: 135, name: "Jolteon", cost: 3, types: ["electric"] },
  { id: 64, name: "Kadabra", cost: 3, types: ["psychic"] },
  { id: 76, name: "Golem", cost: 3, types: ["rock"] },
  { id: 112, name: "Rhydon", cost: 3, types: ["rock", "normal"] },
  { id: 148, name: "Dragonair", cost: 3, types: ["dragon"] },
  { id: 115, name: "Kangaskhan", cost: 3, types: ["normal"] },
  // cost 4
  { id: 6, name: "Charizard", cost: 4, types: ["fire", "dragon"] },
  { id: 9, name: "Blastoise", cost: 4, types: ["water"] },
  { id: 3, name: "Venusaur", cost: 4, types: ["grass"] },
  { id: 26, name: "Raichu", cost: 4, types: ["electric"] },
  { id: 65, name: "Alakazam", cost: 4, types: ["psychic"] },
  { id: 248, name: "Tyranitar", cost: 4, types: ["rock"] },
  { id: 143, name: "Snorlax", cost: 4, types: ["normal"] },
  { id: 130, name: "Gyarados", cost: 4, types: ["water", "dragon"] },
  // cost 5
  { id: 149, name: "Dragonite", cost: 5, types: ["dragon", "normal"] },
  { id: 150, name: "Mewtwo", cost: 5, types: ["psychic"] },
  { id: 145, name: "Zapdos", cost: 5, types: ["electric"] },
  { id: 146, name: "Moltres", cost: 5, types: ["fire"] },
  { id: 382, name: "Kyogre", cost: 5, types: ["water"] },
  { id: 383, name: "Groudon", cost: 5, types: ["fire", "rock"] },
  { id: 251, name: "Celebi", cost: 5, types: ["grass", "psychic"] },
];

export const DEF_BY_ID = new Map(ROSTER.map((d) => [d.id, d]));

export function spriteUrl(id: number) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`;
}

const RANGED: PokeType[] = ["psychic", "electric", "water"];

export function abilityOf(def: PokemonDef): Ability {
  const t = def.types[0];
  if (t === "grass") return "heal";
  if (t === "rock") return "shield";
  if (t === "fire" || t === "dragon") return "blast";
  return "strike";
}

export function baseStats(def: PokemonDef, star: number) {
  const mult = star === 1 ? 1 : star === 2 ? 1.8 : 3.24;
  const ranged = RANGED.includes(def.types[0]);
  const tanky = def.types[0] === "rock" || def.types[0] === "normal";
  return {
    maxHp: Math.round((450 + def.cost * 160) * (tanky ? 1.25 : ranged ? 0.85 : 1) * mult),
    atk: Math.round((40 + def.cost * 12) * (ranged ? 0.9 : 1) * mult),
    def: tanky ? 40 : ranged ? 15 : 25,
    as: 0.65 + def.cost * 0.04,
    range: ranged ? 3 : 1,
    maxMana: 70 + def.cost * 6,
    power: Math.round((120 + def.cost * 70) * mult),
    ability: abilityOf(def),
  };
}

export const TYPE_LABEL: Record<PokeType, string> = {
  fire: "Fire",
  water: "Water",
  grass: "Grass",
  electric: "Electric",
  psychic: "Psychic",
  rock: "Rock",
  dragon: "Dragon",
  normal: "Normal",
};

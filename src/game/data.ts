export type PokeType =
  | "roar"
  | "deep"
  | "jungle"
  | "wind"
  | "nightmare"
  | "metal"
  | "virus"
  | "nature";

export type Ability = "strike" | "blast" | "heal" | "shield";

/** One evolution line. Star level = evolution stage (1★ first form, 3★ final form). */
export interface PokemonDef {
  id: number; // roster line number
  name: string; // first form name
  names: [string, string, string];
  sprites: [string, string, string]; // paths under /sprites
  cost: 1 | 2 | 3 | 4 | 5;
  types: PokeType[];
}

type Line = Omit<PokemonDef, "name">;
const LINES: Line[] = [
  { id: 1, cost: 1, names: ["Koromon", "Agumon", "Greymon"], sprites: ["in-training/Koromon.gif", "rookie/Agumon.gif", "champion/Greymon.gif"], types: ["virus", "roar"] },
  { id: 2, cost: 1, names: ["Tsunomon", "Gabumon", "Garurumon"], sprites: ["in-training/Tsunomon.gif", "rookie/Gabumon.gif", "champion/Garurumon.gif"], types: ["nature"] },
  { id: 3, cost: 1, names: ["Tanemon", "Palmon", "Togemon"], sprites: ["in-training/Tanemon.gif", "rookie/Palmon.gif", "champion/Togemon.gif"], types: ["jungle"] },
  { id: 4, cost: 1, names: ["Tokomon", "Patamon", "Angemon"], sprites: ["in-training/Tokomon.gif", "rookie/Patamon.gif", "champion/Angemon.gif"], types: ["virus", "wind"] },
  { id: 5, cost: 1, names: ["Sunmon", "Coronamon", "Firamon"], sprites: ["in-training/Sunmon.gif", "rookie/Coronamon.gif", "champion/Firamon.gif"], types: ["roar", "nature"] },
  { id: 6, cost: 1, names: ["Wanyamon", "Gaomon", "Gaogamon"], sprites: ["in-training/Wanyamon.gif", "rookie/Gaomon.gif", "champion/Gaogamon.gif"], types: ["nature"] },
  { id: 7, cost: 1, names: ["Gigimon", "Guilmon", "Growlmon"], sprites: ["in-training/Gigimon.gif", "rookie/Guilmon.gif", "champion/Growlmon.gif"], types: ["roar"] },
  { id: 8, cost: 1, names: ["Chibomon", "V-mon", "V-Dramon"], sprites: ["in-training/Chibomon.gif", "rookie/V-mon.gif", "champion/V-Dramon.gif"], types: ["roar", "virus"] },
  { id: 9, cost: 1, names: ["Minomon", "Wormmon", "Stingmon"], sprites: ["in-training/Minomon.gif", "rookie/Wormmon.gif", "champion/Stingmon.gif"], types: ["jungle"] },
  { id: 10, cost: 1, names: ["Gumymon", "Terriermon", "Galgomon"], sprites: ["in-training/Gumymon.gif", "rookie/Terriermon.gif", "champion/Galgomon.gif"], types: ["wind", "metal"] },
  { id: 11, cost: 1, names: ["Dorimon", "Dorumon", "Dorugamon"], sprites: ["in-training/Dorimon.gif", "rookie/Dorumon.gif", "champion/Dorugamon.gif"], types: ["roar"] },
  { id: 12, cost: 1, names: ["Moonmon", "Lunamon", "Lekismon"], sprites: ["in-training/Moonmon.gif", "rookie/Lunamon.gif", "champion/Lekismon.gif"], types: ["deep", "nightmare"] },
  { id: 13, cost: 1, names: ["Puttimon", "Plotmon", "Tailmon"], sprites: ["in-training/Puttimon.gif", "rookie/Plotmon.gif", "champion/Tailmon.gif"], types: ["virus", "nature"] },
  { id: 14, cost: 1, names: ["Chocomon", "Lopmon", "Wendimon"], sprites: ["in-training/Chocomon.gif", "rookie/Lopmon.gif", "champion/Wendimon.gif"], types: ["wind", "nightmare"] },
  { id: 15, cost: 2, names: ["Biyomon", "Birdramon", "Garudamon"], sprites: ["rookie/Biyomon.gif", "champion/Birdramon.gif", "ultimate/Garudamon.gif"], types: ["wind"] },
  { id: 16, cost: 2, names: ["Renamon", "Kyubimon", "Taomon"], sprites: ["rookie/Renamon.gif", "champion/Kyubimon.gif", "ultimate/Taomon.gif"], types: ["nature", "nightmare"] },
  { id: 17, cost: 2, names: ["Hawkmon", "Aquilamon", "Silphymon"], sprites: ["rookie/Hawkmon.gif", "champion/Aquilamon.gif", "ultimate/Silphymon.gif"], types: ["wind"] },
  { id: 18, cost: 2, names: ["Armademon", "Ankylomon", "Shakkoumon"], sprites: ["rookie/Armademon.gif", "champion/Ankylomon.gif", "ultimate/Shakkoumon.gif"], types: ["metal", "virus"] },
  { id: 19, cost: 2, names: ["Betamon", "Seadramon", "MegaSeadramon"], sprites: ["rookie/Betamon.gif", "champion/Seadramon.gif", "ultimate/MegaSeadramon.gif"], types: ["deep"] },
  { id: 20, cost: 2, names: ["Raramon", "Sunflowmon", "Lilamon"], sprites: ["rookie/Raramon.gif", "champion/Sunflowmon.gif", "ultimate/Lilamon.gif"], types: ["jungle"] },
  { id: 21, cost: 2, names: ["Floramon", "Veggiemon", "Blossomon"], sprites: ["rookie/Floramon.gif", "champion/Veggiemon.gif", "ultimate/Blossomon.gif"], types: ["jungle"] },
  { id: 22, cost: 2, names: ["Gotsumon", "Icemon", "Meteormon"], sprites: ["rookie/Gotsumon.gif", "champion/Icemon.gif", "ultimate/Meteormon.gif"], types: ["metal"] },
  { id: 23, cost: 2, names: ["Dokunemon", "Snimon", "Kongoumon"], sprites: ["rookie/Dokunemon.gif", "champion/Snimon.gif", "ultimate/Kongoumon.gif"], types: ["jungle"] },
  { id: 24, cost: 2, names: ["Tentomon", "Kabuterimon", "AlturKabuterimonRed"], sprites: ["rookie/Tentomon.gif", "champion/Kabuterimon.gif", "ultimate/AlturKabuterimonRed.gif"], types: ["jungle", "wind"] },
  { id: 25, cost: 2, names: ["Kunemon", "Kuwagamon", "Okuwamon"], sprites: ["rookie/Kunemon.gif", "champion/Kuwagamon.gif", "ultimate/Okuwamon.gif"], types: ["jungle"] },
  { id: 26, cost: 2, names: ["Muchomon", "Kokatorimon", "Parrotmon"], sprites: ["rookie/Muchomon.gif", "champion/Kokatorimon.gif", "ultimate/Parrotmon.gif"], types: ["wind"] },
  { id: 27, cost: 2, names: ["Gomamon", "Ikkakumon", "Zudomon"], sprites: ["rookie/Gomamon.gif", "champion/Ikkakumon.gif", "ultimate/Zudomon.gif"], types: ["deep"] },
  { id: 28, cost: 3, names: ["Keramon", "Chrysalimon", "Infermon"], sprites: ["rookie/Keramon.gif", "champion/Chrysalimon.gif", "ultimate/Infermon.gif"], types: ["nightmare"] },
  { id: 29, cost: 3, names: ["Impmon", "Evilmon", "Pipismon"], sprites: ["rookie/Impmon.gif", "champion/Evilmon.gif", "ultimate/Pipismon.gif"], types: ["nightmare"] },
  { id: 30, cost: 3, names: ["Hagurumon", "Guadromon", "Andromon"], sprites: ["rookie/Hagurumon.gif", "champion/Guadromon.gif", "ultimate/Andromon.gif"], types: ["metal"] },
  { id: 31, cost: 3, names: ["Penmon", "Dolphmon", "Whamon"], sprites: ["rookie/Penmon.gif", "champion/Dolphmon.gif", "ultimate/Whamon.gif"], types: ["deep"] },
  { id: 32, cost: 3, names: ["Mushmon", "Woodmon", "Cherrymon"], sprites: ["rookie/Mushmon.gif", "champion/Woodmon.gif", "ultimate/Cherrymon.gif"], types: ["jungle", "nightmare"] },
  { id: 33, cost: 3, names: ["Shakomon", "Shellmon", "MoriShellmon"], sprites: ["rookie/Shakomon.gif", "champion/Shellmon.gif", "champion/MoriShellmon.gif"], types: ["deep"] },
  { id: 34, cost: 3, names: ["PicoDevimon", "Devidramon", "Cyberdramon"], sprites: ["rookie/PicoDevimon.gif", "champion/Devidramon.gif", "ultimate/Cyberdramon.gif"], types: ["nightmare", "roar"] },
  { id: 35, cost: 3, names: ["Ganimon", "Ebidramon", "Scorpiomon"], sprites: ["rookie/Ganimon.gif", "champion/Ebidramon.gif", "ultimate/Scorpiomon.gif"], types: ["deep"] },
  { id: 36, cost: 3, names: ["Candmon", "FlareLizardmon", "Volcamon"], sprites: ["rookie/Candmon.gif", "champion/FlareLizardmon.gif", "ultimate/Volcamon.gif"], types: ["roar", "nature"] },
  { id: 37, cost: 3, names: ["Otamamon", "Gekomon", "ShogunGekomon"], sprites: ["rookie/Otamamon.gif", "champion/Gekomon.gif", "ultimate/ShogunGekomon.gif"], types: ["deep"] },
  { id: 38, cost: 3, names: ["SnowGoblimon", "Frigimon", "Pandamon"], sprites: ["rookie/SnowGoblimon.gif", "champion/Frigimon.gif", "ultimate/Pandamon.gif"], types: ["nature"] },
  { id: 39, cost: 3, names: ["Numemon", "Raremon", "Garbagemon"], sprites: ["champion/Numemon.gif", "champion/Raremon.gif", "ultimate/Garbagemon.gif"], types: ["nightmare"] },
  { id: 40, cost: 3, names: ["Monodramon", "Airdramon", "Megadramon"], sprites: ["rookie/Monodramon.gif", "champion/Airdramon.gif", "ultimate/Megadramon.gif"], types: ["roar", "wind"] },
  { id: 41, cost: 3, names: ["Gizamon", "Gesomon", "Marinedevimon"], sprites: ["rookie/Gizamon.gif", "champion/Gesomon.gif", "ultimate/Marinedevimon.gif"], types: ["deep", "nightmare"] },
  { id: 42, cost: 4, names: ["Diatrymon", "Sinduramon", "Eaglemon"], sprites: ["champion/Diatrymon.gif", "ultimate/Sinduramon.gif", "mega/Eaglemon.gif"], types: ["wind"] },
  { id: 43, cost: 4, names: ["Sukamon", "Etemon", "MetalEtemon"], sprites: ["champion/Sukamon.gif", "ultimate/Etemon.gif", "mega/MetalEtemon.gif"], types: ["nightmare", "metal"] },
  { id: 44, cost: 4, names: ["Nanimon", "Mamemon", "MetalMamemon"], sprites: ["champion/Nanimon.gif", "ultimate/Mamemon.gif", "ultimate/MetalMamemon.gif"], types: ["metal"] },
  { id: 45, cost: 4, names: ["Ogremon", "Digitamamon", "Lampmon"], sprites: ["champion/Ogremon.gif", "ultimate/Digitamamon.gif", "mega/Lampmon.gif"], types: ["nightmare"] },
  { id: 46, cost: 4, names: ["Bakumon", "Mammothmon", "SkullMammon"], sprites: ["rookie/Bakumon.gif", "ultimate/Mammothmon.gif", "mega/SkullMammon.gif"], types: ["virus", "nature"] },
  { id: 47, cost: 4, names: ["Leomon", "GrappLeomon", "SaberLeomon"], sprites: ["champion/Leomon.gif", "ultimate/GrappLeomon.gif", "mega/SaberLeomon.gif"], types: ["nature"] },
  { id: 48, cost: 4, names: ["Gwappamon", "Shaujingmon", "JumboGamemon"], sprites: ["champion/Gwappamon.gif", "ultimate/Shaujingmon.gif", "mega/JumboGamemon.gif"], types: ["deep"] },
  { id: 49, cost: 4, names: ["Octomon", "Dragomon", "Neptunmon"], sprites: ["champion/Octomon.gif", "ultimate/Dragomon.gif", "mega/Neptunmon.gif"], types: ["deep", "nightmare"] },
  { id: 50, cost: 4, names: ["Geremon", "Vademon", "Ebemon"], sprites: ["champion/Geremon.gif", "ultimate/Vademon.gif", "mega/Ebemon.gif"], types: ["nightmare"] },
  { id: 51, cost: 4, names: ["Unimon", "Piximon", "Jijimon"], sprites: ["champion/Unimon.gif", "ultimate/Piximon.gif", "mega/Jijimon.gif"], types: ["virus", "wind"] },
  { id: 52, cost: 4, names: ["Tortomon", "Brachiomon", "Plesiomon"], sprites: ["champion/Tortomon.gif", "ultimate/Brachiomon.gif", "mega/Plesiomon.gif"], types: ["deep", "roar"] },
  { id: 53, cost: 4, names: ["Starmon", "SuperStarmon", "Ophanimon"], sprites: ["champion/Starmon.gif", "ultimate/SuperStarmon.gif", "mega/Ophanimon.gif"], types: ["virus"] },
  { id: 54, cost: 4, names: ["Tyranomon", "Triceramon", "Cannondramon"], sprites: ["champion/tyranomon.gif", "ultimate/Triceramon.gif", "mega/Cannondramon.gif"], types: ["roar"] },
  { id: 55, cost: 4, names: ["Thundermon", "Giromon", "Pukumon"], sprites: ["champion/Thundermon.gif", "ultimate/Giromon.gif", "mega/Pukumon.gif"], types: ["wind", "metal"] },
  { id: 56, cost: 5, names: ["Devimon", "Vamdemon", "VenomMyotismon"], sprites: ["champion/Devimon.gif", "ultimate/Vamdemon.gif", "mega/VenomMyotismon.gif"], types: ["nightmare"] },
  { id: 57, cost: 5, names: ["DarkTyrannomon", "SkullGreymon", "Machinedramon"], sprites: ["champion/DarkTyrannomon.gif", "ultimate/SkullGreymon.gif", "mega/Machinedramon.gif"], types: ["metal", "roar"] },
  { id: 58, cost: 5, names: ["Centarumon", "Vajramon", "Zanbamon"], sprites: ["champion/Centarumon.gif", "ultimate/Vajramon.gif", "mega/Zanbamon.gif"], types: ["virus"] },
  { id: 59, cost: 5, names: ["IceDevimon", "LadyDevimon", "Lilithmon"], sprites: ["champion/IceDevimon.gif", "ultimate/LadyDevimon.gif", "mega/Lilithmon.gif"], types: ["nightmare"] },
  { id: 60, cost: 5, names: ["Bakemon", "Phantomon", "Piedmon"], sprites: ["champion/Bakemon.gif", "ultimate/Phantomon.gif", "mega/Piedmon.gif"], types: ["nightmare"] },
  { id: 61, cost: 5, names: ["Deputymon", "Clockmon", "Puppetmon"], sprites: ["champion/Deputymon.gif", "champion/Clockmon.gif", "mega/Puppetmon.gif"], types: ["metal"] },
  { id: 62, cost: 5, names: ["Dokugumon", "Arachnemon", "Parasimon"], sprites: ["champion/Dokugumon.gif", "ultimate/Arachnemon.gif", "mega/Parasimon.gif"], types: ["jungle", "nightmare"] },
  { id: 63, cost: 5, names: ["Wizarmon", "Mummymon", "Pharaohmon"], sprites: ["champion/Wizarmon.gif", "ultimate/Mummymon.gif", "mega/Pharaohmon.gif"], types: ["nightmare"] },
  { id: 64, cost: 5, names: ["Mechanorimon", "Nanomon", "Armageddemon"], sprites: ["champion/Mechanorimon.gif", "ultimate/Nanomon.gif", "mega/Armageddemon.gif"], types: ["metal"] },
  { id: 65, cost: 5, names: ["Paildramon", "Imperialdramon", "ImperialdramonFighter"], sprites: ["ultimate/Paildramon.gif", "mega/Imperialdramon.gif", "mega/ImperialdramonFighter.gif"], types: ["roar", "virus"] },
];

export const ROSTER: PokemonDef[] = LINES.map((l) => ({ ...l, name: l.names[0] }));

export const DEF_BY_ID = new Map(ROSTER.map((d) => [d.id, d]));

export function formName(def: PokemonDef, star: number) {
  return def.names[Math.min(3, Math.max(1, star)) - 1];
}

export function spriteUrl(id: number, star = 1) {
  const d = DEF_BY_ID.get(id);
  return d ? `/sprites/${d.sprites[Math.min(3, Math.max(1, star)) - 1]}` : "";
}

const RANGED: PokeType[] = ["nightmare", "wind", "deep"];

export function abilityOf(def: PokemonDef): Ability {
  const t = def.types[0];
  if (t === "jungle") return "heal";
  if (t === "metal") return "shield";
  if (t === "roar" || t === "virus") return "blast";
  return "strike";
}

export type Role = "tank" | "fighter" | "caster" | "ranged" | "support";
export function roleOf(def: PokemonDef): Role {
  const ab = abilityOf(def);
  if (ab === "shield") return "tank";
  if (ab === "heal") return "support";
  if (RANGED.includes(def.types[0])) return ab === "blast" ? "caster" : "ranged";
  return ab === "blast" ? "caster" : "fighter";
}

export function baseStats(def: PokemonDef, star: number) {
  const mult = star === 1 ? 1 : star === 2 ? 1.8 : 3.24;
  const ranged = RANGED.includes(def.types[0]);
  const tanky = def.types[0] === "metal" || def.types[0] === "nature";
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
  roar: "Dragon's Roar",
  deep: "Deep Savers",
  jungle: "Jungle Troopers",
  wind: "Wind Guardians",
  nightmare: "Nightmare Soldiers",
  metal: "Metal Empire",
  virus: "Virus Busters",
  nature: "Nature Spirits",
};

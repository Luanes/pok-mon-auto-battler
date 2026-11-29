import { DEF_BY_ID } from "@/game/data";
import spriteMetrics from "./sprite-metrics.json";

type Metrics = {
  width: number;
  height: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
};
const metrics: Record<string, Metrics> = spriteMetrics;

// Relative creature sizes, independent of shop price and star-level scaling.
const STAGE_SIZE: Record<string, number> = {
  "in-training": 0.35,
  rookie: 0.5,
  champion: 0.75,
  ultimate: 0.94,
  mega: 1,
};

/** Forms that differ from the size of their evolution stage. */
const FORM_SIZE: Record<string, number> = {
  "champion/Greymon.gif": 0.86,
  "champion/Togemon.gif": 0.9,
  "in-training/Tokomon.gif": 0.3,
  "champion/Angemon.gif": 0.84,
  "in-training/Wanyamon.gif": 0.3,
  "rookie/Guilmon.gif": 0.63,
  "champion/Growlmon.gif": 0.78,
  "in-training/Chibomon.gif": 0.3,
  "champion/V-Dramon.gif": 0.85,
  "in-training/Gumymon.gif": 0.3,
  "in-training/Dorimon.gif": 0.3,
  "rookie/Dorumon.gif": 0.61,
  "in-training/Puttimon.gif": 0.3,
  "rookie/Plotmon.gif": 0.37,
  "champion/Tailmon.gif": 0.57,
  "in-training/Chocomon.gif": 0.3,
  "champion/Birdramon.gif": 0.88,
  "rookie/Hawkmon.gif": 0.51,
  "champion/Aquilamon.gif": 0.95,
  "ultimate/Silphymon.gif": 0.83,
  "rookie/Armademon.gif": 0.42,
  "rookie/Betamon.gif": 0.44,
  "rookie/Raramon.gif": 0.4,
  "rookie/Dokunemon.gif": 0.4,
  "champion/Snimon.gif": 0.86,
  "rookie/Tentomon.gif": 0.45,
  "champion/Kabuterimon.gif": 0.9,
  "rookie/Kunemon.gif": 0.4,
  "champion/Kuwagamon.gif": 0.85,
  "rookie/Muchomon.gif": 0.41,
  "champion/Kokatorimon.gif": 0.73,
  "rookie/Gomamon.gif": 0.4,
  "champion/Ikkakumon.gif": 0.9,
  "champion/Evilmon.gif": 0.58,
  "ultimate/Pipismon.gif": 0.76,
  "ultimate/Whamon.gif": 1.3,
  "ultimate/Cherrymon.gif": 1.1,
  "rookie/Shakomon.gif": 0.39,
  "rookie/PicoDevimon.gif": 0.48,
  "champion/Devidramon.gif": 0.91,
  "rookie/Candmon.gif": 0.41,
  "rookie/Otamamon.gif": 0.41,
  "champion/Gekomon.gif": 0.55,
  "ultimate/ShogunGekomon.gif": 1.14,
  "rookie/SnowGoblimon.gif": 0.46,
  "champion/Frigimon.gif": 0.87,
  "champion/Numemon.gif": 0.41,
  "champion/Raremon.gif": 0.68,
  "ultimate/Garbagemon.gif": 0.67,
  "champion/Airdramon.gif": 0.9,
  "rookie/Gizamon.gif": 0.39,
  "champion/Gesomon.gif": 0.98,
  "champion/Diatrymon.gif": 0.88,
  "champion/Sukamon.gif": 0.52,
  "ultimate/Etemon.gif": 0.76,
  "champion/Nanimon.gif": 0.4,
  "ultimate/Mamemon.gif": 0.44,
  "ultimate/MetalMamemon.gif": 0.55,
  "champion/Ogremon.gif": 0.87,
  "ultimate/Digitamamon.gif": 0.45,
  "rookie/Bakumon.gif": 0.43,
  "ultimate/Mammothmon.gif": 1.08,
  "mega/SkullMammon.gif": 1.08,
  "champion/Leomon.gif": 0.79,
  "champion/Gwappamon.gif": 0.62,
  "champion/Octomon.gif": 0.9,
  "ultimate/Dragomon.gif": 0.98,
  "mega/Neptunmon.gif": 1.14,
  "champion/Geremon.gif": 0.45,
  "ultimate/Vademon.gif": 0.72,
  "mega/Ebemon.gif": 0.81,
  "champion/Unimon.gif": 0.86,
  "ultimate/Piximon.gif": 0.44,
  "mega/Jijimon.gif": 0.5,
  "champion/Starmon.gif": 0.58,
  "ultimate/SuperStarmon.gif": 0.68,
  "champion/tyranomon.gif": 0.88,
  "ultimate/Triceramon.gif": 1.09,
  "mega/Cannondramon.gif": 1.18,
  "champion/Thundermon.gif": 0.46,
  "ultimate/Giromon.gif": 0.53,
  "mega/Pukumon.gif": 0.72,
  "champion/Devimon.gif": 1.16,
  "ultimate/Vamdemon.gif": 0.9,
  "mega/VenomMyotismon.gif": 1.36,
  "champion/DarkTyrannomon.gif": 1.01,
  "ultimate/SkullGreymon.gif": 1.4,
  "mega/Machinedramon.gif": 1.15,
  "champion/Centarumon.gif": 0.89,
  "ultimate/Vajramon.gif": 1.06,
  "champion/IceDevimon.gif": 0.98,
  "ultimate/LadyDevimon.gif": 1.11,
  "mega/Lilithmon.gif": 1.16,
  "champion/Bakemon.gif": 0.51,
  "ultimate/Phantomon.gif": 0.62,
  "mega/Piedmon.gif": 0.87,
  "champion/Deputymon.gif": 0.59,
  "champion/Clockmon.gif": 0.93,
  "mega/Puppetmon.gif": 0.87,
  "champion/Dokugumon.gif": 0.97,
  "ultimate/Arachnemon.gif": 1.02,
  "mega/Parasimon.gif": 1.08,
  "champion/Wizarmon.gif": 0.66,
  "ultimate/Mummymon.gif": 0.86,
  "ultimate/Nanomon.gif": 0.62,
  "mega/Armageddemon.gif": 1.27,
  "ultimate/Paildramon.gif": 1.06,
  "mega/Imperialdramon.gif": 1.24,
};

function relativeSize(path: string) {
  return FORM_SIZE[path] ?? STAGE_SIZE[path.split("/")[0]] ?? 0.75;
}

/** Normalize transparent padding while keeping the same fixed interaction frame. */
export function spriteGeometry(id: number, star: number, frameSize: number) {
  const def = DEF_BY_ID.get(id);
  const index = Math.min(3, Math.max(1, star)) - 1;
  const path = def?.sprites[index] ?? "";
  const bounds = metrics[path];
  if (!bounds) return { width: frameSize, height: frameSize, left: 0, top: 0 };
  const visibleWidth = bounds.right - bounds.left;
  const visibleHeight = bounds.bottom - bounds.top;
  const scale = (frameSize * relativeSize(path)) / Math.max(visibleWidth, visibleHeight, 1);
  return {
    width: bounds.width * scale,
    height: bounds.height * scale,
    left: (frameSize - visibleWidth * scale) / 2 - bounds.left * scale,
    top: frameSize - bounds.bottom * scale,
  };
}

/** The opaque creature inside a sprite frame. The frame's empty padding is not part of the target. */
export function spriteHitBox(id: number, star: number, frameSize: number, flip = false) {
  const def = DEF_BY_ID.get(id);
  const index = Math.min(3, Math.max(1, star)) - 1;
  const bounds = metrics[def?.sprites[index] ?? ""];
  const geom = spriteGeometry(id, star, frameSize);
  if (!bounds) return { left: 0, top: 0, width: frameSize, height: frameSize };
  const scale = geom.width / bounds.width;
  const box = {
    left: geom.left + bounds.left * scale,
    top: geom.top + bounds.top * scale,
    width: (bounds.right - bounds.left) * scale,
    height: (bounds.bottom - bounds.top) * scale,
  };
  // Enemy sprites flip around the image center, so the target has to follow that mirror.
  if (!flip) return box;
  const center = geom.left + geom.width / 2;
  return { ...box, left: 2 * center - box.left - box.width };
}

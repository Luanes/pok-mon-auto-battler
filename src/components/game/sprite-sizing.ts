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
  "in-training": 0.44,
  rookie: 0.62,
  champion: 0.86,
  ultimate: 0.94,
  mega: 1,
};
const SMALL_FORMS: Record<string, number> = {
  Tailmon: 0.6,
  Numemon: 0.62,
  Sukamon: 0.62,
  Geremon: 0.62,
  Nanimon: 0.64,
  Bakemon: 0.68,
  Mamemon: 0.5,
  MetalMamemon: 0.55,
  Piximon: 0.48,
  Nanomon: 0.58,
  Thundermon: 0.58,
};

/** Normalize transparent padding while keeping the same fixed interaction frame. */
export function spriteGeometry(id: number, star: number, frameSize: number) {
  const def = DEF_BY_ID.get(id);
  const index = Math.min(3, Math.max(1, star)) - 1;
  const path = def?.sprites[index] ?? "";
  const bounds = metrics[path];
  if (!bounds) return { width: frameSize, height: frameSize, left: 0, top: 0 };
  const name = def?.names[index] ?? "";
  const relativeSize = SMALL_FORMS[name] ?? STAGE_SIZE[path.split("/")[0]] ?? 0.86;
  const visibleWidth = bounds.right - bounds.left;
  const visibleHeight = bounds.bottom - bounds.top;
  const scale = (frameSize * relativeSize) / Math.max(visibleWidth, visibleHeight, 1);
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

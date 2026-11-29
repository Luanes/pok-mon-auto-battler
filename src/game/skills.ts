import type { Move } from "./moves";

export interface SkillUnit {
  uid: string;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
}
function point(u: SkillUnit) {
  return { x: u.col + (u.row & 1) * 0.5, y: (u.row * Math.sqrt(3)) / 2 };
}
function distance(a: SkillUnit, b: SkillUnit) {
  const cube = (u: SkillUnit) => {
    const x = u.col - (u.row - (u.row & 1)) / 2;
    return [x, -x - u.row, u.row];
  };
  const ac = cube(a),
    bc = cube(b);
  return Math.max(...ac.map((v, i) => Math.abs(v - bc[i])));
}
const byUid = <T extends SkillUnit>(a: T, b: T) => a.uid.localeCompare(b.uid);
const nearest = <T extends SkillUnit>(origin: T, list: T[]) =>
  [...list].sort((a, b) => distance(origin, a) - distance(origin, b) || byUid(a, b));

/** One empty hex closer to the destination, if the grid has one. Order is stable for replay. */
export function pullHex(
  unit: SkillUnit,
  dest: SkillUnit,
  rows: number,
  cols: number,
  occupied: (row: number, col: number) => boolean,
) {
  const current = distance(unit, dest);
  const options: { row: number; col: number }[] = [];
  for (let row = unit.row - 1; row <= unit.row + 1; row++) {
    for (let col = unit.col - 1; col <= unit.col + 1; col++) {
      if (row < 0 || row >= rows || col < 0 || col >= cols) continue;
      const step = { uid: "", row, col, hp: 1, maxHp: 1 };
      if (distance(unit, step) !== 1 || occupied(row, col)) continue;
      if (distance(step, dest) < current) options.push({ row, col });
    }
  }
  options.sort(
    (a, b) =>
      distance({ ...unit, ...a }, dest) - distance({ ...unit, ...b }, dest) ||
      a.row - b.row ||
      a.col - b.col,
  );
  return options[0] ?? null;
}

/** Select actual recipients once; the replay renders exactly these same recipients. */
export function skillTargets<T extends SkillUnit>(
  move: Move,
  caster: T,
  target: T,
  enemies: T[],
  _allies: T[],
): T[] {
  if (move.pattern === "aura") return [caster];
  if (move.pattern === "barrage" || move.pattern === "wave" || move.pattern === "nova")
    return nearest(caster, enemies).slice(0, move.targets);
  if (move.pattern === "chain") {
    const result = [target];
    while (result.length < move.targets) {
      const last = result[result.length - 1];
      const next = nearest(
        last,
        enemies.filter((e) => !result.includes(e)),
      )[0];
      if (!next) break;
      result.push(next);
    }
    return result;
  }
  if (
    move.pattern === "geyser" ||
    move.pattern === "slam" ||
    move.pattern === "smite" ||
    move.pattern === "rain" ||
    move.pattern === "cloud" ||
    move.pattern === "rift"
  ) {
    return nearest(
      target,
      enemies.filter((e) => distance(target, e) <= move.radius),
    );
  }
  if (
    move.pattern === "pierce" ||
    move.pattern === "beam" ||
    move.pattern === "fissure" ||
    move.pattern === "cone"
  ) {
    const a = point(caster),
      b = point(target),
      dx = b.x - a.x,
      dy = b.y - a.y,
      length = Math.hypot(dx, dy) || 1;
    return nearest(
      caster,
      enemies.filter((e) => {
        if (e === target) return true;
        const p = point(e),
          x = p.x - a.x,
          y = p.y - a.y;
        const along = (x * dx + y * dy) / length,
          across = Math.abs(x * dy - y * dx) / length;
        if (along <= 0) return false;
        return move.pattern === "cone"
          ? Math.atan2(across, along) <= move.spread + 0.05
          : across <= move.lane;
      }),
    );
  }
  return [target];
}

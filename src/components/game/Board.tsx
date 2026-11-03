import { useRef, useState, type Dispatch } from "react";
import { DEF_BY_ID, type PokeType } from "@/game/data";
import { moveOf } from "@/game/moves";
import { GRID_ROWS, type CombatResult } from "@/game/combat";
import { BOARD_COLS, BOARD_ROWS } from "@/game/rules";
import type { Action, GameState, Loc } from "@/game/state";
import { cn } from "@/lib/utils";
import { Bar, Sprite, Stars } from "./bits";
import { startUnitDrag } from "./drag";

const W = 84;
const ROW_STEP = 64;
const H = 80;
const FX_WINDOW = 14;

function pos(row: number, col: number) {
  return { left: col * W + (row % 2 ? W / 2 : 0), top: row * ROW_STEP };
}

export function readShop(e: React.DragEvent): number | null {
  try {
    const v = JSON.parse(e.dataTransfer.getData("text/plain"));
    return typeof v?.shop === "number" ? v.shop : null;
  } catch {
    return null;
  }
}

export function readLoc(e: React.DragEvent): Loc | null {
  try {
    const v = JSON.parse(e.dataTransfer.getData("text/plain"));
    return v && "zone" in v ? (v as Loc) : null;
  } catch {
    return null;
  }
}

interface Props {
  state: GameState;
  dispatch: Dispatch<Action>;
  combat: CombatResult | null;
  frame: number;
  highlightField: PokeType | null;
  onInspect: (defId: number, star: 1 | 2 | 3, loc: Loc | null) => void;
}

export function Board({ state, dispatch, combat, frame, onInspect, highlightField }: Props) {
  const [over, setOver] = useState<string | null>(null);
  const plane = useRef<HTMLDivElement>(null);
  const planning = state.phase === "planning";

  // Measure the projected tiles in screen space, not the unrotated board coordinates.
  const dropTarget = (event: React.DragEvent): Loc | null => {
    if (!planning) return null;
    const unit = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-board-unit]") : null;
    if (unit?.dataset["boardUnit"]) {
      const [row, col] = unit.dataset["boardUnit"].split(",").map(Number);
      return { zone: "board", row, col };
    }
    let nearest: Loc | null = null;
    let distance = 2.25;
    plane.current?.querySelectorAll<HTMLElement>("[data-drop-cell]").forEach((cell) => {
      const rect = cell.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const dy = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      const score = dx * dx + dy * dy;
      if (score < distance && cell.dataset["dropCell"]) {
        const [row, col] = cell.dataset["dropCell"].split(",").map(Number);
        nearest = { zone: "board", row, col };
        distance = score;
      }
    });
    return nearest;
  };

  const cells = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const mine = r >= BOARD_ROWS;
      const key = `${r},${c}`;
      const p = pos(r, c);
      cells.push(
        <div
          key={key}
          data-drop-cell={mine ? `${r - BOARD_ROWS},${c}` : undefined}
          className={cn(
            "hex absolute transition-colors",
            mine ? "bg-tile/70" : "bg-tile-enemy/60",
            over === key && "bg-accent/70",
            over === key && "board-drop-target",
          )}
          style={{ ...p, width: W - 4, height: H }}
        />,
      );
    }
  }

  type Shown = { uid: string; defId: number; star: number; row: number; col: number; hp?: number; maxHp?: number; mana?: number; maxMana?: number; shield?: number; enemy: boolean; alive: boolean };
  let shown: Shown[] = [];
  const hits = new Set<string>();
  const casts = new Map<string, string>();
  type FxItem = { key: string; fx: string; ability: string; name: string; x: number; y: number; dx: number; dy: number; ax?: number | undefined; ay?: number | undefined };
  const fxs: FxItem[] = [];
  const lunges = new Map<string, { x: number; y: number }>();
  type Shot = { key: string; fx: string; x: number; y: number; dx: number; dy: number };
  const shots: Shot[] = [];
  if (combat) {
    const last = Math.max(0, combat.frames.length - 1);
    const fNow = Math.min(frame, last);
    const f = combat.frames[fNow] ?? [];
    const meta = new Map(combat.units.map((u) => [u.uid, u]));
    shown = f.map((u) => {
      const m = meta.get(u.uid);
      return { ...u, defId: m?.defId ?? 0, star: m?.star ?? 1, enemy: m?.side === 1 };
    });
    for (const ev of combat.events[fNow] ?? []) {
      if (ev.to) hits.add(ev.to);
      if (ev.kind === "cast") casts.set(ev.from, moveOf(meta.get(ev.from)!.defId).fx);
    }
    const center = (r: number, c: number) => {
      const p = pos(r, c);
      return { x: p.left + (W - 4) / 2, y: p.top + H / 2 };
    };
    for (let fi = Math.max(0, fNow - FX_WINDOW); fi <= fNow; fi++) {
      const fr = combat.frames[fi] ?? [];
      const at = new Map(fr.map((u) => [u.uid, u]));
      for (const ev of combat.events[fi] ?? []) {
        if (ev.kind === "attack" && ev.to && fNow - fi <= 5) {
          const src = at.get(ev.from);
          const tu = at.get(ev.to);
          if (src && tu) {
            const a = center(src.row, src.col);
            const b = center(tu.row, tu.col);
            const dx = b.x - a.x, dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d > W * 1.5) {
              shots.push({ key: `a${fi}-${ev.from}`, fx: moveOf(meta.get(ev.from)?.defId ?? 1).fx, x: a.x, y: a.y, dx, dy });
            } else if (fNow - fi <= 1) {
              const k = fNow === fi ? 18 : 8;
              lunges.set(ev.from, { x: (dx / d) * k, y: (dy / d) * k });
            }
          }
        }
        if (ev.kind !== "cast") continue;
        const src = at.get(ev.from);
        if (!src) continue;
        const mv = moveOf(meta.get(ev.from)!.defId);
        const a = center(src.row, src.col);
        const tu = ev.to ? at.get(ev.to) : null;
        const b = tu ? center(tu.row, tu.col) : a;
        const al = ev.ally ? at.get(ev.ally) : null;
        const c = al ? center(al.row, al.col) : null;
        fxs.push({ key: `${fi}-${ev.from}`, fx: mv.fx, ability: ev.ability, name: mv.name, x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y, ax: c ? c.x - a.x : undefined, ay: c ? c.y - a.y : undefined });
      }
    }
  } else {
    shown = state.board.map((u) => ({ ...u, row: u.row + BOARD_ROWS, enemy: false, alive: true }));
  }

  return (
    <div className="board-stage flex justify-center pt-4"
      onDragOver={(e) => {
        const to = dropTarget(e);
        if (to?.zone === "board") {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          setOver(`${to.row + BOARD_ROWS},${to.col}`);
        } else setOver(null);
      }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null); }}
      onDrop={(e) => {
        e.preventDefault();
        const to = dropTarget(e);
        const from = readLoc(e);
        setOver(null);
        const shopIndex = readShop(e);
        if (shopIndex != null && to) dispatch({ type: "BUY", index: shopIndex, to });
        else if (from && to) dispatch({ type: "MOVE", from, to });
      }}
      onDragEnd={() => setOver(null)}
    >
      <div
        ref={plane}
        className="board-plane"
        style={{ width: BOARD_COLS * W + W / 2, height: (GRID_ROWS - 1) * ROW_STEP + H }}
      >
        {cells}
        {shown.map((u) => {
          const p = pos(u.row, u.col);
          const def = DEF_BY_ID.get(u.defId);
          if (!def) return null;
          const highlighted = !u.enemy && Boolean(highlightField && def.types.includes(highlightField));
          const lunge = lunges.get(u.uid);
          const size = 58 + u.star * 8;
          return (
            <div
              key={u.uid}
              className={cn("unit-stand", !u.alive && "opacity-0 transition-opacity duration-500")}
              style={{
                left: p.left, top: p.top, width: W - 4, height: H,
                translate: lunge ? `${lunge.x}px ${lunge.y}px` : undefined,
              }}
            >
              <div
                data-board-unit={planning && !u.enemy ? `${u.row - BOARD_ROWS},${u.col}` : undefined}
                data-highlighted={highlighted}
                className={cn("owned-unit unit-upright absolute inset-x-0 bottom-1/3 flex cursor-pointer flex-col items-center", planning && "cursor-grab", highlighted && "field-unit-highlight")}
                draggable={planning}
                onDragStart={(e) => startUnitDrag(e, { zone: "board", row: u.row - BOARD_ROWS, col: u.col })}
                title={`${def.names[u.star - 1]} ★${u.star}`}
                onClick={() => onInspect(u.defId, u.star as 1 | 2 | 3, combat ? null : { zone: "board", row: u.row - BOARD_ROWS, col: u.col })}
              >
                <Stars n={u.star} />
                {u.hp != null && (
                  <div className="mb-0.5 w-14 space-y-px">
                    <Bar value={u.hp + (u.shield ?? 0)} max={u.maxHp!} className={u.enemy ? "bg-hp-enemy" : "bg-hp"} />
                    <Bar value={u.mana!} max={u.maxMana!} className="bg-mana" />
                  </div>
                )}
                <div className={cn("relative", hits.has(u.uid) && "hit")}>
                  <Sprite id={u.defId} star={u.star} size={size} className={u.enemy ? "-scale-x-100" : ""} />
                  {casts.has(u.uid) && (
                    <div key={frame} className={cn("cast-ring absolute inset-0 rounded-full", `fx-${casts.get(u.uid)}`)} />
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {shots.map((sh) => (
          <div
            key={sh.key}
            className={cn("fx-root", `fx-${sh.fx}`)}
            style={{ left: sh.x, top: sh.y, ["--dx" as string]: `${sh.dx}px`, ["--dy" as string]: `${sh.dy}px` }}
          >
            <span className="shot-travel"><span className="shot" /><span className="shot shot-trail" /></span>
            <span className="shot-pop" style={{ left: sh.dx, top: sh.dy }} />
          </div>
        ))}
        {fxs.map((f) => (
          <div
            key={f.key}
            className={cn("fx-root", `fx-${f.fx}`, `ab-${f.ability}`)}
            style={{ left: f.x, top: f.y, ["--dx" as string]: `${f.dx}px`, ["--dy" as string]: `${f.dy}px` }}
          >
            {f.ability === "shield" ? (
              <>
                <span className="fx-dome" />
                <ElementImpact fx={f.fx} x={0} y={0} />
              </>
            ) : (
              <>
                <ElementTravel fx={f.fx} dx={f.dx} dy={f.dy} />
                <span className="fx-burst" style={{ left: f.dx, top: f.dy }} />
                <ElementImpact fx={f.fx} x={f.dx} y={f.dy} big={f.ability === "blast"} />
              </>
            )}
            {f.ax != null && <span className="fx-heal" style={{ left: f.ax, top: f.ay }} />}
            <span className="fx-label font-display">{f.name}!</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Element-specific special move visuals (presentation only) ---------- */
const PARTS: Record<string, number> = {
  fire: 14, ice: 10, thunder: 8, water: 12, leaf: 9, dark: 10, holy: 10, steel: 3, wind: 3, poison: 10, beam: 8,
};

function ElementImpact({ fx, x, y, big }: { fx: string; x: number; y: number; big?: boolean }) {
  const n = Math.round((PARTS[fx] ?? 8) * (big ? 1.5 : 1));
  return (
    <span className={cn("fx-impact", `imp-${fx}`, big && "imp-big")} style={{ left: x, top: y }}>
      <span className="imp-up">
        {fx === "holy" && <i className="holy-pillar" />}
        {fx === "dark" && <i className="dark-void" />}
        {(fx === "water" || fx === "wind") && <i className="imp-ring" />}
        {Array.from({ length: n }).map((_, i) => {
          const a = (i / n) * 360 + ((i * 47) % 30);
          const r = 22 + ((i * 37) % 28);
          return (
            <i
              key={i}
              className="p"
              style={{
                ["--a" as string]: `${a}deg`,
                ["--r" as string]: `${r * (big ? 1.5 : 1)}px`,
                ["--d" as string]: `${(i % 5) * 0.04}s`,
                ["--s" as string]: `${0.7 + ((i * 13) % 7) / 10}`,
                ["--x" as string]: `${((i * 29) % 50) - 25}px`,
              }}
            />
          );
        })}
      </span>
    </span>
  );
}

function ElementTravel({ fx, dx, dy }: { fx: string; dx: number; dy: number }) {
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (fx === "beam" || fx === "thunder" || fx === "holy") {
    const pts = Array.from({ length: 9 }, (_, i) => `${(i / 8) * len},${i === 0 || i === 8 ? 15 : 15 + (i % 2 ? -11 : 11)}`).join(" ");
    return (
      <span className="fx-line" style={{ width: len, transform: `rotate(${ang}deg) translateZ(34px)` }}>
        {fx === "thunder" ? (
          <svg width={len} height={30} className="bolt">
            <polyline points={pts} />
          </svg>
        ) : (
          <i className={cn("beam", fx === "holy" && "beam-holy")} />
        )}
      </span>
    );
  }
  return (
    <span className="fx-travel">
      <span className={cn("fx-orb", `orb-${fx}`)} />
      {fx === "fire" && <span className="fx-orb orb-fire orb-trail" />}
    </span>
  );
}

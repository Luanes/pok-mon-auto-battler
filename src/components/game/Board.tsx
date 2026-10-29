import { useState, type Dispatch } from "react";
import { DEF_BY_ID } from "@/game/data";
import { moveOf } from "@/game/moves";
import { GRID_ROWS, type CombatResult } from "@/game/combat";
import { BOARD_COLS, BOARD_ROWS } from "@/game/rules";
import type { Action, GameState, Loc } from "@/game/state";
import { cn } from "@/lib/utils";
import { Bar, Sprite, Stars } from "./bits";

const W = 84;
const ROW_STEP = 64;
const H = 80;
const FX_WINDOW = 14;

function pos(row: number, col: number) {
  return { left: col * W + (row % 2 ? W / 2 : 0), top: row * ROW_STEP };
}

export function readLoc(e: React.DragEvent): Loc | null {
  try {
    return JSON.parse(e.dataTransfer.getData("text/plain")) as Loc;
  } catch {
    return null;
  }
}

interface Props {
  state: GameState;
  dispatch: Dispatch<Action>;
  combat: CombatResult | null;
  frame: number;
  onInspect: (defId: number, star: 1 | 2 | 3, loc: Loc | null) => void;
}

export function Board({ state, dispatch, combat, frame, onInspect }: Props) {
  const [over, setOver] = useState<string | null>(null);
  const planning = state.phase === "planning";

  const cells = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const mine = r >= BOARD_ROWS;
      const key = `${r},${c}`;
      const p = pos(r, c);
      cells.push(
        <div
          key={key}
          className={cn(
            "hex absolute transition-colors",
            mine ? "bg-tile/70" : "bg-tile-enemy/60",
            over === key && "bg-accent/70",
          )}
          style={{ ...p, width: W - 4, height: H }}
          onDragOver={(e) => {
            if (!mine || !planning) return;
            e.preventDefault();
            setOver(key);
          }}
          onDragLeave={() => setOver((o) => (o === key ? null : o))}
          onDrop={(e) => {
            setOver(null);
            const from = readLoc(e);
            if (from && mine) dispatch({ type: "MOVE", from, to: { zone: "board", row: r - BOARD_ROWS, col: c } });
          }}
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
    <div className="board-stage flex justify-center pt-4">
      <div
        className="board-plane"
        style={{ width: BOARD_COLS * W + W / 2, height: (GRID_ROWS - 1) * ROW_STEP + H }}
      >
        {cells}
        {shown.map((u) => {
          const p = pos(u.row, u.col);
          const def = DEF_BY_ID.get(u.defId)!;
          const size = 58 + u.star * 8;
          return (
            <div
              key={u.uid}
              className={cn("unit-stand", !u.alive && "opacity-0 transition-opacity duration-500")}
              style={{ left: p.left, top: p.top, width: W - 4, height: H }}
            >
              <div
                className={cn("unit-upright absolute inset-x-0 bottom-1/3 flex cursor-pointer flex-col items-center", planning && "cursor-grab")}
                draggable={planning}
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", JSON.stringify({ zone: "board", row: u.row - BOARD_ROWS, col: u.col }))
                }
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
        {fxs.map((f) => (
          <div
            key={f.key}
            className={cn("fx-root", `fx-${f.fx}`, `ab-${f.ability}`)}
            style={{ left: f.x, top: f.y, ["--dx" as string]: `${f.dx}px`, ["--dy" as string]: `${f.dy}px` }}
          >
            {f.ability === "shield" ? (
              <span className="fx-dome" />
            ) : (
              <>
                <span className="fx-travel"><span className="fx-orb" /></span>
                <span className="fx-burst" style={{ left: f.dx, top: f.dy }} />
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

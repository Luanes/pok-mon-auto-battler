import { useLayoutEffect, useRef, useState, type Dispatch } from "react";
import { DEF_BY_ID, type PokeType } from "@/game/data";
import { GRID_ROWS, toGrid, type CombatResult } from "@/game/combat";
import { missionBoard } from "@/game/missions";
import { BOARD_COLS, BOARD_ROWS } from "@/game/rules";
import type { Action, GameState, Loc } from "@/game/state";
import { cn } from "@/lib/utils";
import { Bar, Sprite } from "./bits";
import { spriteHitBox } from "./sprite-sizing";
import { startUnitDrag } from "./drag";
import { UnitCard } from "./UnitCard";
import { SpellLayer } from "./SpellLayer";
import { useImpactHold } from "./impact-hold";

const NAT_W = 90;
const NAT_ROW = 69;
const NAT_H = 86;
/** Sprite frame at full scale, kept in proportion with the tile. */
const SPRITE_FRAME = 88;
/** Share of the upright grid that the 46° tilt lifts above or below the visible field. */
const TILT_TOP = 0.22;
const TILT_BOTTOM = 0.08;
/** Extra downward shift so the tilted board sits in the middle of the play area. */
const BOARD_DROP = 56;

function pos(row: number, col: number, w: number, rowStep: number) {
  return { left: col * w + (row % 2 ? w / 2 : 0), top: row * rowStep };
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
  highlightLine: number | null;
  onHighlightLine: (id: number | null) => void;
}

export function Board({
  state,
  dispatch,
  combat,
  frame,
  highlightField,
  highlightLine,
  onHighlightLine,
}: Props) {
  const [over, setOver] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const plane = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const planning = state.phase === "planning";
  const w = NAT_W * scale;
  const rowStep = NAT_ROW * scale;
  const h = NAT_H * scale;
  const planeW = BOARD_COLS * w + w / 2;
  const planeH = (GRID_ROWS - 1) * rowStep + h;

  useLayoutEffect(() => {
    const el = slot.current;
    if (!el) return;
    const fit = () => {
      const rect = el.getBoundingClientRect();
      const natW = BOARD_COLS * NAT_W + NAT_W / 2;
      const natH = (GRID_ROWS - 1) * NAT_ROW + NAT_H;
      const visualH = natH * (1 - TILT_TOP - TILT_BOTTOM) + 36 + BOARD_DROP;
      const next = Math.min(rect.width / natW, rect.height / visualH);
      const clamped = Math.max(0.42, Math.min(next || 1, 1));
      setScale((prev) => (Math.abs(prev - clamped) < 0.008 ? prev : clamped));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Measure the projected tiles in screen space, not the unrotated board coordinates.
  const dropTarget = (event: React.DragEvent): Loc | null => {
    if (!planning) return null;
    const unit =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-board-unit]")
        : null;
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

  const previewSquad =
    planning && state.mode === "mission" && state.missionId
      ? missionBoard(state.missionId, state.missionStage, state.missionStar).map((unit) => ({
          ...unit,
          ...toGrid(1, unit.row, unit.col),
        }))
      : [];
  const cells = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const mine = r >= BOARD_ROWS;
      const key = `${r},${c}`;
      const p = pos(r, c, w, rowStep);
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
          style={{ ...p, width: w - 4, height: h }}
        />,
      );
    }
  }

  type Shown = {
    uid: string;
    defId: number;
    star: number;
    row: number;
    col: number;
    hp?: number;
    maxHp?: number;
    mana?: number;
    maxMana?: number;
    shield?: number;
    stunned?: boolean;
    poisoned?: boolean;
    enemy: boolean;
    alive: boolean;
    struck?: boolean;
    /** Planning preview of the mission squad. Same tiles the fight will use. */
    preview?: boolean;
  };
  const impact = useImpactHold();
  let shown: Shown[] = [];
  if (combat) {
    const last = Math.max(0, combat.frames.length - 1);
    const fNow = Math.min(frame, last);
    const f = combat.frames[fNow] ?? [];
    const meta = new Map(combat.units.map((u) => [u.uid, u]));
    shown = f.map((u) => {
      const m = meta.get(u.uid);
      const presented = impact?.present(u) ?? {
        hp: u.hp,
        shield: u.shield,
        alive: u.alive,
        struck: false,
      };
      return {
        ...u,
        hp: presented.hp,
        shield: presented.shield,
        alive: presented.alive,
        struck: presented.struck,
        defId: m?.defId ?? 0,
        star: m?.star ?? 1,
        enemy: m?.side === 1,
      };
    });
  } else {
    shown = state.board.map((u) => ({ ...u, row: u.row + BOARD_ROWS, enemy: false, alive: true }));
    for (const unit of previewSquad) {
      shown.push({ ...unit, enemy: true, alive: true, preview: true });
    }
  }

  return (
    <div
      ref={slot}
      data-sprite-frame={Math.round(SPRITE_FRAME * scale)}
      className="relative min-h-0 w-full flex-1"
    >
      <div
        className="board-stage absolute left-1/2"
        style={{
          width: planeW,
          top: -(planeH * TILT_TOP) + BOARD_DROP * scale,
          transform: "translateX(-50%)",
        }}
        onDragOver={(e) => {
          const to = dropTarget(e);
          if (to?.zone === "board") {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setOver(`${to.row + BOARD_ROWS},${to.col}`);
          } else setOver(null);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
        }}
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
        <div ref={plane} className="board-plane" style={{ width: planeW, height: planeH }}>
          {cells}
          {[...shown]
            .sort((a, b) => a.row - b.row || a.col - b.col)
            .map((u) => {
              const p = pos(u.row, u.col, w, rowStep);
              const def = DEF_BY_ID.get(u.defId);
              if (!def) return null;
              const highlighted =
                !u.enemy && Boolean(highlightField && def.types.includes(highlightField));
              const lineLit = !u.enemy && !u.preview && highlightLine === u.defId;
              const size = Math.round(SPRITE_FRAME * scale);
              const hit = spriteHitBox(u.defId, u.star, size, u.enemy);
              const local = { zone: "board" as const, row: u.row - BOARD_ROWS, col: u.col };
              return (
                <div
                  key={u.uid}
                  className={cn(
                    "unit-stand",
                    !u.alive && "opacity-0 transition-opacity duration-500",
                  )}
                  style={{ left: p.left, top: p.top, width: w - 4, height: h, zIndex: u.row }}
                >
                  <div
                    data-highlighted={highlighted || lineLit}
                    className={cn(
                      "owned-unit unit-upright absolute inset-x-0 bottom-1/3 flex flex-col items-center",
                      (highlighted || lineLit) && "field-unit-highlight",
                    )}
                  >
                    <div
                      className={cn(
                        "spell-motion flex flex-col items-center",
                        u.preview && "mission-ghost",
                      )}
                      data-spell-actor={u.uid}
                    >
                      {u.hp != null && (
                        <div className="mb-0.5 w-14 space-y-px">
                          <Bar
                            value={u.hp + (u.shield ?? 0)}
                            max={u.maxHp ?? 1}
                            className={u.enemy ? "bg-hp-enemy" : "bg-hp"}
                          />
                          <Bar value={u.mana ?? 0} max={u.maxMana ?? 1} className="bg-mana" />
                        </div>
                      )}
                      <div
                        className={cn(
                          "relative",
                          u.struck && "hit",
                          u.stunned && "unit-frozen",
                          u.poisoned && "unit-poisoned",
                        )}
                      >
                        <Sprite
                          id={u.defId}
                          star={u.star}
                          size={size}
                          className={u.enemy ? "-scale-x-100" : ""}
                        />
                        {u.preview ? null : (
                          <UnitCard
                            defId={u.defId}
                            star={u.star as 1 | 2 | 3}
                            onSell={
                              planning && !u.enemy
                                ? () => dispatch({ type: "SELL", from: local })
                                : undefined
                            }
                          >
                            <div
                              tabIndex={u.alive ? 0 : undefined}
                              data-board-unit={
                                planning && !u.enemy ? `${local.row},${local.col}` : undefined
                              }
                              aria-label={def.names[u.star - 1]}
                              className={cn(
                                "unit-hit absolute",
                                planning && u.alive && "cursor-grab",
                              )}
                              style={{
                                left: hit.left - 3,
                                top: hit.top - 3,
                                width: hit.width + 6,
                                height: hit.height + 6,
                                pointerEvents: u.alive ? "auto" : "none",
                              }}
                              draggable={planning && u.alive}
                              onPointerEnter={u.enemy ? undefined : () => onHighlightLine(u.defId)}
                              onPointerLeave={u.enemy ? undefined : () => onHighlightLine(null)}
                              onDragStart={(e) =>
                                startUnitDrag(e, local, { id: u.defId, star: u.star })
                              }
                            />
                          </UnitCard>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
        <SpellLayer combat={combat} frame={frame} />
      </div>
    </div>
  );
}

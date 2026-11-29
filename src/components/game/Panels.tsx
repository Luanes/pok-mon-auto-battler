import { useRef, useState, type Dispatch } from "react";
import { Coins, Flame, Lock, LockOpen, RefreshCw, Snowflake, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEF_BY_ID, type PokeType } from "@/game/data";
import { MISSION_BY_ID, stageLabel } from "@/game/missions";
import {
  REROLL_COST,
  sellValue,
  XP_COST,
  XP_TO_NEXT,
  cost,
  SHOP_ODDS,
  interest,
  streakBonus,
  BASE_INCOME,
} from "@/game/rules";
import type { Action, GameState } from "@/game/state";
import { cn } from "@/lib/utils";
import { readLoc, readShop } from "./Board";
import { Sprite, Stars, TIER_BG, TIER_BORDER, TypeBadge } from "./bits";
import { UnitCard } from "./UnitCard";
import { startUnitDrag } from "./drag";
export { Synergies } from "./Synergies";

export function Opponents({ state }: { state: GameState }) {
  return (
    <div className="panel flex h-full min-h-0 flex-col space-y-1 overflow-hidden p-2">
      <h3 className="font-display text-sm text-accent">Tamers</h3>
      <Row name="You" hp={state.hp} level={state.level} highlight />
      {state.bots
        .map((b, i) => ({ b, i }))
        .sort((a, b) => b.b.hp - a.b.hp)
        .map(({ b, i }) => (
          <Row
            key={b.name}
            name={b.name}
            hp={b.hp}
            level={b.level}
            fighting={state.opponent === i}
          />
        ))}
    </div>
  );
}

function Row({
  name,
  hp,
  level,
  highlight,
  fighting,
}: {
  name: string;
  hp: number;
  level?: number;
  highlight?: boolean;
  fighting?: boolean;
}) {
  const dead = hp <= 0;
  return (
    <div
      className={cn(
        "rounded-md px-1.5 py-1",
        highlight && "bg-secondary",
        fighting && "ring-2 ring-primary",
        dead && "opacity-40",
      )}
    >
      <div className="flex justify-between gap-1 text-xs font-semibold">
        <span className="min-w-0 truncate">
          {name}
          {level != null && (
            <span className="ml-1 font-normal text-muted-foreground">Lv {level}</span>
          )}
        </span>
        <span>{dead ? "Out" : Math.max(0, hp)}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
        <div
          className={cn("h-full", highlight ? "bg-hp" : "bg-hp-enemy")}
          style={{ width: `${Math.max(0, hp)}%` }}
        />
      </div>
    </div>
  );
}

export function MissionTrack({ state }: { state: GameState }) {
  if (!state.missionId) return null;
  const mission = MISSION_BY_ID[state.missionId];
  const stage = stageLabel(state.missionId, state.missionStage);
  return (
    <div className="panel flex h-full min-h-0 flex-col overflow-hidden p-2">
      <h3 className="font-display text-sm text-accent">{mission.title}</h3>
      <p className="mt-1 text-xs font-semibold">{stage.title}</p>
      <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{stage.text}</p>
      <p className="mt-2 text-[10px] uppercase tracking-wide text-muted-foreground">
        {state.missionStar} star · stage {state.missionStage + 1}/{mission.stages.length}
      </p>
      <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
        The faded Digimon are already on their tiles. They join the fight when you do.
      </p>
    </div>
  );
}

export function Bench({
  state,
  dispatch,
  highlightField,
  highlightLine,
  onHighlightLine,
}: {
  state: GameState;
  dispatch: Dispatch<Action>;
  highlightField: PokeType | null;
  highlightLine: number | null;
  onHighlightLine: (id: number | null) => void;
}) {
  const [over, setOver] = useState<number | null>(null);
  return (
    <div className="flex shrink-0 justify-center gap-1.5">
      {state.bench.map((u, i) => (
        <div
          key={i}
          data-bench-slot={i}
          className={cn(
            "grid h-16 w-16 place-items-center rounded-lg border bg-secondary/70",
            over === i && "drop-ok",
          )}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setOver(i);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setOver(null);
            const shopIndex = readShop(e);
            if (shopIndex != null) {
              dispatch({ type: "BUY", index: shopIndex, to: { zone: "bench", i } });
              return;
            }
            const from = readLoc(e);
            if (from) dispatch({ type: "MOVE", from, to: { zone: "bench", i } });
          }}
        >
          {u && (
            <UnitCard
              defId={u.defId}
              star={u.star}
              onSell={() => dispatch({ type: "SELL", from: { zone: "bench", i } })}
            >
              <div
                tabIndex={0}
                draggable
                onDragStart={(e) =>
                  startUnitDrag(e, { zone: "bench", i }, { id: u.defId, star: u.star })
                }
                onDragEnd={() => setOver(null)}
                onPointerEnter={() => onHighlightLine(u.defId)}
                onPointerLeave={() => onHighlightLine(null)}
                className={cn(
                  "owned-unit flex cursor-grab flex-col items-center",
                  ((highlightField && DEF_BY_ID.get(u.defId)?.types.includes(highlightField)) ||
                    highlightLine === u.defId) &&
                    "field-unit-highlight",
                )}
                data-highlighted={Boolean(
                  (highlightField && DEF_BY_ID.get(u.defId)?.types.includes(highlightField)) ||
                  highlightLine === u.defId,
                )}
              >
                <Stars n={u.star} />
                <Sprite id={u.defId} star={u.star} size={42} />
              </div>
            </UnitCard>
          )}
        </div>
      ))}
    </div>
  );
}

export function Shop({
  state,
  dispatch,
  highlightField,
  highlightLine,
  onHighlightLine,
}: {
  state: GameState;
  dispatch: Dispatch<Action>;
  highlightField: PokeType | null;
  highlightLine: number | null;
  onHighlightLine: (id: number | null) => void;
}) {
  const [sellHover, setSellHover] = useState<number | null>(null);
  const fromShop = useRef(false);
  const depth = useRef(0);
  const need = XP_TO_NEXT[state.level];
  return (
    <div
      className={cn(
        "panel relative flex shrink-0 items-stretch gap-2 p-2",
        sellHover != null && "drop-ok",
      )}
      onDragEnter={(e) => {
        e.preventDefault();
        depth.current++;
        if (!fromShop.current) setSellHover(1);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setSellHover(null);
      }}
      onDrop={(e) => {
        e.preventDefault();
        depth.current = 0;
        setSellHover(null);
        const from = readLoc(e);
        if (from) dispatch({ type: "SELL", from });
      }}
    >
      {sellHover != null && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-[inherit] bg-background/85 font-display text-lg text-gold">
          Drop to sell
        </div>
      )}
      <ShopOdds level={state.level} xp={state.xp} need={need} />
      <div className="grid flex-1 grid-cols-5 gap-2">
        {state.shop.map((id, i) => {
          if (id == null)
            return <div key={i} className="rounded-lg border border-dashed border-border/60" />;
          const def = DEF_BY_ID.get(id);
          if (!def) return null;
          const c = cost(id);
          const afford = state.gold >= c;
          const lit = Boolean(highlightField && def.types.includes(highlightField));
          return (
            <UnitCard key={`${i}-${id}`} defId={id} star={1}>
              <Button
                variant="ghost"
                draggable={afford}
                data-highlighted={lit || highlightLine === id}
                onDragStart={(e) => {
                  fromShop.current = true;
                  startUnitDrag(e, { shop: i }, { id, star: 1 });
                }}
                onDragEnd={() => {
                  fromShop.current = false;
                  depth.current = 0;
                  setSellHover(null);
                }}
                onPointerEnter={() => onHighlightLine(id)}
                onPointerLeave={() => onHighlightLine(null)}
                onClick={() => dispatch({ type: "BUY", index: i })}
                aria-disabled={!afford}
                className={cn(
                  "group relative h-auto flex flex-col items-center overflow-hidden rounded-lg border-2 bg-secondary p-1.5 text-left transition hover:-translate-y-0.5",
                  !afford && "opacity-40",
                  TIER_BORDER[c],
                  (lit || highlightLine === id) && "field-unit-highlight",
                )}
              >
                <span
                  className={cn(
                    "absolute right-1 top-1 rounded px-1.5 py-0.5 font-display text-sm leading-none text-accent-foreground",
                    TIER_BG[c],
                  )}
                >
                  {c}g
                </span>
                <Sprite id={id} size={44} className="transition group-hover:scale-110" />
                <span className="mt-1 w-full truncate text-center text-xs font-semibold">
                  {def.name}
                </span>
                <div className="mt-1 flex w-full flex-nowrap justify-center gap-0.5 overflow-hidden">
                  {def.types.map((t) => (
                    <TypeBadge key={t} t={t} className="shop-field-chip" />
                  ))}
                </div>
              </Button>
            </UnitCard>
          );
        })}
      </div>
      <div className="flex w-56 flex-col gap-2">
        <div className="flex items-center justify-between rounded-md border border-gold/40 bg-background/60 px-3 py-1.5">
          <span className="flex items-center gap-1.5 font-display text-2xl text-gold">
            <Coins className="h-5 w-5" />
            {state.gold}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => dispatch({ type: "TOGGLE_LOCK" })}
            title={state.locked ? "Unlock shop" : "Lock shop for next round"}
          >
            {state.locked ? <Lock className="text-gold" /> : <LockOpen />}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            disabled={state.gold < XP_COST || state.level >= 9}
            onClick={() => dispatch({ type: "BUY_XP" })}
          >
            <TrendingUp /> XP {XP_COST}g
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={state.gold < REROLL_COST}
            onClick={() => dispatch({ type: "REROLL" })}
          >
            <RefreshCw /> Roll {REROLL_COST}g
          </Button>
        </div>
        <Economy gold={state.gold} streak={state.streak} />
      </div>
    </div>
  );
}

function ShopOdds({ level, xp, need }: { level: number; xp: number; need: number | undefined }) {
  const now = SHOP_ODDS[level] ?? [];
  const next = level < 9 ? SHOP_ODDS[level + 1] : undefined;
  return (
    <div className="flex w-44 flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs text-muted-foreground">
        <span>
          Level <span className="font-display text-base text-foreground">{level}</span>
        </span>
        {level < 9 && need ? (
          <span className="tabular-nums">
            {xp}/{need} XP
          </span>
        ) : (
          <span>Max</span>
        )}
      </div>
      {level < 9 && need ? (
        <div className="h-1 overflow-hidden rounded-full bg-background">
          <div className="h-full bg-accent" style={{ width: `${(xp / need) * 100}%` }} />
        </div>
      ) : null}
      <div className="grid grid-cols-5 gap-1">
        {now.map((p, t) => (
          <div
            key={t}
            className={cn(
              "rounded border-t-2 bg-background/50 py-0.5 text-center",
              TIER_BORDER[t + 1],
              p === 0 && "opacity-35",
            )}
          >
            <div className="text-[9px] text-muted-foreground">{t + 1}g</div>
            <div className="text-xs font-semibold tabular-nums">{p}%</div>
          </div>
        ))}
      </div>
      {next && (
        <div
          className="grid grid-cols-5 gap-1 text-center text-[10px] tabular-nums text-muted-foreground"
          title={`Odds at level ${level + 1}`}
        >
          {next.map((p, t) => {
            const d = p - (now[t] ?? 0);
            return (
              <div key={t}>
                {p}%
                {d !== 0 && (
                  <span
                    className={cn("block leading-none", d > 0 ? "text-accent" : "text-primary")}
                  >
                    {d > 0 ? "+" : ""}
                    {d}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
      {next && (
        <div className="text-center text-[9px] uppercase tracking-wider text-muted-foreground">
          at level {level + 1}
        </div>
      )}
    </div>
  );
}

function Economy({ gold, streak }: { gold: number; streak: number }) {
  const int = interest(gold);
  const bonus = streakBonus(streak);
  const len = Math.abs(streak);
  const nextStep = [3, 5, 7].find((n) => n > len);
  const win = streak > 0;
  return (
    <div className="grid grid-cols-3 gap-1 text-center text-[10px] text-muted-foreground">
      <div
        className="rounded bg-background/50 py-1"
        title={`+1 gold per 10 held (max 5). Next at ${Math.min(50, (int + 1) * 10)}g`}
      >
        <div className="font-semibold text-gold tabular-nums text-xs">+{int}</div>interest
      </div>
      <div
        className="rounded bg-background/50 py-1"
        title={`Streak bonus: 3 in a row +1, 5 +2, 7 +3.${nextStep ? ` Next bonus at ${nextStep}.` : ""}`}
      >
        <div
          className={cn(
            "flex items-center justify-center gap-0.5 text-xs font-semibold tabular-nums",
            len === 0 ? "" : win ? "text-primary" : "text-accent",
          )}
        >
          {len > 0 && (win ? <Flame className="h-3 w-3" /> : <Snowflake className="h-3 w-3" />)}
          {len}
          {bonus > 0 && <span className="text-gold">+{bonus}</span>}
        </div>
        {len === 0 ? "streak" : win ? "wins" : "losses"}
      </div>
      <div
        className="rounded bg-background/50 py-1"
        title="Gold you'll get after the next fight (win bonus not included)"
      >
        <div className="font-semibold text-gold tabular-nums text-xs">
          +{BASE_INCOME + int + bonus}
        </div>
        next round
      </div>
    </div>
  );
}

export { sellValue };

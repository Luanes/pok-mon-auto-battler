import { useRef, useState, type Dispatch } from "react";
import { Lock, LockOpen, RefreshCw, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEF_BY_ID, TYPE_LABEL, type PokeType } from "@/game/data";
import {
  activeTiers, countTypes, REROLL_COST, sellValue, SYNERGIES, XP_COST, XP_TO_NEXT, cost,
} from "@/game/rules";
import type { Action, GameState, Loc } from "@/game/state";
import { cn } from "@/lib/utils";
import { readLoc } from "./Board";
import { Sprite, Stars, TIER_BG, TIER_BORDER, TYPE_BG, TypeBadge } from "./bits";

export function Synergies({ state }: { state: GameState }) {
  const ids = state.board.map((b) => b.defId);
  const counts = countTypes(ids);
  const tiers = activeTiers(ids);
  const list = (Object.keys(SYNERGIES) as PokeType[])
    .filter((t) => counts[t] > 0)
    .sort((a, b) => tiers[b] - tiers[a] || counts[b] - counts[a]);
  return (
    <div className="panel space-y-2 p-3">
      <h3 className="font-display text-sm text-accent">Types</h3>
      {list.length === 0 && <p className="text-xs text-muted-foreground">Place Digimon on the board to activate field bonuses.</p>}
      {list.map((t) => {
        const active = tiers[t] >= 0;
        return (
          <div key={t} className={cn("rounded-md border p-2", active ? "border-accent/60 bg-secondary" : "border-border opacity-70")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={cn("hex grid h-6 w-6 place-items-center text-[10px] font-bold text-accent-foreground", active ? TYPE_BG[t] : "bg-muted")}>
                  {counts[t]}
                </span>
                <span className="text-sm font-semibold">{TYPE_LABEL[t]}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                {SYNERGIES[t].map((s) => s.count).join(" / ")}
              </span>
            </div>
            {SYNERGIES[t].map((s, i) => (
              <p key={i} className={cn("mt-1 text-[11px]", tiers[t] === i ? "text-foreground" : "text-muted-foreground")}>
                ({s.count}) {s.text}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function Opponents({ state }: { state: GameState }) {
  return (
    <div className="panel space-y-2 p-3">
      <h3 className="font-display text-sm text-accent">Trainers</h3>
      <Row name="You" hp={state.hp} highlight />
      {state.bots
        .map((b, i) => ({ b, i }))
        .sort((a, b) => b.b.hp - a.b.hp)
        .map(({ b, i }) => (
          <Row key={b.name} name={b.name} hp={b.hp} fighting={state.opponent === i} />
        ))}
    </div>
  );
}

function Row({ name, hp, highlight, fighting }: { name: string; hp: number; highlight?: boolean; fighting?: boolean }) {
  const dead = hp <= 0;
  return (
    <div className={cn("rounded-md px-2 py-1.5", highlight && "bg-secondary", fighting && "ring-2 ring-primary", dead && "opacity-40")}>
      <div className="flex justify-between text-xs font-semibold">
        <span>{name}</span>
        <span>{dead ? "Out" : Math.max(0, hp)}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
        <div className={cn("h-full", highlight ? "bg-hp" : "bg-hp-enemy")} style={{ width: `${Math.max(0, hp)}%` }} />
      </div>
    </div>
  );
}

export function Bench({ state, dispatch, onInspect }: { state: GameState; dispatch: Dispatch<Action>; onInspect: (defId: number, star: 1 | 2 | 3, loc: Loc) => void }) {
  const [over, setOver] = useState<number | null>(null);
  return (
    <div className="flex justify-center gap-1.5">
      {state.bench.map((u, i) => (
        <div
          key={i}
          className={cn("grid h-20 w-20 place-items-center rounded-lg border bg-secondary/70", over === i && "drop-ok")}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(i);
          }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => {
            setOver(null);
            const from = readLoc(e);
            if (from) dispatch({ type: "MOVE", from, to: { zone: "bench", i } });
          }}
        >
          {u && (
            <div
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", JSON.stringify({ zone: "bench", i }))}
              onClick={() => onInspect(u.defId, u.star, { zone: "bench", i })}
              className="flex cursor-grab flex-col items-center"
              title={`${DEF_BY_ID.get(u.defId)?.names[u.star - 1]} ★${u.star}`}
            >
              <Stars n={u.star} />
              <Sprite id={u.defId} star={u.star} size={52} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function Shop({ state, dispatch }: { state: GameState; dispatch: Dispatch<Action> }) {
  const [sellHover, setSellHover] = useState<number | null>(null);
  const depth = useRef(0);
  const need = XP_TO_NEXT[state.level];
  return (
    <div
      className={cn("panel relative flex items-stretch gap-3 p-3", sellHover != null && "drop-ok")}
      onDragEnter={(e) => {
        e.preventDefault();
        depth.current++;
        setSellHover(1);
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
      <div className="flex w-36 flex-col gap-2">
        <div className="text-xs text-muted-foreground">
          Level <span className="font-display text-base text-foreground">{state.level}</span>
          {state.level < 9 && <span> · {state.xp}/{need} XP</span>}
        </div>
        <Button variant="secondary" size="sm" disabled={state.gold < XP_COST || state.level >= 9} onClick={() => dispatch({ type: "BUY_XP" })}>
          <TrendingUp /> Buy XP ({XP_COST}g)
        </Button>
        <Button variant="secondary" size="sm" disabled={state.gold < REROLL_COST} onClick={() => dispatch({ type: "REROLL" })}>
          <RefreshCw /> Reroll ({REROLL_COST}g)
        </Button>
      </div>
      <div className="grid flex-1 grid-cols-5 gap-2">
        {state.shop.map((id, i) => {
          if (id == null) return <div key={i} className="rounded-lg border border-dashed border-border/60" />;
          const def = DEF_BY_ID.get(id)!;
          const c = cost(id);
          const afford = state.gold >= c;
          return (
            <button
              key={i}
              onClick={() => dispatch({ type: "BUY", index: i })}
              disabled={!afford}
              className={cn(
                "group relative flex flex-col items-center overflow-hidden rounded-lg border-2 bg-secondary p-1.5 text-left transition hover:-translate-y-0.5 disabled:opacity-40",
                TIER_BORDER[c],
              )}
            >
              <Sprite id={id} size={56} className="transition group-hover:scale-110" />
              <div className="mt-1 flex w-full items-center justify-between gap-1">
                <span className="truncate text-xs font-semibold">{def.name}</span>
                <span className={cn("rounded px-1 text-[10px] font-bold text-accent-foreground", TIER_BG[c])}>{c}g</span>
              </div>
              <div className="mt-1 flex w-full flex-wrap gap-0.5">
                {def.types.map((t) => (
                  <TypeBadge key={t} t={t} />
                ))}
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex w-20 flex-col items-center justify-center gap-2">
        <div className="font-display text-2xl text-gold">{state.gold}</div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">gold</div>
        <Button variant="ghost" size="icon" onClick={() => dispatch({ type: "TOGGLE_LOCK" })} title={state.locked ? "Unlock shop" : "Lock shop for next round"}>
          {state.locked ? <Lock className="text-gold" /> : <LockOpen />}
        </Button>
      </div>
    </div>
  );
}

export { sellValue };

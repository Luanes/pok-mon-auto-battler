import { useRef, useState, type Dispatch } from "react";
import { BowArrow, Cross, Lock, LockOpen, RefreshCw, Shield, Sword, TrendingUp, Wand2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEF_BY_ID, roleOf, type PokeType, type Role } from "@/game/data";
import {
  REROLL_COST, sellValue, XP_COST, XP_TO_NEXT, cost,
} from "@/game/rules";
import type { Action, GameState, Loc } from "@/game/state";
import { cn } from "@/lib/utils";
import { readLoc, readShop } from "./Board";
import { Sprite, Stars, TIER_BG, TIER_BORDER, TypeBadge } from "./bits";
import { startUnitDrag } from "./drag";
export { Synergies } from "./Synergies";

export function Opponents({ state }: { state: GameState }) {
  return (
    <div className="panel space-y-2 p-3">
      <h3 className="font-display text-sm text-accent">Tamers</h3>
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

export function Bench({ state, dispatch, onInspect, highlightField }: { state: GameState; dispatch: Dispatch<Action>; onInspect: (defId: number, star: 1 | 2 | 3, loc: Loc) => void; highlightField: PokeType | null }) {
  const [over, setOver] = useState<number | null>(null);
  return (
    <div className="flex justify-center gap-1.5">
      {state.bench.map((u, i) => (
        <div
          key={i}
          data-bench-slot={i}
          className={cn("grid h-20 w-20 place-items-center rounded-lg border bg-secondary/70", over === i && "drop-ok")}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setOver(i);
          }}
          onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null); }}
          onDrop={(e) => {
            e.preventDefault();
            setOver(null);
            const shopIndex = readShop(e);
            if (shopIndex != null) { dispatch({ type: "BUY", index: shopIndex, to: { zone: "bench", i } }); return; }
            const from = readLoc(e);
            if (from) dispatch({ type: "MOVE", from, to: { zone: "bench", i } });
          }}
        >
          {u && (
            <div
              draggable
              onDragStart={(e) => startUnitDrag(e, { zone: "bench", i })}
              onDragEnd={() => setOver(null)}
              onClick={() => onInspect(u.defId, u.star, { zone: "bench", i })}
              className={cn("owned-unit flex cursor-grab flex-col items-center", highlightField && DEF_BY_ID.get(u.defId)?.types.includes(highlightField) && "field-unit-highlight")}
              data-highlighted={Boolean(highlightField && DEF_BY_ID.get(u.defId)?.types.includes(highlightField))}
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

const ROLE_ICON: Record<Role, { icon: LucideIcon; label: string }> = {
  tank: { icon: Shield, label: "Tank" },
  fighter: { icon: Sword, label: "Fighter" },
  caster: { icon: Wand2, label: "Caster" },
  ranged: { icon: BowArrow, label: "Ranged" },
  support: { icon: Cross, label: "Support" },
};

export function Shop({ state, dispatch, highlightField }: { state: GameState; dispatch: Dispatch<Action>; highlightField: PokeType | null }) {
  const [sellHover, setSellHover] = useState<number | null>(null);
  const fromShop = useRef(false);
  const depth = useRef(0);
  const need = XP_TO_NEXT[state.level];
  return (
    <div
      className={cn("panel relative flex items-stretch gap-3 p-3", sellHover != null && "drop-ok")}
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
          const role = ROLE_ICON[roleOf(def)];
          const RoleIcon = role.icon;
          const lit = Boolean(highlightField && def.types.includes(highlightField));
          return (
            <button
              key={i}
              draggable={afford}
              data-highlighted={lit}
              onDragStart={(e) => {
                fromShop.current = true;
                e.dataTransfer.setData("text/plain", JSON.stringify({ shop: i }));
                e.dataTransfer.effectAllowed = "move";
                const img = e.currentTarget.querySelector("img");
                if (img) e.dataTransfer.setDragImage(img, img.width / 2, img.height / 2);
              }}
              onDragEnd={() => { fromShop.current = false; depth.current = 0; setSellHover(null); }}
              onClick={() => dispatch({ type: "BUY", index: i })}
              disabled={!afford}
              className={cn(
                "group relative flex flex-col items-center overflow-hidden rounded-lg border-2 bg-secondary p-1.5 text-left transition hover:-translate-y-0.5 disabled:opacity-40",
                TIER_BORDER[c],
                lit && "field-unit-highlight",
              )}
            >
              <span className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-md bg-background/70 text-accent" title={role.label} aria-label={role.label}>
                <RoleIcon className="h-3.5 w-3.5" />
              </span>
              <span className={cn("absolute right-1 top-1 rounded px-1.5 py-0.5 font-display text-sm leading-none text-accent-foreground", TIER_BG[c])}>{c}g</span>
              <Sprite id={id} size={56} className="transition group-hover:scale-110" />
              <span className="mt-1 w-full truncate text-center text-xs font-semibold">{def.name}</span>
              <div className="mt-1 flex w-full flex-nowrap justify-center gap-0.5 overflow-hidden">
                {def.types.map((t) => (
                  <TypeBadge key={t} t={t} className="shop-field-chip" />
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

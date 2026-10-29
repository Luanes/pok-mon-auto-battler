import { Coins, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { baseStats, DEF_BY_ID, type Ability } from "@/game/data";
import { cost, sellValue } from "@/game/rules";
import { moveOf } from "@/game/moves";
import { cn } from "@/lib/utils";
import { Sprite, Stars, TIER_BG, TIER_BORDER, TypeBadge } from "./bits";

const ABILITY_TEXT: Record<Ability, (p: number) => string> = {
  strike: (p) => `Strike: hits the nearest enemy for ${Math.round(p * 1.4)} damage.`,
  blast: (p) => `Blast: deals ${Math.round(p * 0.8)} damage to the target and enemies next to it.`,
  heal: (p) => `Heal: restores ${Math.round(p * 1.1)} HP to the weakest ally and deals ${Math.round(p * 0.4)} damage.`,
  shield: (p) => `Shield: gains a ${Math.round(p * 1.6)} HP shield.`,
};

export function UnitCard({
  defId, star, onClose, onSell,
}: { defId: number; star: 1 | 2 | 3; onClose: () => void; onSell?: (() => void) | undefined }) {
  const def = DEF_BY_ID.get(defId)!;
  const s = baseStats(def, star);
  const c = cost(defId);
  const stats: [string, string | number][] = [
    ["HP", s.maxHp],
    ["Attack", s.atk],
    ["Defense", s.def],
    ["Attack speed", s.as.toFixed(2)],
    ["Range", s.range],
    ["Energy", s.maxMana],
  ];
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/60 p-4" onClick={onClose}>
      <div
        className={cn("panel relative w-72 border-2 p-4", TIER_BORDER[c])}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="absolute right-2 top-2 text-muted-foreground hover:text-foreground" onClick={onClose} aria-label="Close">
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-accent">{def.names[star - 1]}</h3>
          <span className={cn("mr-6 rounded px-1.5 text-xs font-bold text-accent-foreground", TIER_BG[c])}>{c}g</span>
        </div>
        <div className="my-2 flex flex-col items-center rounded-lg bg-secondary py-3">
          <Stars n={star} />
          <Sprite id={defId} star={star} size={96} />
          <div className="mt-2 flex gap-1">
            {def.types.map((t) => <TypeBadge key={t} t={t} />)}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {stats.map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-border/50 py-0.5">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className={cn("mt-3 rounded border-l-4 bg-secondary p-2", `fx-${moveOf(defId).fx}`)} style={{ borderColor: "var(--fx)" }}>
          <p className="font-display text-sm" style={{ color: "var(--fx)" }}>{moveOf(defId).name}</p>
          <p className="text-xs leading-relaxed">{ABILITY_TEXT[s.ability](s.power)}</p>
        </div>
        {onSell && (
          <Button className="mt-4 w-full" onClick={onSell}>
            <Coins /> Sell for {sellValue(c, star)} gold
          </Button>
        )}
      </div>
    </div>
  );
}

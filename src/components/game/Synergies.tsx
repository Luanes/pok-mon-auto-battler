import { useState } from "react";
import { Cog, Feather, Flame, Mountain, ShieldCheck, Skull, Trees, Waves } from "lucide-react";
import { Portal } from "@radix-ui/react-hover-card";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { TYPE_LABEL, type PokeType } from "@/game/data";
import { activeTiers, countTypes, SYNERGIES } from "@/game/rules";
import type { GameState } from "@/game/state";
import { cn } from "@/lib/utils";

const FIELD_ICONS = {
  roar: Flame, deep: Waves, jungle: Trees, wind: Feather,
  nightmare: Skull, metal: Cog, virus: ShieldCheck, nature: Mountain,
};
const TIER_NAMES = ["Bronze", "Silver", "Gold"];

function FieldRow({ field, count, tier, onHighlight }: { field: PokeType; count: number; tier: number; onHighlight: (field: PokeType | null) => void }) {
  const [open, setOpen] = useState(false);
  const Icon = FIELD_ICONS[field];
  const bonuses = SYNERGIES[field];
  const nextThreshold = bonuses[tier + 1]?.count ?? bonuses[bonuses.length - 1]?.count ?? count;
  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelay={120} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Button
          variant="ghost"
          className="field-row h-auto min-h-0 w-full justify-start gap-2 px-1 py-0.5 whitespace-normal text-left hover:bg-secondary hover:text-foreground"
          aria-label={`${TYPE_LABEL[field]}, ${count}/${nextThreshold}, ${TIER_NAMES[tier] ?? "inactive"}`}
          onClick={() => setOpen((value) => !value)}
          onPointerEnter={() => onHighlight(field)}
          onPointerLeave={() => onHighlight(null)}
          onFocus={() => { setOpen(true); onHighlight(field); }}
          onBlur={() => { setOpen(false); onHighlight(null); }}
        >
          <span className="field-badge !h-7 !w-7" data-field={field} data-tier={tier}>
            <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className={cn("min-w-0 flex-1 truncate text-sm font-semibold", tier < 0 && "text-muted-foreground")}>{TYPE_LABEL[field]}</span>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground" aria-hidden="true"><span className={cn("font-semibold", tier >= 0 && "text-foreground")}>{count}</span>/{nextThreshold}</span>
        </Button>
      </HoverCardTrigger>
      <Portal>
        <HoverCardContent side="right" align="start" sideOffset={12} className="field-details w-80 max-w-[calc(100vw-24px)] p-3" data-tier={tier}>
          <div className="mb-3 flex items-center gap-3 border-b border-border pb-3">
            <span className="field-badge" data-field={field} data-tier={tier}><Icon className="size-5" aria-hidden="true" /></span>
            <div>
              <h4 className="text-sm font-semibold">{TYPE_LABEL[field]}</h4>
              <p className="text-xs text-muted-foreground">{count} distinct Digimon · {TIER_NAMES[tier] ?? "Inactive"}</p>
            </div>
          </div>
          <div className="space-y-1">
            {SYNERGIES[field].map((bonus, index) => (
              <div key={bonus.count} className="field-bonus flex gap-2 rounded-sm border border-transparent px-2 py-2 text-xs text-muted-foreground" data-tier={index} data-active={tier === index} aria-current={tier === index ? "true" : undefined}>
                <span className="mt-0.5 shrink-0 font-bold">{bonus.count}</span>
                <div><span className="mb-0.5 block text-[10px] font-semibold uppercase">{TIER_NAMES[index]}{tier === index && " · Active"}</span>{bonus.text}</div>
              </div>
            ))}
          </div>
        </HoverCardContent>
      </Portal>
    </HoverCard>
  );
}

export function Synergies({ state, onHighlight }: { state: GameState; onHighlight: (field: PokeType | null) => void }) {
  const ids = state.board.map((unit) => unit.defId);
  const counts = countTypes(ids);
  const tiers = activeTiers(ids);
  const fields = (Object.keys(SYNERGIES) as PokeType[])
    .filter((field) => counts[field] > 0)
    .sort((a, b) => tiers[b] - tiers[a] || counts[b] - counts[a]);
  return (
    <aside className="panel flex h-full min-h-0 flex-col overflow-hidden p-2">
      <h3 className="mb-1 shrink-0 font-display text-sm text-accent">Fields</h3>
      {fields.length === 0 && <p className="text-xs text-muted-foreground">No fields active</p>}
      <div className="min-h-0 space-y-0.5 overflow-hidden">
        {fields.map((field) => <FieldRow key={field} field={field} count={counts[field]} tier={tiers[field]} onHighlight={onHighlight} />)}
      </div>
    </aside>
  );
}
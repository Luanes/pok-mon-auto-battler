import { DEF_BY_ID, spriteUrl, TYPE_LABEL, type PokeType } from "@/game/data";
import { cn } from "@/lib/utils";
import { spriteGeometry } from "./sprite-sizing";

export const TYPE_BG: Record<PokeType, string> = {
  roar: "bg-type-roar",
  deep: "bg-type-deep",
  jungle: "bg-type-jungle",
  wind: "bg-type-wind",
  nightmare: "bg-type-nightmare",
  metal: "bg-type-metal",
  virus: "bg-type-virus",
  nature: "bg-type-nature",
};
export const TIER_BORDER: Record<number, string> = {
  1: "border-tier-1",
  2: "border-tier-2",
  3: "border-tier-3",
  4: "border-tier-4",
  5: "border-tier-5",
};
export const TIER_BG: Record<number, string> = {
  1: "bg-tier-1",
  2: "bg-tier-2",
  3: "bg-tier-3",
  4: "bg-tier-4",
  5: "bg-tier-5",
};

export function TypeBadge({ t, className }: { t: PokeType; className?: string }) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-foreground",
        TYPE_BG[t],
        className,
      )}
    >
      {TYPE_LABEL[t]}
    </span>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <div className="flex justify-center gap-px text-[11px] leading-none text-gold drop-shadow">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i}>★</span>
      ))}
    </div>
  );
}

export function Sprite({ id, star = 1, size = 64, className }: { id: number; star?: number; size?: number; className?: string }) {
  const def = DEF_BY_ID.get(id);
  return (
    <span className="pointer-events-none relative block shrink-0" style={{ width: size, height: size }}>
    <img
      src={spriteUrl(id, star)}
      alt={def ? def.names[star - 1] : "Digimon"}
      draggable={false}
      className={cn("sprite pointer-events-none absolute max-w-none select-none", className)}
      style={spriteGeometry(id, star, size)}
    />
    </span>
  );
}

export function Bar({ value, max, className }: { value: number; max: number; className: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-background/80">
      <div className={cn("h-full transition-all", className)} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} />
    </div>
  );
}

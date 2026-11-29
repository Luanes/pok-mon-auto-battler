import { useRef, useState, type ReactElement } from "react";
import { Portal } from "@radix-ui/react-hover-card";
import { Coins, Heart, Swords, Shield, Gauge, Crosshair, Zap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { baseStats, DEF_BY_ID } from "@/game/data";
import { lineRole, ROLE_LABEL } from "@/game/roles";
import { cost, sellValue } from "@/game/rules";
import { moveOf, PATTERN_LABEL, skillDescription } from "@/game/moves";
import { cn } from "@/lib/utils";
import { Sprite, Stars, TypeBadge } from "./bits";

export function UnitCard({
  defId,
  star,
  children,
  onSell,
}: {
  defId: number;
  star: 1 | 2 | 3;
  children: ReactElement;
  onSell?: (() => void) | undefined;
}) {
  const [stage, setStage] = useState<1 | 2 | 3>(star);
  const [open, setOpen] = useState(false);
  const dragging = useRef(false);
  const def = DEF_BY_ID.get(defId);
  if (!def) return children;
  const s = baseStats(def, stage),
    move = moveOf(defId, stage),
    c = cost(defId);
  const stats = [
    { name: "Health", value: s.maxHp, icon: Heart },
    { name: "Attack", value: s.atk, icon: Swords },
    { name: "Armor", value: s.def, icon: Shield },
    { name: "Attack speed", value: `${s.as.toFixed(2)}/s`, icon: Gauge },
    { name: "Attack range", value: `${s.range} hex${s.range > 1 ? "es" : ""}`, icon: Crosshair },
    { name: "Cast energy", value: s.maxMana, icon: Zap },
  ];
  return (
    <HoverCard
      open={open}
      openDelay={350}
      closeDelay={180}
      onOpenChange={(next) => {
        if (next && dragging.current) return;
        if (next) setStage(star);
        setOpen(next);
      }}
    >
      <HoverCardTrigger
        asChild
        onContextMenu={(e) => e.preventDefault()}
        onDragStartCapture={() => {
          dragging.current = true;
          setOpen(false);
        }}
        onDragEndCapture={() => {
          dragging.current = false;
        }}
      >
        {children}
      </HoverCardTrigger>
      <Portal>
        <HoverCardContent
          side="top"
          sideOffset={10}
          collisionPadding={12}
          className="unit-dossier w-[360px] max-w-[calc(100vw-24px)] max-h-[calc(100dvh-24px)] overflow-y-auto p-3"
          role="dialog"
          aria-label={`${def.names[stage - 1]} stats`}
        >
          <div className="flex items-center gap-3 border-b border-border pb-2">
            <Sprite id={defId} star={stage} size={56} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="break-words font-display text-sm">{def.names[stage - 1]}</h3>
                <span className="shrink-0 text-xs font-semibold text-gold">{c}g</span>
              </div>
              <Stars n={stage} />
              <p className="mt-1 text-[10px] text-muted-foreground">
                {ROLE_LABEL[lineRole(defId).role]} ·{" "}
                {stage === star ? "Current form" : "Evolution preview"}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {def.types.map((t) => (
                  <TypeBadge key={t} t={t} />
                ))}
              </div>
            </div>
          </div>
          <dl className="my-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {stats.map(({ name, value, icon: Icon }) => (
              <div key={name} className="flex items-center justify-between gap-1 text-xs">
                <dt className="flex items-center gap-1 text-muted-foreground">
                  <Icon className="h-3 w-3 shrink-0" />
                  {name}
                </dt>
                <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <section className={cn("dossier-skill border-l-2 bg-secondary/50 p-2", `fx-${move.fx}`)}>
            <h4 className="flex items-center gap-1.5 font-display text-xs">
              <Sparkles className="h-3 w-3 shrink-0" />
              {move.name}
            </h4>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {PATTERN_LABEL[move.pattern]} · Skill power {s.power}
            </p>
            <p className="mt-1 text-xs leading-relaxed">{skillDescription(move, s.power)}</p>
            {move.pattern !== "aura" && (
              <p className="mt-1 text-[10px] text-muted-foreground">Damage before armor</p>
            )}
          </section>
          <div className="mt-2 grid grid-cols-3 gap-1" role="group" aria-label="Evolution forms">
            {([1, 2, 3] as const).map((n) => (
              <Button
                key={n}
                variant={stage === n ? "secondary" : "ghost"}
                className="h-auto min-w-0 flex-col gap-0.5 px-1 py-1.5"
                aria-pressed={stage === n}
                aria-label={`Inspect ${def.names[n - 1]}`}
                onClick={() => setStage(n)}
              >
                <Sprite id={defId} star={n} size={36} />
                <Stars n={n} />
                <span className="w-full break-words whitespace-normal text-[10px]">
                  {def.names[n - 1]}
                </span>
                <span className="text-[9px] text-muted-foreground">
                  {n === star
                    ? "Owned"
                    : n > star
                      ? `${3 ** (n - star)} current copies`
                      : "Previous form"}
                </span>
              </Button>
            ))}
          </div>
          {onSell && (
            <Button
              variant="secondary"
              size="sm"
              className="mt-2 w-full text-xs"
              onClick={() => {
                setOpen(false);
                onSell();
              }}
            >
              <Coins />
              Sell {def.names[star - 1]} · {sellValue(c, star)}g
            </Button>
          )}
        </HoverCardContent>
      </Portal>
    </HoverCard>
  );
}

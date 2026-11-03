import { useEffect } from "react";
import { ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogPortal, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { DEF_BY_ID } from "@/game/data";
import type { Digivolution as DigivolutionEvent } from "@/game/state";
import { Sprite, Stars } from "./bits";
import braveHeart from "@/assets/brave-heart.mp3.asset.json";

export function Digivolution({ evolution, onComplete }: {
  evolution: DigivolutionEvent;
  onComplete: (id: string) => void;
}) {
  useEffect(() => {
    const audio = new Audio(braveHeart.url);
    audio.volume = 0.6;
    audio.play().catch(() => {});
    return () => { audio.pause(); };
  }, [evolution.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => onComplete(evolution.id), 3200);
    return () => window.clearTimeout(timer);
  }, [evolution.id, onComplete]);

  const def = DEF_BY_ID.get(evolution.defId);
  if (!def) return null;
  const oldName = def.names[evolution.fromStar - 1];
  const newName = def.names[evolution.toStar - 1];

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onComplete(evolution.id); }}>
      <DialogPortal>
        <DialogPrimitive.Overlay className="evo-overlay" />
        <DialogPrimitive.Content className="evo-content fixed inset-0 z-[61] flex flex-col items-center justify-center gap-4 p-6 text-center outline-none">
          <Button variant="ghost" size="icon" className="absolute right-4 top-4" aria-label="Skip digivolution" title="Skip digivolution" onClick={() => onComplete(evolution.id)}>
            <X />
          </Button>
          <DialogTitle className="font-display text-xl text-accent">Digivolution</DialogTitle>
          <DialogDescription className="max-w-lg text-lg text-foreground">
            {oldName} digivolves to <span className="font-semibold text-gold">{newName}!</span>
          </DialogDescription>
          <div className="evo-stage" aria-hidden="true">
            <div className="evo-rays" />
            <div className="evo-old"><Sprite id={evolution.defId} star={evolution.fromStar} size={160} /></div>
            <div className="evo-new"><Sprite id={evolution.defId} star={evolution.toStar} size={160} /></div>
            <div className="evo-flash" />
          </div>
          <div className="evo-text flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
              <span>{oldName}</span><ArrowRight className="h-4 w-4 text-accent" /><span className="font-display text-lg text-gold">{newName}</span>
            </div>
            <Stars n={evolution.toStar} />
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
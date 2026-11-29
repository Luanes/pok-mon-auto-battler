import { useEffect, useRef, useState } from "react";
import { baseStats, DEF_BY_ID } from "@/game/data";
import { impactKey, type CombatResult } from "@/game/combat";
import { moveOf } from "@/game/moves";
import { useImpactHold } from "./impact-hold";
import type { SpellActor } from "./spell-fx";

type SpellApi = {
  resize: () => void;
  clear: () => void;
  bind: (motion: HTMLElement, anchor: HTMLElement, uid: string) => SpellActor;
  play: (
    visual: ReturnType<typeof moveOf>["visual"],
    caster: SpellActor,
    recipients: SpellActor[],
    target: SpellActor,
    onHit?: (uid: string) => void,
  ) => void;
  attack: (
    visual: ReturnType<typeof moveOf>["visual"],
    from: SpellActor,
    to: SpellActor,
    melee: boolean,
    onHit?: (uid: string) => void,
  ) => void;
  destroy: () => void;
};

export function SpellLayer({ combat, frame }: { combat: CombatResult | null; frame: number }) {
  const layer = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<SpellApi | null>(null);
  const seen = useRef(new Set<string>());
  const armed = useRef(new Set<string>());
  const playNow = useRef<() => void>(() => {});
  const hold = useImpactHold();
  const [labels, setLabels] = useState<
    { id: string; name: string; x: number; y: number; fx: string }[]
  >([]);

  playNow.current = () => {
    const stage = layer.current?.parentElement;
    const fx = api.current;
    if (!combat) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const index = Math.min(frame, Math.max(0, combat.events.length - 1));
    if (fx && stage && !reduced) fx.resize();
    const events = combat.events[index] ?? [];
    events.forEach((ev, eventIndex) => {
      const id = `${index}:${eventIndex}:${ev.kind}:${ev.from}:${ev.to ?? ""}`;
      if (seen.current.has(id)) return;
      const queues = new Map<string, string[]>();
      ev.impacts?.forEach((hit, hitIndex) => {
        const queue = queues.get(hit.uid) ?? [];
        queue.push(impactKey(index, eventIndex, hitIndex));
        queues.set(hit.uid, queue);
      });
      const stamp = hold?.epoch ?? 0;
      const settle = (uid: string) => {
        const key = queues.get(uid)?.shift();
        if (key) hold?.release(key, uid, stamp);
      };
      const settleAll = () => {
        for (const uid of queues.keys()) while (queues.get(uid)?.length) settle(uid);
      };
      const meta = combat.units.find((u) => u.uid === ev.from);
      const def = meta ? DEF_BY_ID.get(meta.defId) : undefined;
      if (!stage || !fx) {
        if (!armed.current.has(id)) {
          armed.current.add(id);
          window.setTimeout(() => {
            seen.current.add(id);
            settleAll();
          }, 3200);
        }
        return;
      }
      if (reduced || !meta || !def) {
        seen.current.add(id);
        settleAll();
        return;
      }
      const bind = (uid: string) => {
        const motion = stage.querySelector<HTMLElement>(`[data-spell-actor="${CSS.escape(uid)}"]`);
        const anchor = motion?.parentElement;
        return motion && anchor ? fx.bind(motion, anchor, uid) : null;
      };
      const from = bind(ev.from);
      if (!from) {
        seen.current.add(id);
        settleAll();
        return;
      }
      seen.current.add(id);
      window.setTimeout(settleAll, 3200);
      const move = moveOf(meta.defId, meta.star);
      if (ev.kind === "cast") {
        const target = (ev.to && bind(ev.to)) || from;
        const recipients = (ev.targets ?? []).flatMap((uid) => {
          const actor = bind(uid);
          return actor ? [actor] : [];
        });
        fx.play(move.visual, from, recipients, target, settle);
        setLabels((list) => [
          ...list.slice(-6),
          { id, name: move.name, x: from.x, y: from.y, fx: move.fx },
        ]);
        window.setTimeout(() => setLabels((list) => list.filter((label) => label.id !== id)), 800);
      } else if (ev.to) {
        const to = bind(ev.to);
        if (to) fx.attack(move.visual, from, to, baseStats(def, meta.star).range <= 1, settle);
        else settleAll();
      } else settleAll();
    });
  };

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let dead = false;
    let mounted: SpellApi | null = null;
    void import("./spell-fx").then((mod) => {
      if (dead) return;
      mounted = mod.mountSpells(node);
      api.current = mounted;
      mounted.resize();
      playNow.current();
    });
    const onResize = () => api.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      dead = true;
      window.removeEventListener("resize", onResize);
      mounted?.destroy();
      api.current = null;
    };
  }, []);

  useEffect(() => {
    seen.current.clear();
    armed.current.clear();
    api.current?.clear();
    setLabels([]);
  }, [combat]);

  useEffect(() => {
    playNow.current();
  }, [combat, frame]);

  return (
    <div ref={layer} className="spell-layer">
      <div ref={host} className="spell-canvas" />
      {labels.map((label) => (
        <span
          key={label.id}
          className={`spell-label font-display fx-${label.fx}`}
          style={{ left: label.x, top: label.y }}
        >
          {label.name}
        </span>
      ))}
    </div>
  );
}

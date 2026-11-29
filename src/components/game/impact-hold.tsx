import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { heldDamage, type CombatResult } from "@/game/combat";

type Shown = { uid: string; hp: number; maxHp: number; shield?: number; alive: boolean };
type Presented = { hp: number; shield: number; alive: boolean; struck: boolean };

const ImpactContext = createContext<{
  epoch: number;
  present: (unit: Shown) => Presented;
  release: (key: string, uid: string, stamp: number) => void;
} | null>(null);

export function ImpactHold({
  combat,
  frame,
  children,
}: {
  combat: CombatResult | null;
  frame: number;
  children: ReactNode;
}) {
  const [landed, setLanded] = useState<string[]>([]);
  const [struck, setStruck] = useState<string[]>([]);
  const epoch = useRef(0);
  const seenCombat = useRef(combat);
  if (seenCombat.current !== combat) {
    seenCombat.current = combat;
    epoch.current += 1;
    if (landed.length) setLanded([]);
    if (struck.length) setStruck([]);
  }
  const hold = useMemo(
    () => (combat ? heldDamage(combat, frame, new Set(landed)) : new Map()),
    [combat, frame, landed],
  );
  const release = useCallback((key: string, uid: string, stamp: number) => {
    if (stamp !== epoch.current) return;
    setLanded((ids) => (ids.includes(key) ? ids : [...ids, key]));
    setStruck((ids) => (ids.includes(uid) ? ids : [...ids, uid]));
    window.setTimeout(() => {
      if (stamp !== epoch.current) return;
      setStruck((ids) => ids.filter((id) => id !== uid));
    }, 280);
  }, []);
  const present = useCallback(
    (unit: Shown): Presented => {
      const pending = hold.get(unit.uid);
      const hp = Math.min(unit.maxHp, unit.hp + (pending?.hp ?? 0));
      const shield = (unit.shield ?? 0) + (pending?.shield ?? 0);
      return {
        hp,
        shield,
        alive: unit.alive || hp > 0,
        struck: struck.includes(unit.uid),
      };
    },
    [hold, struck],
  );
  return (
    <ImpactContext.Provider value={{ epoch: epoch.current, present, release }}>
      {children}
    </ImpactContext.Provider>
  );
}

export function useImpactHold() {
  return useContext(ImpactContext);
}

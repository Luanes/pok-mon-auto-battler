import { useCallback, useEffect, useReducer, useState } from "react";
import { Heart, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialState, placement, reducer } from "@/game/state";
import { Board } from "./Board";
import { Bench, Opponents, Shop, Synergies } from "./Panels";
import { Sprite } from "./bits";
import { UnitCard } from "./UnitCard";
import { Digivolution } from "./Digivolution";
import type { Loc } from "@/game/state";
import type { PokeType } from "@/game/data";

export function Game() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [frame, setFrame] = useState(0);
  const [highlightField, setHighlightField] = useState<PokeType | null>(null);
  const [inspect, setInspect] = useState<{ defId: number; star: 1 | 2 | 3; loc: Loc | null } | null>(null);
  const onInspect = (defId: number, star: 1 | 2 | 3, loc: Loc | null) => setInspect({ defId, star, loc });
  const combat = state.combat;
  const done = combat ? frame >= combat.frames.length - 1 : false;
  const evolution = state.digivolutions[0];
  const completeEvolution = useCallback((id: string) => dispatch({ type: "DIGIVOLUTION_DONE", id }), []);

  useEffect(() => {
    if (!combat) return;
    setFrame(0);
    const id = setInterval(() => setFrame((f) => Math.min(f + 1, combat.frames.length - 1)), 55);
    return () => clearInterval(id);
  }, [combat]);

  if (state.phase === "title") {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <div className="text-center">
          <div className="mb-6 flex justify-center gap-2">
            {[1, 2, 65, 57, 56].map((id) => (
              <Sprite key={id} id={id} star={3} size={80} />
            ))}
          </div>
          <p className="digi-code mb-2 text-xs">01000100 · DIGITAL WORLD · 01010100</p>
          <h1 className="digi-title font-display text-5xl md:text-7xl">Digi Tactics</h1>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Build a team, stack field bonuses, merge three of a kind, and outlast seven rival Tamers in auto-battles.
          </p>
          <Button size="lg" className="mt-8 font-display" onClick={() => dispatch({ type: "NEW_GAME", seed: Date.now() >>> 0 })}>
            Start game
          </Button>
        </div>
      </main>
    );
  }

  if (state.phase === "over") {
    const place = state.hp > 0 ? 1 : placement(state);
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div className="panel p-10">
          <h1 className="font-display text-5xl text-accent">{place === 1 ? "Digi Champion!" : `#${place} place`}</h1>
          <p className="mt-3 text-muted-foreground">You lasted {state.round - 1} rounds.</p>
          <Button size="lg" className="mt-6 font-display" onClick={() => dispatch({ type: "NEW_GAME", seed: Date.now() >>> 0 })}>
            Play again
          </Button>
        </div>
      </main>
    );
  }

  const oppName = state.opponent != null ? state.bots[state.opponent].name : null;
  const won = combat?.winner === 0;

  return (
    <main className="mx-auto flex min-h-screen max-w-[1400px] flex-col gap-3 p-3">
      <header className="panel flex items-center justify-between px-4 py-2">
        <span className="flex items-baseline gap-3"><span className="digi-title font-display text-lg">Digi Tactics</span><span className="digi-code hidden text-[10px] md:inline">DIGITAL WORLD</span></span>
        <span className="font-display">Round {state.round}</span>
        <span className="flex items-center gap-1 font-semibold"><Heart className="h-4 w-4 text-primary" /> {state.hp}</span>
      </header>

      <div className="grid flex-1 grid-cols-[220px_1fr_200px] gap-3">
        <Synergies state={state} onHighlight={setHighlightField} />
        <div className="relative flex flex-col">
          <div className="text-center text-sm text-muted-foreground">
            {oppName ? <>vs <span className="font-semibold text-foreground">{oppName}</span></> : "Drag Digimon onto the green tiles"}
            <span className="ml-3">Team {state.board.length}/{state.level}</span>
          </div>
          <Board state={state} dispatch={dispatch} combat={combat} frame={frame} onInspect={onInspect} highlightField={highlightField} />
          {state.phase === "planning" && (
            <div className="mt-2 flex flex-col items-center gap-1">
              {state.log && <p className="text-sm text-gold">{state.log}</p>}
              <Button size="lg" className="font-display" disabled={state.board.length === 0} onClick={() => dispatch({ type: "FIGHT" })}>
                <Swords /> Fight!
              </Button>
            </div>
          )}
          {combat && done && (
            <div className="absolute inset-0 grid place-items-center">
              <div className="panel p-6 text-center">
                <h2 className="font-display text-3xl text-accent">{combat.winner === null ? "Draw" : won ? "Victory!" : "Defeat"}</h2>
                <Button className="mt-4" onClick={() => dispatch({ type: "COMBAT_DONE" })}>Continue</Button>
              </div>
            </div>
          )}
        </div>
        <Opponents state={state} />
      </div>

      <Bench state={state} dispatch={dispatch} onInspect={onInspect} highlightField={highlightField} />
      {inspect && (
        <UnitCard
          defId={inspect.defId}
          star={inspect.star}
          onClose={() => setInspect(null)}
          onSell={
            inspect.loc && (inspect.loc.zone === "bench" || state.phase === "planning")
              ? () => {
                  if (inspect.loc) dispatch({ type: "SELL", from: inspect.loc });
                  setInspect(null);
                }
              : undefined
          }
        />
      )}
      <Shop state={state} dispatch={dispatch} highlightField={highlightField} onInspect={(id) => onInspect(id, 1, null)} />
      {evolution && <Digivolution key={evolution.id} evolution={evolution} onComplete={completeEvolution} />}
    </main>
  );
}

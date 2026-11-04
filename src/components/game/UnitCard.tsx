import { useState } from 'react';
import { Coins, Heart, Swords, Shield, Gauge, Crosshair, Zap, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { baseStats, DEF_BY_ID } from '@/game/data';
import { cost, sellValue } from '@/game/rules';
import { moveOf, PATTERN_LABEL, skillDescription } from '@/game/moves';
import { cn } from '@/lib/utils';
import { Sprite, Stars, TypeBadge } from './bits';

export function UnitCard({defId, star, onClose, onSell}: {defId:number; star:1|2|3; onClose:()=>void; onSell?: (()=>void)|undefined}) {
  const [stage,setStage]=useState<1|2|3>(star);
  const def=DEF_BY_ID.get(defId);
  if(!def) return null;
  const s=baseStats(def,stage), move=moveOf(defId,stage), c=cost(defId);
  const stats = [
    {name:'Health', value:s.maxHp, icon:Heart}, {name:'Attack', value:s.atk, icon:Swords},
    {name:'Armor', value:s.def, icon:Shield}, {name:'Attack speed', value:`${s.as.toFixed(2)}/s`, icon:Gauge},
    {name:'Attack range', value:`${s.range} hex${s.range>1?'es':''}`, icon:Crosshair},
    {name:'Cast energy', value:s.maxMana, icon:Zap},
  ];
  return <Dialog open onOpenChange={open=>{if(!open)onClose();}}>
    <DialogContent className="unit-dossier max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl gap-0 overflow-y-auto p-0">
      <div className="border-b border-border px-5 py-4 pr-12">
        <p className="mb-1 font-mono text-xs text-accent">DIGIMON DATA · #{String(defId).padStart(3,'0')}</p>
        <DialogTitle className="break-words font-display text-xl">{def.names[stage-1]}</DialogTitle>
        <DialogDescription className="mt-1">{c} gold · {stage===star?'Current form':'Evolution preview'}</DialogDescription>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[150px_1fr]">
        <div className="flex flex-col items-center justify-center gap-2">
          <Stars n={stage}/><Sprite id={defId} star={stage} size={112}/>
          <div className="flex flex-wrap justify-center gap-1">{def.types.map(t=><TypeBadge key={t} t={t}/>)}</div>
        </div>
        <dl className="grid grid-cols-2 gap-x-5">
          {stats.map(({name,value,icon:Icon})=><div key={name} className="border-b border-border/50 py-2">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon className="h-3.5 w-3.5"/>{name}</dt>
            <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
          </div>)}
        </dl>
      </div>
      <section className={cn('dossier-skill mx-5 border-l-4 bg-secondary/50 p-3',`fx-${move.fx}`)}>
        <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="flex items-center gap-2 font-display text-sm"><Sparkles className="h-4 w-4"/>{move.name}</h4><span className="text-xs text-muted-foreground">{PATTERN_LABEL[move.pattern]}</span></div>
        <p className="mt-2 text-sm leading-relaxed">{skillDescription(move,s.power)}</p>
        <p className="mt-2 text-xs text-muted-foreground">Skill power {s.power} · Damage before armor</p>
      </section>
      <section className="p-5">
        <h4 className="mb-3 font-display text-sm text-accent">Evolution line</h4>
        <div className="grid grid-cols-3 gap-1" role="group" aria-label="Evolution forms">
          {([1,2,3] as const).map(n=><Button key={n} variant={stage===n?'secondary':'ghost'} className="h-auto min-w-0 flex-col gap-1 px-1 py-2" aria-pressed={stage===n} aria-label={`Inspect ${def.names[n-1]}`} onClick={()=>setStage(n)}>
            <Sprite id={defId} star={n} size={48}/><Stars n={n}/><span className="w-full break-words whitespace-normal text-xs">{def.names[n-1]}</span>
            <span className="text-[10px] text-muted-foreground">{n===star?'Owned':n>star?`${3**(n-star)} current copies`:'Previous form'}</span>
          </Button>)}
        </div>
        <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-xs tabular-nums"><thead><tr className="border-b border-border text-muted-foreground"><th className="py-2 font-normal">Stat</th>{[1,2,3].map(n=><th key={n} className="py-2 text-right font-normal">{n}★</th>)}</tr></thead>
          <tbody>{(['maxHp','atk','def','as','range','maxMana','power'] as const).map((key,i)=><tr key={key} className="border-b border-border/40"><th className="py-1.5 font-normal text-muted-foreground">{['Health','Attack','Armor','Attacks / sec','Range (hexes)','Cast energy','Skill power'][i]}</th>{[1,2,3].map(n=><td key={n} className={cn('py-1.5 text-right',n===stage&&'font-semibold text-accent')}>{key==='as'?baseStats(def,n)[key].toFixed(2):baseStats(def,n)[key]}</td>)}</tr>)}</tbody>
        </table></div>
        {onSell && <Button className="mt-4 w-full" onClick={onSell}><Coins/>Sell {def.names[star-1]} for {sellValue(c,star)} gold</Button>}
      </section>
    </DialogContent>
  </Dialog>;
}

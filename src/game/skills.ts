import type { Move } from './moves';

export interface SkillUnit { uid: string; row: number; col: number; hp: number; maxHp: number }
function point(u: SkillUnit) { return {x: u.col + (u.row & 1) * 0.5, y: u.row * Math.sqrt(3) / 2}; }
function distance(a: SkillUnit, b: SkillUnit) {
  const cube = (u: SkillUnit) => { const x = u.col - (u.row - (u.row & 1)) / 2; return [x, -x-u.row, u.row]; };
  const ac=cube(a), bc=cube(b);
  return Math.max(...ac.map((v,i)=>Math.abs(v-bc[i])));
}
/** Select actual recipients once; the replay renders exactly these same recipients. */
export function skillTargets<T extends SkillUnit>(move: Move, caster: T, target: T, enemies: T[], allies: T[]): T[] {
  const nearest = (origin: T, list: T[]) => [...list].sort((a,b)=>distance(origin,a)-distance(origin,b)||a.uid.localeCompare(b.uid));
  if (move.pattern === 'heal') return [...allies].sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.uid.localeCompare(b.uid)).slice(0,move.targets);
  if (move.pattern === 'shield') return allies.filter(a=>distance(caster,a)<=1);
  if (['burst','poison','nova'].includes(move.pattern)) return enemies.filter(e=>distance(target,e)<=move.radius);
  if (move.pattern === 'volley') return nearest(caster,enemies).slice(0,move.targets);
  if (move.pattern === 'chain') {
    const result=[target]; let last=target;
    while(result.length<move.targets) {
      const next=nearest(last,enemies.filter(e=>!result.includes(e)&&distance(last,e)<=3))[0];
      if(!next) break; result.push(next); last=next;
    }
    return result;
  }
  if (move.pattern === 'line' || move.pattern === 'cone') {
    const a=point(caster), b=point(target), dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy)||1;
    return enemies.filter(e=> {
      const p=point(e), x=p.x-a.x,y=p.y-a.y;
      const along=(x*dx+y*dy)/length, across=Math.abs(x*dy-y*dx)/length;
      return along>0 && (move.pattern==='line' ? across<=0.48 : distance(caster,e)<=move.radius && across<=along*0.65+0.2);
    });
  }
  return [target];
}
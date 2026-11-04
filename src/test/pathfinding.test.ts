import { describe, expect, it } from 'vitest';
import { simulate } from '../game/combat';
describe('movement around allies', () => {
  it('takes a detour when every closer neighbor is blocked by an ally', () => {
    const home = [
      {uid:'a-trapped',defId:6,star:1 as const,row:1,col:3},
      ...[[0,2],[0,3],[0,4],[1,2],[1,4]].map(([row,col],i)=>({uid:`z-block${i}`,defId:12,star:1 as const,row,col})),
    ];
    const fight=simulate(home,[{uid:'enemy',defId:12,star:3,row:0,col:3}],42);
    const initial=fight.frames[0].find(u=>u.uid==='a-trapped');
    const moved=fight.frames.slice(1,5).some(f=>f.some(u=>u.uid==='a-trapped'&&(u.row!==initial?.row||u.col!==initial?.col)));
    expect(moved).toBe(true);
  });
});

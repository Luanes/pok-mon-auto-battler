import { describe,it,expect } from 'vitest';
import { skillTargets } from '../game/skills';
import { moveOf } from '../game/moves';
import { ROSTER } from '../game/data';
import { simulate } from '../game/combat';
const unit=(uid:string,row:number,col:number,hp=100)=>({uid,row,col,hp,maxHp:100});
describe('signature skill rules',()=>{
 it('area damage includes nearby enemies but not distant ones',()=>{
  const caster=unit('caster',4,3),target=unit('target',2,3),near=unit('near',2,4),far=unit('far',0,0);
  expect(skillTargets(moveOf(7),caster,target,[target,near,far],[caster]).map(u=>u.uid)).toEqual(['target','near']);
 });
 it('a piercing line hits aligned enemies and excludes off-axis ones',()=>{
  const caster=unit('caster',4,3),target=unit('target',2,3),behind=unit('behind',0,3),off=unit('off',2,5);
  expect(skillTargets(moveOf(58),caster,target,[target,behind,off],[caster]).map(u=>u.uid)).toEqual(['target','behind']);
 });
 it('cone hits enemies in front but not behind the caster',()=>{
  const caster=unit('caster',4,3),target=unit('target',2,3),side=unit('side',2,4),back=unit('back',5,3);
  expect(skillTargets(moveOf(1,2),caster,target,[target,side,back],[caster]).map(u=>u.uid)).toEqual(['target','side']);
 });
 it('chain lightning visits distinct enemies and does not jump beyond 3 hexes',()=>{
  const caster=unit('caster',4,3),target=unit('target',2,3),near=unit('near',2,4),far=unit('far',0,0);
  expect(skillTargets(moveOf(19),caster,target,[target,near,far],[caster]).map(u=>u.uid)).toEqual(['target','near']);
 });
 it('healing selects the two most injured allies at one star',()=>{
  const caster=unit('caster',4,3),a=unit('a',3,3,20),b=unit('b',3,4,60);
  expect(skillTargets(moveOf(20),caster,a,[],[caster,b,a]).map(u=>u.uid)).toEqual(['a','b']);
 });
 it('every roster form has a profile and uses twelve distinct mechanics',()=>{
  const patterns=new Set<string>();
  for(const def of ROSTER) for(const star of [1,2,3]) {const move=moveOf(def.id,star);expect(move.name).not.toBe('Digi Strike');patterns.add(move.pattern);}
  expect(patterns.size).toBe(12);
 });
 it('evolution changes signature moves and mechanics where appropriate',()=>{
  expect(moveOf(1,2).name).toBe('Pepper Breath');expect(moveOf(1,3).name).toBe('Mega Flame');
  expect(moveOf(57,1).pattern).toBe('cone');expect(moveOf(57,3).pattern).toBe('line');
 });
 it('replays the entire varied fight identically from a shared seed',()=>{
  const home=[{uid:'a',defId:19,star:3 as const,row:0,col:3},{uid:'b',defId:62,star:2 as const,row:1,col:3}];
  const away=[{uid:'c',defId:57,star:2 as const,row:0,col:3},{uid:'d',defId:20,star:3 as const,row:1,col:3}];
  const fight=simulate(home,away,42);expect(simulate(home,away,42)).toEqual(fight);
  expect(fight.events.flat().some(e=>e.kind==='cast'&&e.targets?.length)).toBe(true);
 });
 it('poison remains active after the cast and deals ongoing damage',()=>{
  const fight=simulate([{uid:'a',defId:62,star:3,row:0,col:3}],[{uid:'b',defId:48,star:3,row:0,col:3}],42);
  const cast=fight.events.findIndex(events=>events.some(e=>e.from==='a'&&e.pattern==='poison'));
  expect(cast).toBeGreaterThan(0);
  const before=fight.frames[cast].find(u=>u.uid==='b');
  const after=fight.frames[cast+1].find(u=>u.uid==='b');
  expect(after?.poisoned).toBe(true);
  expect(after?.hp).toBeLessThan(before?.hp ?? 0);
 });
 it('immobilization prevents its victim moving or attacking during the effect',()=>{
  const fight=simulate([{uid:'a',defId:59,star:1,row:0,col:3}],[{uid:'b',defId:48,star:3,row:0,col:3}],42);
  const cast=fight.events.findIndex(events=>events.some(e=>e.from==='a'&&e.pattern==='freeze'));
  expect(cast).toBeGreaterThan(0);
  const stunned=fight.frames[cast+1].find(u=>u.uid==='b');
  expect(stunned?.stunned).toBe(true);
  expect(fight.events[cast+1].some(e=>e.from==='b')).toBe(false);
  expect(stunned?.row).toBe(fight.frames[cast].find(u=>u.uid==='b')?.row);
 });
});

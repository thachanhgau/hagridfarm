import test from 'node:test';import assert from 'node:assert/strict';
import {DRAGON} from './garden-spring.mjs';
import {GARDEN_STAGES,stageContains} from './garden-growth.mjs';
import {GARDEN_MAPS,plotGround} from './garden-maps.mjs';
test('the Lý dragon stays inside the smallest garden and off every plot',()=>{
 for(const [c,r] of [...DRAGON.stops,DRAGON.sleep]){
  assert.ok(stageContains(GARDEN_STAGES[0],c,r+.5),`${c},${r}`);
  for(const map of Object.values(GARDEN_MAPS))for(const p of map.plots){const g=plotGround(p);assert.ok(!(c>=g.c0&&c<=g.c1&&r>=g.r0&&r<=g.r1),`${c},${r} on plot ${p}`);}
 }
});

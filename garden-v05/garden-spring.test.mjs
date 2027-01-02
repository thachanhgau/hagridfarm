import test from 'node:test';import assert from 'node:assert/strict';
import {BLESSING,DRAGON,blessedEntry} from './garden-spring.mjs';
import {GARDEN_STAGES,stageContains} from './garden-growth.mjs';
import {GARDEN_MAPS,plotGround} from './garden-maps.mjs';
test('the Lý dragon stays inside the smallest garden and off every plot',()=>{
 for(const [c,r] of [...DRAGON.stops,DRAGON.sleep]){
  assert.ok(stageContains(GARDEN_STAGES[0],c,r+.5),`${c},${r}`);
  for(const map of Object.values(GARDEN_MAPS))for(const p of map.plots){const g=plotGround(p);assert.ok(!(c>=g.c0&&c<=g.c1&&r>=g.r0&&r<=g.r1),`${c},${r} on plot ${p}`);}
 }
});
test('the blessing crosses the whole map, lets its pearl land, and ripens every crop on the way',()=>{
 const W=2560,entry={species:'daisy',plantedAt:0,growMs:1000},ripe=(x,clock)=>{const e=blessedEntry(entry,x,W,clock,5000);return 5000-e.plantedAt>=e.growMs;};
 assert.equal(ripe(W,0),false);
 assert.ok(ripe(0,BLESSING.ms-1)&&ripe(W,BLESSING.ms/2)&&!ripe(0,BLESSING.ms/2));
 assert.ok((W+100)/BLESSING.speed+BLESSING.from+BLESSING.drop<BLESSING.ms);
 assert.equal(entry.plantedAt,0);
});

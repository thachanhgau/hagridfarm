import test from 'node:test';import assert from 'node:assert/strict';
import {BLESSING,DRAGON,beginBlessing,blessText,blessedEntry,blessingTime,dragonNudge,dragonObjects,eggSpot} from './garden-dragon.mjs';
import {GARDEN_STAGES,stageContains} from './garden-growth.mjs';
import {GARDEN_MAPS,plotGround} from './garden-maps.mjs';
const iso=(c,r)=>[1120+(c-r)*32,300+(c+r)*16],W=2560;
test('the hatchling and its egg stay inside the smallest garden and off every plot',()=>{
 const inside=(c,r,maps=Object.values(GARDEN_MAPS))=>{
  assert.ok(stageContains(GARDEN_STAGES[0],c,r),`${c},${r}`);
  for(const map of maps)for(const p of map.plots){const g=plotGround(p);assert.ok(!(c>=g.c0&&c<=g.c1&&r>=g.r0&&r<=g.r1),`${c},${r} on plot ${p}`);}
 };
 for(const [c,r] of [...DRAGON.stops,DRAGON.sleep])inside(c,r+.5);
 for(const id of Object.keys(GARDEN_MAPS)){globalThis.FARM_SCENE={layoutMap:id};inside(...eggSpot(),[GARDEN_MAPS[id]]);}
 delete globalThis.FARM_SCENE;
});
test('the egg comes with the third letter, hatches into the dragon and steps aside for the December hearth',()=>{
 const ids=(view,o)=>dragonObjects(iso,5000,view,o).map(x=>x.id+' '+x.asset.file.split('/').pop());
 assert.deepEqual(ids(null),[]);assert.deepEqual(ids({egg:null}),[]);
 assert.deepEqual(ids({egg:{stage:2,hatched:false}}),['ly-egg trung-2.png']);
 const grown={egg:{stage:4,hatched:true}},shown=ids(grown,{night:true});
 assert.deepEqual(shown,['ly-egg trung-vo.png','ly con-sleep.png']);
 assert.deepEqual(ids(grown,{night:true,hearth:true}),['ly con-sleep.png']);
});
test('each crop ripens as the pearl passes, and the small pearl lands before the blessing ends',()=>{
 const before={id:'a',species:'daisy',plantedAt:4000,growMs:1000},after={...before,plantedAt:0};
 const lands=beginBlessing([{slots:[before]}],iso,W,100),seen=(x,t)=>blessedEntry(after,0,0,x,W,t).plantedAt;
 assert.ok(lands<BLESSING.ms,String(lands));
 assert.equal(seen(W,0),4000);assert.equal(seen(W,BLESSING.ms/2),0);assert.equal(seen(0,BLESSING.ms/2),4000);assert.equal(seen(0,BLESSING.ms-1),0);
 assert.equal(blessedEntry({...after,id:'b'},0,0,W,W,0).plantedAt,0,'a crop sown since is left alone');
 assert.equal(blessingTime(50),0);assert.equal(blessingTime(600),500);assert.equal(blessingTime(100+BLESSING.ms),null);
});
test('the lines name only what happened',()=>{
 const gift={amount:3,label:'Nước phép'},rain={crops:0,trees:0,sick:0,soil:0};
 assert.equal(blessText({rain,gift}),'Rồng Lý ban phúc. Ngọc lộc: 3 Nước phép.');
 assert.equal(blessText({rain:{...rain,crops:9,soil:1},gift,sure:true}),'Rồng Lý ban phúc: 9 cây chín, 1 thửa đất hồi sức. Ngọc lộc lần thứ chín: 3 Nước phép.');
 assert.equal(dragonNudge(null),'');assert.equal(dragonNudge({letters:{ready:false},egg:{hatched:true},bless:{today:true}}),'');
 assert.match(dragonNudge({letters:{ready:true},egg:null}),/cú đưa thư/);
});

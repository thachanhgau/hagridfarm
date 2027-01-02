import test from 'node:test';import assert from 'node:assert/strict';
import {BLESSING,DRAGON,DRAGON_FILES,beginBlessing,blessText,blessedEntry,blessingTime,dragonNudge,dragonObjects,drawBlessing,drawDragon,eggSpot} from './garden-dragon.mjs';
import fs from 'node:fs';
import {HD_ART} from './hd-art-all.mjs';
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
 const ids=(view,o)=>dragonObjects(iso,6000,view,o).map(x=>x.id+' '+x.asset.file.split('/').pop());
 assert.deepEqual(ids(null),[]);assert.deepEqual(ids({egg:null}),[]);
 assert.deepEqual(ids({egg:{stage:2,hatched:false}}),['ly-egg trung-2.png']);
 const grown={egg:{stage:4,hatched:true}},shown=ids(grown,{night:true});
 assert.deepEqual(shown,['ly-egg trung-vo.png','ly con-sleep.png']);
 assert.deepEqual(ids(grown,{night:true,hearth:true}),['ly con-sleep.png']);
});
test('the hatchling shows its back when it walks away, and every pose it takes has its picture, plain and sharp',()=>{
 const view={egg:{stage:4,hatched:true}},seen=new Set(),has=f=>fs.existsSync(new URL(f,import.meta.url));
 for(const o of [{},{night:true},{cheering:true}])for(let clock=60;clock<50000;clock+=60){
  const [now,next]=[clock,clock+20].map(t=>dragonObjects(iso,t,view,o)[1]),name=now.asset.file.split('/').pop().slice(4,-4),dy=next.feet[0]+next.feet[1]-now.feet[0]-now.feet[1];seen.add(name);
  if(/^(back|walk)/.test(name)&&Math.abs(dy)>.001)assert.equal(name.startsWith('back'),dy<0,`${name} at ${clock}`);
 }
 assert.equal(seen.size,19,[...seen].join(' '));
 for(const f of DRAGON_FILES)assert.ok(has(f),f);
 for(const name of seen)assert.ok(has(HD_ART[`environment/spring/rong/con-${name}.png`].file),name);
});
test('a pose still loading shows as the plain one, with all of them asked for at once',()=>{
 const view={egg:{stage:4,hatched:true}},asked=new Set(),image=f=>{asked.add(f);return f.endsWith('con-idle.png')||null;};
 for(let clock=60;clock<25000;clock+=60)assert.equal(dragonObjects(iso,clock,view,{image})[1].asset.file,'environment/spring/rong/con-idle.png');
 assert.equal(asked.size,19);
});
test('the grown dragon fades out before the edge of the map can cut it',()=>{
 let tx=0,sx=1,full=0;const image=()=>({width:384,height:256}),c={globalAlpha:1,save(){this.was=this.globalAlpha;},restore(){this.globalAlpha=this.was;},translate(x){tx=x;},scale(x){sx=x;},
  fillRect(){},createRadialGradient:()=>({addColorStop(){}}),drawImage(i,sx0,sy0,w,h,dx){const x=tx+dx*sx;if(x<9||x>W-9)assert.equal(this.globalAlpha,0,`strip at ${x}`);if(this.globalAlpha===1)full++;}};
 for(let t=1;t<400000;t+=200)drawDragon(c,image,W,t);assert.ok(full>1000);full=0;
 for(let t=0;t<BLESSING.ms;t+=100){c.globalAlpha=1;drawBlessing(c,image,W,1400,t,t,iso);}assert.ok(full>1000);
});
test('the grown dragon swims, turns to the garden and flies off, in the sky and in the blessing',()=>{
 const drawn=new Set(),image=f=>({f,width:384,height:256}),c=new Proxy({},{get:(_,k)=>k==='drawImage'?i=>drawn.add(i.f.split('/').pop().slice(0,-4)):k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
 for(let t=1;t<400000;t+=90)drawDragon(c,image,W,t);
 assert.deepEqual([...drawn].sort(),['bay-0','bay-1','bay-2','bay-3','lung','quay']);drawn.clear();
 for(let t=0;t<BLESSING.ms;t+=200)drawBlessing(c,image,W,1400,t,t,iso);
 assert.deepEqual([...drawn].sort(),['bay-0','bay-1','bay-2','bay-3','quay']);
 drawn.clear();drawDragon(c,f=>f.includes('lung')?null:image(f),W,2000);assert.equal(drawn.size,0,'waits for all its pictures');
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

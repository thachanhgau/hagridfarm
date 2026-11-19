import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {HD_ART} from './hd-art.mjs';
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read=f=>fs.readFile(new URL(f,import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const names=['patch','stage-1','stage-2','stage-3','stage-4','cracked'];
const metals=['gold','silver','bronze'];
const labels=['Cúp vàng bí rợ','Cúp bạc bí rợ','Cúp đồng bí rợ'];

test('three built-in ImageGen masters are hash-pinned',async()=>{
 const source=JSON.parse(await read('masters-items/pumpkin/provenance.json'));
 assert.deepEqual(source.records.map(r=>r.id),['pumpkin','cups','badge']);
 for(const r of source.records){assert.equal(hash(await read(r.master)),r.sha256);assert.equal(r.generator,'built-in image_gen');assert.ok(r.prompt);assert.ok(r.reference);}
});

test('six pumpkin and six cup frames: dimensions, alpha, safe edges, pivots and decoded-HD pipeline',async()=>{
 const {frames}=JSON.parse(await read('masters-items/pumpkin/export-receipt.json'));
 const files=names.map(n=>`environment/pumpkin/${n}.png`).concat(metals.flatMap(m=>['','_right'].map(s=>`decor-assets/native/ev_pumpkin_cup_${m}${s}.png`)));
 assert.deepEqual(frames.map(r=>r.file),files);
 for(const frame of frames){
  const cup=frame.file.includes('cup'),w=cup?64:160,h=cup?96:120;
  const bytes=await read(frame.file),meta=await sharp(bytes).metadata(),spec=HD_ART[frame.file];
  assert.equal(meta.width,w);assert.equal(meta.height,h);assert.ok(meta.hasAlpha);
  assert.equal(frame.pivotX,w/2);assert.equal(frame.pivotY,cup?80:100);assert.equal(hash(bytes),frame.sha256);
  assert.deepEqual(spec,{file:frame.hd,density:2,width:w,height:h});
  const hd=await read(spec.file),hm=await sharp(hd).metadata();
  assert.equal(hash(hd),frame.hdSha256);assert.equal(hm.width,w*2);assert.equal(hm.height,h*2);assert.ok(hm.hasAlpha);
  const actual=await sharp(bytes).ensureAlpha().raw().toBuffer();let opaque=0,transparent=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=actual[(y*w+x)*4+3];assert.ok(a===0||a===255);a?opaque++:transparent++;
   if(x===0||y===0||x===w-1||y===h-1)assert.equal(a,0,frame.file+' touches edge');
  }
  assert.ok(opaque>0&&transparent>0);
  if(frame.file==='environment/pumpkin/patch.png'){
   assert.equal(frame.bounds.w,120);
   assert.ok(frame.bounds.h>=52&&frame.bounds.h<=60,'soil must remain a shallow diamond without background haze');
  }
  const expected=await sharp(hd).ensureAlpha().resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
  for(let p=3;p<expected.length;p+=4){if(expected[p]<128)expected.fill(0,p-3,p+1);else expected[p]=255;}
  assert.ok(actual.equals(expected),'native must come from decoded HD: '+frame.file);
 }
 assert.equal(new Set(frames.map(r=>r.sha256)).size,12);
});

test('three event cup records match statue structure, atlas crops and HD atlas registrations',async()=>{
 const {items}=JSON.parse(await read('decor-assets-manifest.json'));
 const statue=items.find(r=>r.id==='ev_gnome_statue');
 for(const [i,metal]of metals.entries()){
  const rows=items.filter(r=>r.id===`ev_pumpkin_cup_${metal}`);assert.equal(rows.length,1);const item=rows[0];
  assert.deepEqual(Object.keys(item).sort(),Object.keys(statue).sort());
  assert.equal(item.label,labels[i]);assert.equal(item.group,'Bí rợ bự chảng');assert.equal(item.artRevision,'authored-pumpkin-20261119');
  for(const key of ['kind','collection','storeItem','rotatable','width','height','pivotX','pivotY','footprintTiles','angles','durations','framesIdentical'])assert.deepEqual(item[key],statue[key]);
  for(const [file,frames,rects]of [[item.file,item.frames,item.atlasRects],[item.rightFile,item.rightFrames,item.rightAtlasRects]]){
   assert.equal(frames.length,4);assert.equal(rects.length,4);
   for(let j=0;j<4;j++){
    const {x,y,w,h}=rects[j],atlas=frames[j],hd=HD_ART[atlas];assert.ok(hd);assert.equal(hd.density,2);
    assert.equal(hd.width,128);assert.equal(hd.height,96);
    const meta=await sharp(await read(hd.file)).metadata();assert.equal(meta.width,256);assert.equal(meta.height,192);assert.ok(meta.hasAlpha);
    assert.ok((await sharp(await read(atlas)).extract({left:x,top:y,width:w,height:h}).raw().toBuffer()).equals(await sharp(await read(file)).raw().toBuffer()));
   }
  }
 }
});

test('transparent lossless 28px badge and exact nearest-neighbour 4x preview',async()=>{
 const bytes=await read('../docs/codex-briefs/pumpkin-01-badge-bi-ro.webp'),meta=await sharp(bytes).metadata();
 assert.equal(meta.width,28);assert.equal(meta.height,28);assert.ok(meta.hasAlpha);assert.ok(bytes.includes(Buffer.from('VP8L')));
 const expected=await sharp(bytes).resize(112,112,{kernel:'nearest'}).raw().toBuffer();
 assert.ok(expected.equals(await sharp(await read('../docs/codex-briefs/pumpkin-01-badge-bi-ro@4x.png')).raw().toBuffer()));
});

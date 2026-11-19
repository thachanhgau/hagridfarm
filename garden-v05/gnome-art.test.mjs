import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {HD_ART} from './hd-art.mjs';
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read=f=>fs.readFile(new URL(f,import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const ids=['gnome_common','gnome_hat','gnome_beard','gnome_noel','gnome_mud','gnome_sleepy','gnome_gold'];
const poses=['wriggle-1','wriggle-2','fly','book'];

test('eight ImageGen masters are hash-pinned; all 28 gnome and two statue frames use registered HD',async()=>{
 const source=JSON.parse(await read('masters-items/gnomes/provenance.json'));
 const receipt=JSON.parse(await read('masters-items/gnomes/export-receipt.json'));
 assert.deepEqual(source.records.map(r=>r.id),[...ids,'ev_gnome_statue']);
 for(const r of source.records){assert.equal(hash(await read(r.master)),r.sha256);assert.equal(r.generator,'built-in image_gen');assert.ok(r.prompt);}
 const files=ids.flatMap(id=>poses.map(p=>`environment/gnomes/${id}/${p}.png`)).concat(['decor-assets/native/ev_gnome_statue.png','decor-assets/native/ev_gnome_statue_right.png']);
 assert.deepEqual(receipt.frames.map(r=>r.file),files);
 const unique=new Set();
 for(const frame of receipt.frames){
  const statue=frame.file.includes('ev_gnome_statue'),w=statue?64:80,h=statue?96:80;
  const native=await read(frame.file),meta=await sharp(native).metadata(),hd=HD_ART[frame.file];
  assert.equal(meta.width,w);assert.equal(meta.height,h);assert.equal(meta.hasAlpha,true);
  assert.equal(frame.pivotX,w/2);assert.equal(frame.pivotY,statue?80:76);
  assert.equal(hash(native),frame.sha256);unique.add(frame.sha256);
  assert.deepEqual(hd,{file:frame.hd,density:2,width:w,height:h});
  const hdBytes=await read(hd.file),hm=await sharp(hdBytes).metadata();
  assert.equal(hash(hdBytes),frame.hdSha256);assert.equal(hm.width,w*2);assert.equal(hm.height,h*2);assert.ok(hm.hasAlpha);
  const actual=await sharp(native).raw().toBuffer();let transparent=0,opaque=0;
  for(let p=3;p<actual.length;p+=4){assert.ok(actual[p]===0||actual[p]===255);actual[p]?opaque++:transparent++;}
  assert.ok(transparent>0&&opaque>0);
  const expected=await sharp(hdBytes).ensureAlpha().resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
  for(let p=3;p<expected.length;p+=4){if(expected[p]<128)expected.fill(0,p-3,p+1);else expected[p]=255;}
  assert.ok(actual.equals(expected),'native must come from decoded HD: '+frame.file);
  if(!statue){assert.ok(frame.bounds.h>=34&&frame.bounds.h<=44);assert.ok(frame.bounds.w<=44);assert.equal(frame.bounds.y+frame.bounds.h,76);}
 }
 assert.equal(unique.size,30);
});

test('statue is one rotatable event gift with correct atlas, pivot and footprint',async()=>{
 const {items}=JSON.parse(await read('decor-assets-manifest.json'));
 const rows=items.filter(r=>r.id==='ev_gnome_statue');assert.equal(rows.length,1);
 const item=rows[0];
 assert.equal(item.kind,'decor');assert.equal(item.collection,'event');assert.equal(item.label,'Tượng ma lùm');assert.equal(item.group,'Sổ ma lùm');
 assert.equal(item.storeItem,false);assert.equal(item.rotatable,true);assert.deepEqual(item.footprintTiles,[1,1]);assert.deepEqual(item.angles,['default','right']);
 assert.equal(item.width,64);assert.equal(item.height,96);assert.equal(item.pivotX,32);assert.equal(item.pivotY,80);assert.equal(item.artRevision,'authored-gnome-20261119');
 for(const [file,frames,rects]of [[item.file,item.frames,item.atlasRects],[item.rightFile,item.rightFrames,item.rightAtlasRects]]){
  assert.equal(frames.length,4);assert.equal(rects.length,4);
  for(let i=0;i<4;i++){
   const {x,y,w,h}=rects[i],atlas=frames[i],spec=HD_ART[atlas];assert.ok(spec);assert.equal(spec.density,2);
   const m=await sharp(await read(spec.file)).metadata();assert.equal(m.width,spec.width*2);assert.equal(m.height,spec.height*2);
   const crop=await sharp(await read(atlas)).extract({left:x,top:y,width:w,height:h}).raw().toBuffer();
   assert.ok(crop.equals(await sharp(await read(file)).raw().toBuffer()));
  }
 }
});

// Gói ảnh (đại tu Đợt 6, 24/12/2026): what goes into each image pack. build-runtime-webp.mjs calls this after converting the
// art, so new pictures join their pack by themselves. A pack holds only what is drawn together: a picture nobody needs yet
// takes the line from one that is on screen. The big decorations, hut and pond HD files stay single.
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const STILL='#\\d+,\\d+,\\d+,\\d+$'; // one cell of a motion sheet, for a tray icon: `<sheet>.png#x,y,w,h` (ui-utils icon())
// kind, name, source files (an image goes to the first row of a kind that matches).
const PACKS=[
 ['scene','nen','^(environment/(forest-v06|layers)/|native/daisy/frame-04\\.|native-levels/clover/frame-04\\.)'], // the ground: scene-renderer groundFiles
 ['scene','tuyet','^environment/winter/'],
 ['scene','nhan-vat','^native-complete-objects/(fang|gardener_friend|owl_post)/'],
 ['scene','gia-tinh','^environment/(elves|friends|bubbles)/'],
 ['scene','cong-trinh','^(environment/plot-props/|native-complete-objects/|decor-assets/native/decor_cauldron_f\\d)'],
 ['scene','bia-rung','^environment/edge/'],
 ['hd','nhan-vat-2x','^native-complete-objects/(fang|gardener_friend|owl_post)/'],
];
const TRAY='^(native(-levels)?/[^/]+/(frame-0[47]|flow-v1-4)\\.png$|native-items/harvest_[^/]+/|creature-motion-assets/.*'+STILL+')';
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');

export async function buildImagePacks({root,sharp,manifest,check=false}){
 const at=file=>path.join(root,file),read=file=>fs.readFile(at(file));
 const {HD_ART}=await import('./hd-art-all.mjs');
 const published=new Map([...manifest.images.map(i=>[i.source,i.file]),...manifest.existingWebp.map(i=>[i.file,i.file])]);
 const sources=manifest.images.map(i=>i.source),hdOf=source=>HD_ART[source]?.file.replace(/^\.\//,'');
 const packs=[];
 for(const [kind,name,rule] of PACKS){
  const files=sources.filter(file=>PACKS.find(p=>p[0]===kind&&new RegExp(p[2]).test(file))?.[1]===name);
  const keys=kind==='hd'?files.map(hdOf).filter(Boolean):files;
  packs.push({kind,name,rule,images:await Promise.all(keys.map(async key=>[key,await read(published.get(key))]))});
 }
 // Tray icons: what icon(items,id,3) shows of every crop and creature, and the harvest. The items as the page has them.
 const page=(await read('index.html')).toString(),window={};window.window=window;
 for(const [,file] of page.matchAll(/<script src="([\w-]+\.js)/g))if(file!=='decor-assets-manifest.js')vm.runInNewContext((await read(file)).toString(),window);
 globalThis.FARM_SCENE=window.FARM_SCENE;globalThis.FARM_MOTION=window.FARM_MOTION;
 await import('./scene-renderer.mjs');
 const one=[],two=[],rule=new RegExp(TRAY),harvest=sources.filter(file=>file.startsWith('native-items/harvest_'));
 const icons=globalThis.FARM_MOTION.items.map(item=>item.frames?.[3]).filter(Boolean).map(frame=>typeof frame==='string'?{file:frame}:frame);
 for(const {file,atlasRect:r} of [...icons,...harvest.map(file=>({file}))]){
  const source=file.replace(/^\.\//,'').replace(/\?.*/,''),hd=HD_ART[source],cell=r?`#${r.x},${r.y},${r.w},${r.h}`:'';
  if(!rule.test(source+cell)||!published.has(source)){console.log(`tray icon stays single: ${source}${cell}`);continue;}
  const cut=async(key,d=1)=>r?sharp(await read(key)).extract({left:r.x*d,top:r.y*d,width:r.w*d,height:r.h*d}).webp({lossless:true,exact:true,effort:6}).toBuffer():read(published.get(key));
  one.push([source+cell,await cut(source)]);
  if(hd)two.push([hdOf(source)+cell,await cut(hdOf(source),hd.density)]);
 }
 packs.push({kind:'tray1',name:'khay',rule:TRAY,images:one},{kind:'tray2',name:'khay-2x',rule:TRAY,images:two});
 const out=packs.map(({kind,name,rule,images})=>{
  assert.ok(images.length,`${name}: empty pack`);
  const body='export default '+JSON.stringify(Object.fromEntries(images.map(([key,bytes])=>[key,bytes.toString('base64')])))+';\n';
  return {kind,rule,file:`image-packs/${name}-${digest(body).slice(0,12)}.js`,body,images:images.length,bytes:images.reduce((sum,[,bytes])=>sum+bytes.length,0)};
 });
 const names=out.map(pack=>path.basename(pack.file)).sort();
 if(check){
  assert.deepEqual((await fs.readdir(at('image-packs'))).sort(),names,'rebuild the image packs (build-runtime-webp.mjs --packs)');
  for(const pack of out)assert.equal((await read(pack.file)).toString(),pack.body,pack.file);
  return out;
 }
 await fs.rm(at('image-packs'),{recursive:true,force:true});await fs.mkdir(at('image-packs'),{recursive:true});
 await Promise.all(out.map(pack=>fs.writeFile(at(pack.file),pack.body)));
 return out;
}

// The 2× art of the two pond creatures redrawn on 02/01/2027 (grindylow, kappa), written straight into the HD list:
// a full build-hd-art run also redraws art it can no longer match. Run after build-art-refresh, build-submerged-creatures
// and build-creature-sleep, before build-runtime-webp.
import fs from 'node:fs/promises';import path from 'node:path';import {createHash} from 'node:crypto';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
import {authoredCells} from './authored-atlas.mjs';import {rasterize} from './build-creature-motion.mjs';import {CREATURE_PALETTES,creaturePalette} from './creature-palettes.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),at=f=>path.join(root,f),sharp=createRequire(import.meta.url)('/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const sha=b=>createHash('sha256').update(b).digest('hex'),read=async f=>JSON.parse(await fs.readFile(at(f),'utf8')),density=2;
const text=await fs.readFile(at('hd-art.mjs'),'utf8'),hd=JSON.parse(text.match(/HD_ART=(\{.*\});/)[1]),log=await read('hd-art-provenance.json'),old=[];
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
// The same formulas as the two 1× builders: rows of four ages then the adult poses, one scale each.
const KINDS={
 body:{rows:[4,4,4,4,4],atlas:(id,d)=>`creature-motion-assets/native/${id}/${d}-atlas.png`,fit:[64,62],box:{w:66,h:64}},
 water:{rows:[4,4],atlas:(id,d)=>`creature-motion-assets/native/${id}/submerged-${d}-atlas.png`,fit:[76,52],box:{w:80,h:56}},
};
async function put(native,raw,width,height,source){
 const bytes=await sharp(raw,{raw:{width:width*density,height:height*density,channels:4}}).webp({lossless:true,exact:true}).toBuffer(),key=sha(bytes),file=`decor-assets/hd/${key.slice(0,24)}${source.frames>1?'-atlas':''}.webp`;
 if(!hd[native])throw Error(native+' is not in hd-art.mjs');
 old.push(hd[native].file);await fs.writeFile(at(file),bytes);hd[native]={file,density,width,height};
 log.runtime[native]={...log.runtime[native],file,width,height,bytes:bytes.length,sha256:key};
 log.provenance=log.provenance.filter(p=>p.native!==native);log.provenance.push({native,file,...source});
}
const pond=await read('creature-motion-assets/pond-creatures.json'),water=await read('creature-motion-assets/masters/submerged-20261108/provenance.json'),sleep=await read('creature-sleep-art.json');
for(const id of Object.keys(CREATURE_PALETTES)){
 const item=pond.items.find(i=>i.id===id),sub=water.species.find(s=>s.id===id);
 for(const [kind,master,masterSha256,canvas]of [['body',item.refresh.master,item.refresh.sha256,item.canvas],['water',sub.master,sub.masterSha256,{width:128,height:96,pivotX:64,pivotY:64}]]){
  const k=KINDS[kind],bytes=await fs.readFile(at(master));if(sha(bytes)!==masterSha256)throw Error('Master changed '+master);
  const poses=authoredCells(await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true}),k.rows),adult=poses.slice(4),W=canvas.width,H=canvas.height;
  const scale=Math.min(k.fit[0]/median(adult.map(p=>p.mainBounds.w)),k.fit[1]/median(adult.map(p=>p.mainBounds.h))),growth=Math.min(k.fit[0]/poses[3].mainBounds.w,k.fit[1]/poses[3].mainBounds.h);
  const draw=(pose,i,d)=>rasterize(pose,{width:W*d,height:H*d,pivotX:canvas.pivotX*d,pivotY:canvas.pivotY*d},{w:k.box.w*d,h:k.box.h*d},(i<4?growth:scale)*d,new Map(),creaturePalette(id)).output;
  for(const direction of ['right','left']){
   const file=k.atlas(id,direction),native=await sharp(at(file)).ensureAlpha().raw().toBuffer({resolveWithObject:true}),flip=(raw,d)=>{const s=sharp(raw,{raw:{width:W*d,height:H*d,channels:4}});return (direction==='left'?s.flop():s).raw().toBuffer();};
   const layers=[];
   for(const [i,pose]of poses.entries()){
    const left=i%4*W,top=Math.floor(i/4)*H,one=await flip(draw(pose,i,1),1),cell=await sharp(native.data,{raw:native.info}).extract({left,top,width:W,height:H}).raw().toBuffer();
    if(!one.equals(cell))throw Error(`${file} pose ${i}: the 1× art is not this master`);
    layers.push({input:await flip(draw(pose,i,density),density),raw:{width:W*density,height:H*density,channels:4},left:left*density,top:top*density});
   }
   const all=await sharp({create:{width:native.info.width*density,height:native.info.height*density,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(layers).raw().toBuffer();
   await put(file,all,native.info.width,native.info.height,{master,masterSha256,frames:poses.length,method:'1× builder formulas at density 2'});
  }
 }
 const rest=sleep.items.find(i=>i.id===id);
 for(const f of rest.frameRecords){const bytes=await fs.readFile(at(f.hdFile));if(sha(bytes)!==f.hdSha256)throw Error('Changed '+f.hdFile);const {data,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});await put(f.file,data,info.width/density,info.height/density,{master:rest.master,masterSha256:rest.masterSha256,frames:1,method:'build-creature-sleep at density 2'});}
}
log.runtimeBytes=Object.values(log.runtime).reduce((n,r)=>n+r.bytes,0);
await fs.writeFile(at('hd-art.mjs'),text.replace(/HD_ART=\{.*\};/,()=>`HD_ART=${JSON.stringify(hd)};`));
await fs.writeFile(at('hd-art-provenance.json'),JSON.stringify(log,null,2)+'\n');
const used=new Set(Object.values(hd).map(h=>h.file));for(const file of old)if(!used.has(file))await fs.rm(at(file),{force:true});
console.log(`${old.length} sharp files of ${Object.keys(CREATURE_PALETTES).join(', ')}`);

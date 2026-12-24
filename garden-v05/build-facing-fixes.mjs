// Long pieces whose picture ran across their own footprint (Đợt 2 «Đúng lưới», 24/12/2026): the base slants one way on
// screen, the cells the other, so the ends stood on the neighbours' cells. No redraw: the views change places, or the right
// view becomes the default one flopped. Safe to run again. Gate: «đế-ngược-hướng» in audit-grid-fit.mjs.
//   node garden-v05/build-facing-fixes.mjs && node garden-v05/audit-grid-fit.mjs --write && node garden-v05/build-runtime-webp.mjs
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';import {createHash} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url)),at=f=>path.join(root,f);
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
/** Level rewards drawn for the other view. */
export const SWAPPED=['decoration-15','decoration-19','decoration-55','decoration-59','decoration-67','decoration-75','decoration-81','decoration-87','decoration-91'];
/** Only the right view was wrong (81: one post seen edge-on, 99: the table ran the default way): the default one flopped. */
const FLOPPED_REWARDS=['decoration-81','decoration-99'];
/** Store pieces whose right view still ran the default way (the ice stag: it stood off its cells). */
export const FLOPPED=['sp_xmas_honeydukes','sp_wizard_chess_knight','sp_xmas_yule_roses','nw_hogwarts_stag'];
const flop=input=>sharp(input).flop().png().toBuffer(),mirror=(b,width)=>({...b,x:width-b.x-b.w});
const hdText=await fs.readFile(at('hd-art.mjs'),'utf8'),hd=JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);
const proof=JSON.parse(await fs.readFile(at('hd-art-provenance.json'),'utf8')),old=new Set();
async function putHd(key,png,painted){
 const bytes=await sharp(png).webp(painted?{quality:95,alphaQuality:100,effort:6}:{lossless:true,exact:true,effort:6}).toBuffer(),sha256=createHash('sha256').update(bytes).digest('hex');
 const file=`decor-assets/hd/${sha256.slice(0,24)}${key.endsWith('_atlas.png')?'-atlas':''}.webp`;
 if(file!==hd[key].file)old.add(hd[key].file);
 await fs.writeFile(at(file),bytes);hd[key]={...hd[key],file};
 if(proof.runtime[key])proof.runtime[key]={...hd[key],bytes:bytes.length,sha256};
}
const same=async(a,b)=>{const raw=i=>sharp(i).ensureAlpha().raw().toBuffer();return (await raw(a)).equals(await raw(b));};
/** Writes `to` as `from` flopped, both densities; false when it already is. */
async function flopFile(from,to,painted=false){
 const next=await flop(at(from));if(await same(next,at(to)))return false;
 await fs.writeFile(at(to),next);await putHd(to,await flop(at(hd[from].file)),painted);return true;
}
const itemText=await fs.readFile(at('item-art.mjs'),'utf8'),items=JSON.parse(itemText.match(/Object\.freeze\((\{.*\})\)/s)[1]);
for(const id of FLOPPED_REWARDS){
 await flopFile(`native-items/${id}.png`,`native-items/${id}_right.png`);
 const own=items[id].file.endsWith('_right.png')?items[id+'_right']:items[id],other=own===items[id]?items[id+'_right']:items[id];
 other.bounds=items[id].rightBounds=mirror(own.bounds,own.width);
}
for(const id of SWAPPED){const a=items[id],b=items[id+'_right'];if(a.file.endsWith('_right.png'))continue;
 items[id]={...a,file:b.file,rightFile:a.file,bounds:b.bounds,rightBounds:a.bounds};items[id+'_right']={...b,file:a.file,bounds:a.bounds};}
await fs.writeFile(at('item-art.mjs'),itemText.replace(/Object\.freeze\(\{.*\}\)/s,()=>`Object.freeze(${JSON.stringify(items)})`));
const manifestText=await fs.readFile(at('decor-assets-manifest.json'),'utf8'),store=JSON.parse(manifestText);
for(const id of FLOPPED){
 const item=store.items.find(i=>i.id===id),painted=id.startsWith('nw_');
 item.rightBounds=mirror(item.bounds,item.width);
 if(!await flopFile(item.file,item.rightFile,painted))continue;
 // Every glow frame of the right row, at both densities.
 const atlas=item.frames[0],cells=new Map(item.rightAtlasRects.map((r,i)=>[`${r.x},${r.y}`,[item.atlasRects[i],r]]));
 for(const k of [1,2]){
  const source=k===1?await fs.readFile(at(atlas)):await sharp(at(hd[atlas].file)).png().toBuffer(),layers=[];
  for(const [from,to]of cells.values()){
   const cell=await sharp(source).extract({left:from.x*k,top:from.y*k,width:from.w*k,height:from.h*k}).png().toBuffer();
   layers.push({input:{create:{width:to.w*k,height:to.h*k,channels:4,background:'#fff'}},left:to.x*k,top:to.y*k,blend:'dest-out'},{input:await flop(cell),left:to.x*k,top:to.y*k});
  }
  const next=await sharp(source).composite(layers).png().toBuffer();
  if(k===1)await fs.writeFile(at(atlas),next);else await putHd(atlas,next,painted);
 }
}
await fs.writeFile(at('decor-assets-manifest.json'),JSON.stringify(store,null,2)+'\n');
await fs.writeFile(at('hd-art.mjs'),hdText.replace(/HD_ART=\{.*\};/,()=>`HD_ART=${JSON.stringify(hd)};`));
await fs.writeFile(at('hd-art-provenance.json'),JSON.stringify(proof,null,2)+'\n');
const used=new Set(Object.values(hd).map(r=>r.file));
for(const file of old)if(!used.has(file))await fs.rm(at(file),{force:true});
console.log(`${old.size} ảnh nét cao thay mới; ${SWAPPED.length} món đổi hai hướng, ${FLOPPED.length} món lật hướng phải.`);

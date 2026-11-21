// Big subjects drawn big (owner 21/11/2026: «Mấy cái cây, tháp … nên to thì làm nó to ra», V26.37 igloo «to gấp 3»).
// Each item is re-exported from its authored master at `grow` × its old common scale, never upscaled from the runtime PNG.
// Painted winter masters: lanczos HD (density 2, lossless) and a native area-downscaled from it with binary alpha.
// Pixel-art Noel masters: exportSprite's nearest sample + palette at native and at 2× for HD, like their first export.
// Canvas never shrinks (rerun-stable); bottom-centre stays on the pivot, so a square footprint scales onto the bigger diamond.
//   node garden-v05/build-big-decor.mjs <hagrid-winter-100/authored-winter-assets> && node garden-v05/build-decor-lights.mjs && node garden-v05/build-runtime-webp.mjs
// Run after build-hd-art.mjs: that script rebuilds HD from the old pack records and would undo these.
import fs from 'node:fs/promises';import path from 'node:path';import os from 'node:os';import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';import {createHash} from 'node:crypto';import {authoredCells} from './authored-atlas.mjs';
import {exportSprite} from './build-complete-objects.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),winterPack=path.resolve(process.argv[2]||'');
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const d=2,sha=b=>createHash('sha256').update(b).digest('hex'),blank=(w,h)=>({create:{width:w,height:h,channels:4,background:{r:0,g:0,b:0,alpha:0}}});
// [id, grow, footprint, pack]. Gates keep their 3×1 and only fill it.
export const BIG_DECOR=[
 ['nw_igloo_polar',3,[3,3],'winter'],
 ['nw_hogwarts_turret',2,[2,2],'winter'],
 ...['nw_fir_spiral','nw_fir_bells','nw_fir_nest','nw_fir_stars','nw_winter_willow'].map(id=>[id,1.5,[3,3],'winter']),
 ['nw_hogwarts_gate',1.4,[3,1],'winter'],['nw_holly_arch',1.4,[3,1],'winter'],['nw_candy_arch',1.25,[3,1],'winter'],['nw_gnome_gateway',1.25,[3,1],'winter'],
 ['nh_gryffindor_courage_watchtower',1.5,[3,3],'house-noel-assets'],['nh_ravenclaw_winter_observatory',1.5,[3,3],'house-noel-assets'],
 ['nx_snow_hogwarts_castle',1.4,[4,3],'noel-50-assets'],['nx_chocolate_frog_tree',2,[2,2],'noel-50-assets'],
];
const read=async f=>JSON.parse(await fs.readFile(f,'utf8'));
const winter=process.argv[2]?(await read(path.join(winterPack,'export-receipt.json'))).items:[];
const packs={'house-noel-assets':(await read(path.join(root,'house-noel-assets/manifest.json'))).items,'noel-50-assets':(await read(path.join(root,'noel-50-assets/manifest.json'))).items};
const manifestFile=path.join(root,'decor-assets-manifest.json'),manifest=await read(manifestFile);
const hdFile=path.join(root,'hd-art.mjs'),hdText=await fs.readFile(hdFile,'utf8'),art=JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);
const scratch=await fs.mkdtemp(path.join(os.tmpdir(),'big-decor-'));
const raw=async png=>sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const inkBounds=({data,info:{width,height}},x0,w)=>{let l=w,t=height,r=-1,b=-1;for(let y=0;y<height;y++)for(let x=0;x<w;x++)if(data[(y*width+x0+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}return {x:l,y:t,w:r-l+1,h:b-t+1};};
const union=list=>{const x=Math.min(...list.map(f=>f.x)),y=Math.min(...list.map(f=>f.y));return {x,y,w:Math.max(...list.map(f=>f.x+f.w))-x,h:Math.max(...list.map(f=>f.y+f.h))-y};};
const report=[];
for(const [id,grow,footprint,pack]of process.argv[2]?BIG_DECOR:BIG_DECOR.filter(r=>r[3]!=='winter')){
 const item=manifest.items.find(i=>i.id===id),painted=pack==='winter';
 const rec=painted?winter.find(i=>i.id===id):packs[pack].find(i=>i.id===id);
 const masterFile=painted?path.join(winterPack,rec.master.replace(/^authored-winter-assets\//,'')):path.join(root,rec.master),master=await fs.readFile(masterFile);
 if(sha(master)!==rec.masterSha256)throw Error('Stale master '+id);
 const layout=painted?rec.layout:[2,2],poses=authoredCells(await raw(master),layout),scale=rec.scale*grow;
 const inkH=Math.ceil(Math.max(...poses.map(p=>p.bounds.h))*scale),inkW=Math.ceil(Math.max(...poses.map(p=>p.bounds.w))*scale);
 const W=Math.max(item.width,(footprint[0]+footprint[1])*32,Math.ceil((inkW+4)/16)*16),H=Math.max(item.height,Math.ceil((inkH+24)/16)*16),pivotX=W/2,pivotY=H-16;
 const nativeCells=[],hdCells=[];
 for(const [i,pose]of poses.entries()){
  if(painted){
   const cell=Buffer.from(pose.data);for(let p=3;p<cell.length;p+=4)cell[p]=cell[p]<192?0:255;
   const w=Math.round(pose.bounds.w*scale*d),h=Math.round(pose.bounds.h*scale*d),x0=Math.round(pivotX*d-w/2),y0=pivotY*d-h;
   if(x0<1||y0<1||x0+w>=W*d)throw Error('No transparent margin '+id);
   const ink=await sharp(cell,{raw:{width:pose.width,height:pose.height,channels:4}}).resize(w,h,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
   for(let p=3;p<ink.length;p+=4)if(ink[p]<24)ink.fill(0,p-3,p+1);
   const hd=await sharp(blank(W*d,H*d)).composite([{input:ink,raw:{width:w,height:h,channels:4},left:x0,top:y0}]).png().toBuffer();
   // Native: area downscale of the HD cell, binary alpha at 50%.
   const {data}=await sharp(hd).resize(W,H,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer({resolveWithObject:true});
   for(let p=3;p<data.length;p+=4){if(data[p]<128)data.fill(0,p-3,p+1);else data[p]=255;}
   hdCells.push(hd);nativeCells.push(await sharp(data,{raw:{width:W,height:H,channels:4}}).png().toBuffer());
  }else{
   const out=path.relative(root,scratch);
   const n=await exportSprite({id:id+'-1x',outputFolder:out},pose,i,{width:W,height:H,pivotX,pivotY},scale);
   const h=await exportSprite({id:id+'-hd',outputFolder:out},pose,i,{width:W*d,height:H*d,pivotX:pivotX*d,pivotY:pivotY*d},scale*d);
   nativeCells.push(await fs.readFile(path.join(root,n.file)));hdCells.push(await fs.readFile(path.join(root,h.file)));
  }
 }
 const cols=layout[0],rows=layout.length,at=(i,w,h)=>({left:i%cols*w,top:Math.floor(i/cols)*h});
 const atlasPng=async(cells,w,h)=>sharp(blank(cols*w,rows*h)).composite(cells.map((input,i)=>({input,...at(i,w,h)}))).png().toBuffer();
 const rightIndex=painted?1:2,nativeAtlas=await atlasPng(nativeCells,W,H),hdAtlas=await atlasPng(hdCells,W*d,H*d);
 const file=`decor-assets/native/${id}.png`,rightFile=`decor-assets/native/${id}_right.png`,atlas=`decor-assets/native/${id}_atlas.png`;
 await fs.writeFile(path.join(root,file),nativeCells[0]);await fs.writeFile(path.join(root,rightFile),nativeCells[rightIndex]);await fs.writeFile(path.join(root,atlas),nativeAtlas);
 for(const [key,input,w,h]of [[file,hdCells[0],W,H],[rightFile,hdCells[rightIndex],W,H],[atlas,hdAtlas,cols*W,rows*H]]){
  const webp=await sharp(input).webp({lossless:true,exact:true}).toBuffer(),out=`decor-assets/hd/${sha(webp).slice(0,24)}${key===atlas?'-atlas':''}.webp`;
  const old=art[key]?.file;if(old&&old!==out&&!Object.entries(art).some(([k,v])=>k!==key&&v.file===old))await fs.rm(path.join(root,old),{force:true});
  await fs.writeFile(path.join(root,out),webp);art[key]={file:out,density:d,width:w,height:h};
 }
 const rect=i=>({x:at(i,W,H).left,y:at(i,W,H).top,w:W,h:H}),cellBounds=await Promise.all(nativeCells.map(async c=>inkBounds(await raw(c),0,W)));
 const def=painted?[0,0,0,0]:[0,1,0,1],right=painted?[1,1,1,1]:[2,3,2,3];
 Object.assign(item,{width:W,height:H,pivotX,pivotY,footprintTiles:footprint,artRevision:painted?'authored-winter-big-20261121':'coordinate-v3-big-20261121',
  atlasRects:def.map(rect),rightAtlasRects:right.map(rect),bounds:union([...new Set(def)].map(i=>cellBounds[i])),rightBounds:union([...new Set(right)].map(i=>cellBounds[i]))});
 report.push({id,grow,footprint,size:`${W}x${H}`,bounds:`${item.bounds.w}x${item.bounds.h}`});
}
await fs.rm(scratch,{recursive:true,force:true});
await fs.writeFile(hdFile,hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(art)};`));
await fs.writeFile(manifestFile,JSON.stringify(manifest,null,2)+'\n');
console.table(report);

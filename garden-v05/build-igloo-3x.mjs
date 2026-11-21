// «Lều băng cửa tròn» three times its size on a 3×3 footprint (owner 21/11/2026: «to gấp 3 lần hiện tại»).
// Re-exported from its authored master at 3× the old common scale: HD (density 2, lanczos, lossless) first,
// native area-downscaled from the HD with binary alpha, like rebuild-winter-native.mjs.
//   node garden-v05/build-igloo-3x.mjs <hagrid-winter-100/authored-winter-assets> && node garden-v05/build-runtime-webp.mjs
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';import {createHash} from 'node:crypto';import {authoredCells} from './authored-atlas.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),pack=path.resolve(process.argv[2]||'');
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const id='nw_igloo_polar',grow=3,d=2,W=192,H=256,pivotX=96,pivotY=240,sha=b=>createHash('sha256').update(b).digest('hex');
const exported=JSON.parse(await fs.readFile(path.join(pack,'export-receipt.json'),'utf8')).items.find(i=>i.id===id);
const master=await fs.readFile(path.join(pack,exported.master.replace(/^authored-winter-assets\//,'')));
if(sha(master)!==exported.masterSha256)throw Error('Stale master '+id);
const scale=exported.scale*grow,poses=authoredCells(await sharp(master).ensureAlpha().raw().toBuffer({resolveWithObject:true}),[2]);
const hdCells=[];
for(const pose of poses){
 const cell=Buffer.from(pose.data);for(let p=3;p<cell.length;p+=4)cell[p]=cell[p]<192?0:255;
 const w=Math.round(pose.bounds.w*scale*d),h=Math.round(pose.bounds.h*scale*d),x0=Math.round(pivotX*d-w/2),y0=pivotY*d-h;
 if(x0<1||y0<1||x0+w>=W*d)throw Error('No transparent margin');
 const ink=await sharp(cell,{raw:{width:pose.width,height:pose.height,channels:4}}).resize(w,h,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
 for(let p=3;p<ink.length;p+=4)if(ink[p]<24)ink.fill(0,p-3,p+1);
 hdCells.push(await sharp({create:{width:W*d,height:H*d,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:ink,raw:{width:w,height:h,channels:4},left:x0,top:y0}]).png().toBuffer());
}
const hdAtlas=await sharp({create:{width:W*2*d,height:H*d,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(hdCells.map((input,i)=>({input,left:i*W*d,top:0}))).png().toBuffer();
// Native: area downscale of the HD atlas, binary alpha at 50%.
const {data}=await sharp(hdAtlas).resize(W*2,H,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer({resolveWithObject:true});
for(let p=3;p<data.length;p+=4){if(data[p]<128)data.fill(0,p-3,p+1);else data[p]=255;}
const raw={raw:{width:W*2,height:H,channels:4}},bounds=x0=>{let l=W,t=H,r=-1,b=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W*2+x0+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}return {x:l,y:t,w:r-l+1,h:b-t+1};};
const files=[`decor-assets/native/${id}.png`,`decor-assets/native/${id}_right.png`],atlas=`decor-assets/native/${id}_atlas.png`;
await fs.writeFile(path.join(root,atlas),await sharp(data,raw).png().toBuffer());
for(const [i,file]of files.entries())await fs.writeFile(path.join(root,file),await sharp(data,raw).extract({left:i*W,top:0,width:W,height:H}).png().toBuffer());
const hdFile=path.join(root,'hd-art.mjs'),text=await fs.readFile(hdFile,'utf8'),art=JSON.parse(text.match(/export const HD_ART=(\{.*\});/)[1]);
for(const [file,input,w]of [[files[0],hdCells[0],W],[files[1],hdCells[1],W],[atlas,hdAtlas,W*2]]){
 const webp=await sharp(input).webp({lossless:true,exact:true}).toBuffer(),out=`decor-assets/hd/${sha(webp).slice(0,24)}${file===atlas?'-atlas':''}.webp`;
 const old=art[file]?.file;if(old&&old!==out)await fs.rm(path.join(root,old),{force:true});
 await fs.writeFile(path.join(root,out),webp);art[file]={file:out,density:d,width:w,height:H};
}
await fs.writeFile(hdFile,text.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(art)};`));
const manifestFile=path.join(root,'decor-assets-manifest.json'),manifest=JSON.parse(await fs.readFile(manifestFile,'utf8')),item=manifest.items.find(i=>i.id===id);
const rect=i=>({x:i*W,y:0,w:W,h:H});
Object.assign(item,{width:W,height:H,pivotX,pivotY,footprintTiles:[3,3],artRevision:'authored-winter-20261121-3x',atlasRects:Array(4).fill(rect(0)),rightAtlasRects:Array(4).fill(rect(1)),bounds:bounds(0),rightBounds:bounds(W)});
await fs.writeFile(manifestFile,JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({id,scale,bounds:item.bounds,rightBounds:item.rightBounds}));

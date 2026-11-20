// Art only: ImageGen sheets -> own-colour Lanczos HD -> binary-alpha native.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';

const root=path.dirname(fileURLToPath(import.meta.url));
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read=f=>fs.readFile(path.join(root,f));
async function write(f,data){await fs.mkdir(path.dirname(path.join(root,f)),{recursive:true});await fs.writeFile(path.join(root,f),data);}
const hash=b=>createHash('sha256').update(b).digest('hex');
const names=['patch','stage-1','stage-2','stage-3','stage-4','cracked'];
const metals=['gold','silver','bronze'];
const labels=['Cúp vàng bí rợ','Cúp bạc bí rợ','Cúp đồng bí rợ'];
const source=JSON.parse(await read('masters-items/pumpkin/provenance.json'));
if(JSON.stringify(source.records.map(r=>r.id))!==JSON.stringify(['pumpkin','cups','badge']))throw Error('Unexpected masters');
for(const r of source.records)if(hash(await read(r.master))!==r.sha256)throw Error('Master hash mismatch: '+r.id);
const hdText=(await read('hd-art.mjs')).toString();
const hd=JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);
const receipt=[];
function bounds(data,w,h,threshold=1){
 let l=w,t=h,r=-1,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=threshold){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r<0)throw Error('Empty artwork');
 return {x:l,y:t,w:r-l+1,h:b-t+1};
}
async function cropSubject(input){
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const b=bounds(data,info.width,info.height,128);
 return sharp(input).extract({left:b.x,top:b.y,width:b.w,height:b.h}).png().toBuffer();
}
// Owner 20/11/2026: the unsown mound's clods poked out of its bed in torn pixel steps. Clip the HD frame to a clean
// 2:1 diamond over the soil it already covers (1 px soft edge, dark rim), so the binary native cut is an even iso staircase.
async function clipDiamond(png){
 const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=bounds(data,info.width,info.height,128);
 const cx=b.x+b.w/2,cy=b.y+b.h/2,rx=b.w/2+3,ry=rx/2;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
  const d=Math.abs(x+0.5-cx)/rx+Math.abs(y+0.5-cy)/ry,inside=(1-d)*ry,cover=Math.max(0,Math.min(1,inside+0.5)),i=(y*info.width+x)*4+3;
  data[i]=Math.round(data[i]*cover);
  if(inside<2.5)for(let c=i-3;c<i;c++)data[c]=Math.round(data[c]*0.55); // dark soil rim, one native pixel
 }
 return sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
}
async function exportFrame(file,subject,w,h,maxW,maxH,pivotY,bottom=pivotY,post=null){
 const sprite=await sharp(subject).resize(maxW*2,maxH*2,{fit:'inside',kernel:'lanczos3'}).png().toBuffer();
 const m=await sharp(sprite).metadata();
 let painted=await sharp({create:{width:w*2,height:h*2,channels:4,background:'#00000000'}})
  .composite([{input:sprite,left:Math.floor((w*2-m.width)/2),top:bottom*2-m.height}]).png().toBuffer();
 if(post)painted=await post(painted);
 const hdBytes=await sharp(painted).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const hdFile=`decor-assets/hd/${hash(hdBytes).slice(0,24)}.webp`;
 await write(hdFile,hdBytes);
 const data=await sharp(hdBytes).ensureAlpha().resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
 for(let p=3;p<data.length;p+=4){if(data[p]<128)data.fill(0,p-3,p+1);else data[p]=255;}
 const native=await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
 await write(file,native);hd[file]={file:hdFile,density:2,width:w,height:h};
 const spec={file,width:w,height:h,pivotX:w/2,pivotY,bounds:bounds(data,w,h)};
 receipt.push({...spec,sha256:hash(native),hd:hdFile,hdSha256:hash(hdBytes)});
 return spec;
}

async function sheetCells(record,cols,rows){
 const master=await read(record.master),{width,height}=await sharp(master).metadata(),cells=[];
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const left=Math.floor(col*width/cols),top=Math.floor(row*height/rows);
  cells.push(await cropSubject(await sharp(master).extract({left,top,width:Math.floor((col+1)*width/cols)-left,height:Math.floor((row+1)*height/rows)-top}).png().toBuffer()));
 }
 return cells;
}
const patches=await sheetCells(source.records[0],3,2);
// The 56px-deep soil cannot be centred at y=100 inside a 120px frame.
// Preserve the requested frame/pivot and full soil geometry with its lower tip at 118.
for(const [i,subject]of patches.entries())await exportFrame(`environment/pumpkin/${names[i]}.png`,subject,160,120,120,108,100,118,names[i]==='patch'?clipDiamond:null);
const manifest=JSON.parse(await read('decor-assets-manifest.json'));
const cups=await sheetCells(source.records[1],3,1);
for(const [i,subject]of cups.entries()){
 const id=`ev_pumpkin_cup_${metals[i]}`;
 const a=await exportFrame(`decor-assets/native/${id}.png`,subject,64,96,50,64,80);
 const b=await exportFrame(`decor-assets/native/${id}_right.png`,await sharp(subject).flop().png().toBuffer(),64,96,50,64,80);
 const atlas=`decor-assets/native/${id}_atlas.png`;
 await write(atlas,await sharp({create:{width:128,height:96,channels:4,background:'#00000000'}}).composite([{input:await read(a.file),left:0,top:0},{input:await read(b.file),left:64,top:0}]).png().toBuffer());
 const bytes=await sharp({create:{width:256,height:192,channels:4,background:'#00000000'}}).composite([{input:await read(hd[a.file].file),left:0,top:0},{input:await read(hd[b.file].file),left:128,top:0}]).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const file=`decor-assets/hd/${hash(bytes).slice(0,24)}-atlas.webp`;
 await write(file,bytes);hd[atlas]={file,density:2,width:128,height:96};
 const item={id,...a,kind:'decor',collection:'event',label:labels[i],group:'Bí rợ bự chảng',storeItem:false,rotatable:true,rightFile:b.file,rightBounds:b.bounds,footprintTiles:[1,1],angles:['default','right'],frames:Array(4).fill(atlas),rightFrames:Array(4).fill(atlas),atlasRects:Array.from({length:4},()=>({x:0,y:0,w:64,h:96})),rightAtlasRects:Array.from({length:4},()=>({x:64,y:0,w:64,h:96})),durations:[1000,1000,1000,1000],framesIdentical:true,artRevision:'authored-pumpkin-20261119',master:source.records[1].master};
 const index=manifest.items.findIndex(r=>r.id===id);
 if(index<0)manifest.items.push(item);else manifest.items[index]=item;
}
await write('decor-assets-manifest.json',JSON.stringify(manifest,null,2)+'\n');
await write('hd-art.mjs',hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(hd)};`));
await write('masters-items/pumpkin/export-receipt.json',JSON.stringify({pipeline:source.pipeline,frames:receipt},null,2)+'\n');
const badgeSubject=await cropSubject(await read(source.records[2].master));
const badge=await sharp(badgeSubject).resize(26,26,{fit:'inside',kernel:'lanczos3'}).png().toBuffer(),bm=await sharp(badge).metadata();
const badgeFile='../docs/codex-briefs/pumpkin-01-badge-bi-ro.webp';
await write(badgeFile,await sharp({create:{width:28,height:28,channels:4,background:'#00000000'}}).composite([{input:badge,left:Math.floor((28-bm.width)/2),top:Math.floor((28-bm.height)/2)}]).webp({lossless:true,effort:6}).toBuffer());
await write('../docs/codex-briefs/pumpkin-01-badge-bi-ro@4x.png',await sharp(await read(badgeFile)).resize(112,112,{kernel:'nearest'}).png().toBuffer());
// Each asset appears on BOTH light and dark backgrounds, enlarged with nearest neighbour.
const frames=[...receipt,{file:badgeFile,width:28,height:28}],cw=350,ch=285,layers=[];
for(const [i,frame]of frames.entries())for(let bgIndex=0;bgIndex<2;bgIndex++){
 const col=(i%2)*2+bgIndex,row=Math.floor(i/2),left=col*cw,top=row*ch;
 const bg=bgIndex?'#34443e':'#eee7da',scale=frame.width===28?6:2;
 layers.push({input:await sharp({create:{width:cw,height:ch,channels:4,background:bg}}).png().toBuffer(),left,top});
 layers.push({input:await sharp(await read(frame.file)).resize(frame.width*scale,frame.height*scale,{kernel:'nearest'}).png().toBuffer(),left:left+Math.floor((cw-frame.width*scale)/2),top:top+Math.floor((250-frame.height*scale)/2)});
 const title=path.basename(frame.file).replace('.png','').replace('.webp','');
 layers.push({input:Buffer.from(`<svg width="350" height="30"><text x="8" y="20" font-family="sans-serif" font-size="13" fill="${bgIndex?'#fff':'#222'}">${title}</text></svg>`),left,top:top+250});
}
await write('../docs/codex-briefs/pumpkin-01-preview.png',await sharp({create:{width:cw*4,height:ch*Math.ceil(frames.length/2),channels:4,background:'#34443e'}}).composite(layers).png().toBuffer());
console.log('Exported 6 pumpkin frames, 6 cup facings, 3 atlases, 15 HD registrations, badge + 4x preview and contact sheet.');

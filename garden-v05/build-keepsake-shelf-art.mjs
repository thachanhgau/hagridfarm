// Mở rộng 2 D «Kệ kỷ vật» art only: the Codex ImageGen shelf master -> own-colour Lanczos HD -> binary-alpha native,
// both facings (the right view is the master flopped) + atlas; the frame icon from the «Bí rợ bự chảng» badge master.
// Only ev_keepsake_shelf and shelf-frame-bi-ro belong to this importer.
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
const source=JSON.parse(await read('masters-items/keepsake-shelf/provenance.json'));
if(JSON.stringify(source.records.map(r=>r.id))!==JSON.stringify(['keepsake-shelf']))throw Error('Unexpected masters');
for(const r of source.records)if(hash(await read(r.master))!==r.sha256)throw Error('Master hash mismatch: '+r.id);
const pumpkin=JSON.parse(await read('masters-items/pumpkin/provenance.json')).records.find(r=>r.id==='badge');
if(hash(await read(pumpkin.master))!==pumpkin.sha256)throw Error('Badge master hash mismatch');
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
async function exportFrame(file,subject,w,h,maxW,maxH,pivotY,bottom=pivotY){
 const sprite=await sharp(subject).resize(maxW*2,maxH*2,{fit:'inside',kernel:'lanczos3'}).png().toBuffer();
 const m=await sharp(sprite).metadata();
 const painted=await sharp({create:{width:w*2,height:h*2,channels:4,background:'#00000000'}})
  .composite([{input:sprite,left:Math.floor((w*2-m.width)/2),top:bottom*2-m.height}]).png().toBuffer();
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

const W=128,H=96,PIVOT=88;
const subject=await cropSubject(await read(source.records[0].master));
const id='ev_keepsake_shelf';
const a=await exportFrame(`decor-assets/native/${id}.png`,subject,W,H,92,80,PIVOT);
const b=await exportFrame(`decor-assets/native/${id}_right.png`,await sharp(subject).flop().png().toBuffer(),W,H,92,80,PIVOT);
const atlas=`decor-assets/native/${id}_atlas.png`;
await write(atlas,await sharp({create:{width:W*2,height:H,channels:4,background:'#00000000'}}).composite([{input:await read(a.file),left:0,top:0},{input:await read(b.file),left:W,top:0}]).png().toBuffer());
const bytes=await sharp({create:{width:W*4,height:H*2,channels:4,background:'#00000000'}}).composite([{input:await read(hd[a.file].file),left:0,top:0},{input:await read(hd[b.file].file),left:W*2,top:0}]).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
const atlasHd=`decor-assets/hd/${hash(bytes).slice(0,24)}-atlas.webp`;
await write(atlasHd,bytes);hd[atlas]={file:atlasHd,density:2,width:W*2,height:H};
const manifest=JSON.parse(await read('decor-assets-manifest.json'));
const item={id,...a,kind:'decor',collection:'event',label:'Kệ kỷ vật',group:'Kệ kỷ vật',storeItem:false,rotatable:true,rightFile:b.file,rightBounds:b.bounds,footprintTiles:[2,1],angles:['default','right'],frames:Array(4).fill(atlas),rightFrames:Array(4).fill(atlas),atlasRects:Array.from({length:4},()=>({x:0,y:0,w:W,h:H})),rightAtlasRects:Array.from({length:4},()=>({x:W,y:0,w:W,h:H})),durations:[1000,1000,1000,1000],framesIdentical:true,artRevision:'authored-keepsake-shelf-20261120',master:source.records[0].master};
const index=manifest.items.findIndex(r=>r.id===id);
if(index<0)manifest.items.push(item);else manifest.items[index]=item;
// The frame icon on the shelf: the badge master, 28×28 standing on y=27.
await exportFrame('decor-assets/native/shelf-frame-bi-ro.png',await cropSubject(await read(pumpkin.master)),28,28,26,26,27);
await write('decor-assets-manifest.json',JSON.stringify(manifest,null,2)+'\n');
await write('hd-art.mjs',hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(hd)};`));
await write('masters-items/keepsake-shelf/export-receipt.json',JSON.stringify({pipeline:source.pipeline,frames:receipt},null,2)+'\n');
// Contact sheet: both facings and the icon on light and dark, enlarged with nearest neighbour.
const cw=300,ch=230,layers=[];
for(const [i,frame]of receipt.entries())for(let bg=0;bg<2;bg++){
 const left=(i*2+bg)*cw,scale=frame.width===28?4:2;
 layers.push({input:await sharp({create:{width:cw,height:ch,channels:4,background:bg?'#34443e':'#eee7da'}}).png().toBuffer(),left,top:0});
 layers.push({input:await sharp(await read(frame.file)).resize(frame.width*scale,frame.height*scale,{kernel:'nearest'}).png().toBuffer(),left:left+Math.floor((cw-frame.width*scale)/2),top:Math.floor((ch-frame.height*scale)/2)});
}
await write('../docs/codex-briefs/keepsake-shelf-01-preview.png',await sharp({create:{width:cw*receipt.length*2,height:ch,channels:4,background:'#34443e'}}).composite(layers).png().toBuffer());
console.log(JSON.stringify({shelf:[a.bounds,b.bounds],icon:receipt[2].bounds}));

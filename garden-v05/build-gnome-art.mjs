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
const poses=['wriggle-1','wriggle-2','fly','book'];
const ids=['gnome_common','gnome_hat','gnome_beard','gnome_noel','gnome_mud','gnome_sleepy','gnome_gold'];
const source=JSON.parse(await read('masters-items/gnomes/provenance.json'));
if(JSON.stringify(source.records.map(r=>r.id))!==JSON.stringify([...ids,'ev_gnome_statue']))throw Error('Unexpected master list');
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
async function exportFrame(file,subject,w,h,maxW,maxH,pivotY){
 const sprite=await sharp(subject).resize(maxW*2,maxH*2,{fit:'inside',kernel:'lanczos3'}).png().toBuffer();
 const m=await sharp(sprite).metadata();
 const painted=await sharp({create:{width:w*2,height:h*2,channels:4,background:'#00000000'}})
  .composite([{input:sprite,left:Math.floor((w*2-m.width)/2),top:pivotY*2-m.height}]).png().toBuffer();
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

for(const record of source.records){
 const master=await read(record.master);
 if(hash(master)!==record.sha256)throw Error('Master hash mismatch: '+record.id);
 if(record.id==='ev_gnome_statue')continue;
 const {width,height}=await sharp(master).metadata();
 // Independent quadrant boundaries also handle odd-sized generated sheets.
 for(const [i,pose]of poses.entries()){
  const col=i%2,row=Math.floor(i/2),left=Math.floor(col*width/2),top=Math.floor(row*height/2);
  const cell=await sharp(master).extract({left,top,width:Math.floor((col+1)*width/2)-left,height:Math.floor((row+1)*height/2)-top}).png().toBuffer();
  await exportFrame(`environment/gnomes/${record.id}/${pose}.png`,await cropSubject(cell),80,80,44,44,76);
 }
}
const statueMaster=source.records.at(-1).master;
const statue=await cropSubject(await read(statueMaster));
const a=await exportFrame('decor-assets/native/ev_gnome_statue.png',statue,64,96,50,64,80);
const b=await exportFrame('decor-assets/native/ev_gnome_statue_right.png',await sharp(statue).flop().png().toBuffer(),64,96,50,64,80);
const atlas='decor-assets/native/ev_gnome_statue_atlas.png';
await write(atlas,await sharp({create:{width:128,height:96,channels:4,background:'#00000000'}}).composite([{input:await read(a.file),left:0,top:0},{input:await read(b.file),left:64,top:0}]).png().toBuffer());
const hdAtlas=await sharp({create:{width:256,height:192,channels:4,background:'#00000000'}}).composite([{input:await read(hd[a.file].file),left:0,top:0},{input:await read(hd[b.file].file),left:128,top:0}]).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
const atlasHd=`decor-assets/hd/${hash(hdAtlas).slice(0,24)}-atlas.webp`;
await write(atlasHd,hdAtlas);hd[atlas]={file:atlasHd,density:2,width:128,height:96};
const manifest=JSON.parse(await read('decor-assets-manifest.json'));
const item={id:'ev_gnome_statue',...a,kind:'decor',collection:'event',label:'Tượng ma lùm',group:'Sổ ma lùm',storeItem:false,rotatable:true,rightFile:b.file,rightBounds:b.bounds,footprintTiles:[1,1],angles:['default','right'],frames:Array(4).fill(atlas),rightFrames:Array(4).fill(atlas),atlasRects:Array.from({length:4},()=>({x:0,y:0,w:64,h:96})),rightAtlasRects:Array.from({length:4},()=>({x:64,y:0,w:64,h:96})),durations:[1000,1000,1000,1000],framesIdentical:true,artRevision:'authored-gnome-20261119',master:statueMaster};
const index=manifest.items.findIndex(r=>r.id===item.id);
if(index<0)manifest.items.push(item);else manifest.items[index]=item;
await write('decor-assets-manifest.json',JSON.stringify(manifest,null,2)+'\n');
await write('hd-art.mjs',hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(hd)};`));
await write('masters-items/gnomes/export-receipt.json',JSON.stringify({pipeline:source.pipeline,frames:receipt},null,2)+'\n');

// Enlarged native frames on alternating light/dark backgrounds, all 30 visible.
const cellW=280,cellH=200,labels=['wriggle-1','wriggle-2','fly','book'];
const layers=[];
for(let row=0;row<8;row++)for(let col=0;col<4;col++){
 const frame=row<7?receipt[row*4+col]:col<2?receipt[28+col]:null;
 const bg=(row+col)%2?'#eee7da':'#34443e';
 const tile=await sharp({create:{width:cellW,height:cellH,channels:4,background:bg}}).png().toBuffer();
 layers.push({input:tile,left:col*cellW,top:row*cellH});
 if(!frame)continue;
 const sprite=await sharp(await read(frame.file)).resize(frame.width*2,frame.height*2,{kernel:'nearest'}).png().toBuffer();
 layers.push({input:sprite,left:col*cellW+Math.floor((cellW-frame.width*2)/2),top:row*cellH});
 const title=row<7?`${ids[row]} / ${labels[col]}`:`ev_gnome_statue / ${col?'right':'default'}`;
 const text=Buffer.from(`<svg width="280" height="24"><text x="8" y="17" font-family="sans-serif" font-size="12" fill="${bg==='#34443e'?'#fff':'#222'}">${title}</text></svg>`);
 layers.push({input:text,left:col*cellW,top:row*cellH+176});
}
await write('../docs/codex-briefs/gnome-toss-01-preview.png',await sharp({create:{width:cellW*4,height:cellH*8,channels:4,background:'#34443e'}}).composite(layers).png().toBuffer());
console.log('Exported 28 gnome frames, two statue facings, statue atlas, HD registrations and preview.');

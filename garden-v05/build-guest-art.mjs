// «Khách quý ghé vườn» (Section 5, 22/11/2026): two Codex ImageGen sheets (2 × 2 cells, docs/codex-briefs/guests-01.md) on
// flat magenta -> magenta key + edge despill -> per-cell subject crop -> own-colour Lanczos HD webp -> binary-alpha native PNG.
// Visitors: environment/guests/<id>.png (feet on the pivot); Buckbeak's bow uses his standing scale. Icons: the gate (friend
// set) and the guest book. Floo badges: HPVNN client/public/images/floo-items/hagrid-level/badge-khach-<n>.webp (pass
// --badges <dir>), guest-art.mjs (GUEST_ART by id). Only environment/guests/* and guest-art.mjs belong to this importer. Then run build-runtime-webp.mjs.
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
const hdText=(await read('hd-art.mjs')).toString();
const hd=JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);
// [sheet, cell, id, canvas w, h, baseY, max w, max h]; null max = the scale of the row named in `same`.
const CELLS=[
 ['a',0,'hedwig',56,56,54,40,44],['a',1,'fang',64,56,54,54,40],['a',2,'buckbeak',96,88,86,80,76],['a',3,'buckbeak-bow',96,88,86,null,null,'buckbeak'],
 ['b',0,'neville',48,80,78,40,66],['b',1,'luna',48,80,78,40,66],['b',2,'gate',64,64,62,56,56],['b',3,'book',64,64,62,58,56],
];
const BADGES=['hedwig','fang','buckbeak','neville','luna','gate'];

function bounds(data,w,h,threshold=1){
 let l=w,t=h,r=-1,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=threshold){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r<0)throw Error('Empty artwork');
 return {x:l,y:t,w:r-l+1,h:b-t+1};
}
async function keyMagenta(input){
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true}),{width:w,height:h}=info;
 const key=new Uint8Array(w*h);
 for(let i=0;i<w*h;i++){const r=data[i*4],g=data[i*4+1],b=data[i*4+2];if(r>150&&b>150&&g<120&&Math.abs(r-b)<90)key[i]=1;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x;if(key[i]){data[i*4+3]=0;continue;}
  let near=false;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<w&&yy<h&&key[yy*w+xx]){near=true;break;}}
  if(!near)continue;
  const g=data[i*4+1],cap=g+40;
  if(data[i*4]>cap&&data[i*4+2]>cap){data[i*4]=Math.min(data[i*4],cap);data[i*4+2]=Math.min(data[i*4+2],cap);}
 }
 return sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
}
async function cropSubject(input){
 const {data,info}=await sharp(input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const b=bounds(data,info.width,info.height,128);
 return sharp(input).extract({left:b.x,top:b.y,width:b.w,height:b.h}).png().toBuffer();
}
// Centred, feet on baseY; `scale` (HD px per master px) fixed or fitted into max w × h.
async function exportFrame(file,subject,{w,h,baseY,maxW,maxH,scale}){
 const m0=await sharp(subject).metadata(),k=scale??Math.min(maxW*2/m0.width,maxH*2/m0.height);
 const sprite=await sharp(subject).resize(Math.round(m0.width*k),Math.round(m0.height*k),{kernel:'lanczos3'}).png().toBuffer(),m=await sharp(sprite).metadata();
 const painted=await sharp({create:{width:w*2,height:h*2,channels:4,background:'#00000000'}})
  .composite([{input:sprite,left:Math.floor((w*2-m.width)/2),top:Math.max(0,baseY*2-m.height)}]).png().toBuffer();
 const hdBytes=await sharp(painted).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const hdFile=`decor-assets/hd/${hash(hdBytes).slice(0,24)}.webp`;
 await write(hdFile,hdBytes);
 const data=await sharp(hdBytes).ensureAlpha().resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
 for(let p=3;p<data.length;p+=4){if(data[p]<128)data.fill(0,p-3,p+1);else data[p]=255;}
 const native=await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
 await write(file,native);hd[file]={file:hdFile,density:2,width:w,height:h};
 return {file,width:w,height:h,pivotX:w/2,pivotY:baseY,bounds:bounds(data,w,h),sha256:hash(native),hd:hdFile,scale:k};
}

const sheets={},receipt=[],masters=[],scales={};
for(const s of ['a','b']){const file=`masters-items/guests/guests-${s}.png`,buf=await read(file);sheets[s]=buf;masters.push({file,sha256:hash(buf)});}
for(const [s,c,id,w,h,baseY,maxW,maxH,same]of CELLS){
 const {width,height}=await sharp(sheets[s]).metadata(),col=c%2,row=Math.floor(c/2),left=Math.floor(col*width/2),top=Math.floor(row*height/2);
 const cell=await cropSubject(await keyMagenta(await sharp(sheets[s]).extract({left,top,width:Math.floor((col+1)*width/2)-left,height:Math.floor((row+1)*height/2)-top}).png().toBuffer()));
 const out=await exportFrame(`environment/guests/${id}.png`,cell,{w,h,baseY,maxW,maxH,scale:same?scales[same]:undefined});
 scales[id]=out.scale;receipt.push({id,...out});
}
await write('hd-art.mjs',hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(hd)};`));
await write('guest-art.mjs',`// Generated by build-guest-art.mjs: «Khách quý ghé vườn» sprites (native file, HD webp, frame) by id.\nexport const GUEST_ART=${JSON.stringify(Object.fromEntries(receipt.map(({id,file,hd,width,height,pivotX,pivotY,bounds})=>[id,{file,hd,width,height,pivotX,pivotY,bounds}])))};\n`);
await write('masters-items/guests/export-receipt.json',JSON.stringify({masters,frames:receipt},null,2)+'\n');

// Floo badges: 28 × 28 shown, drawn from the HD art at 56 × 56, pixel-crisp, each well under 12 KB.
const out=process.argv.indexOf('--badges');
if(out>0){
 for(const [n,id]of BADGES.entries()){
  const r=receipt.find(x=>x.id===id),src=await read(r.hd),b=r.bounds;
  const crop=await sharp(src).extract({left:b.x*2,top:b.y*2,width:b.w*2,height:b.h*2}).resize(52,52,{fit:'contain',background:'#00000000',kernel:'lanczos3'}).extend({top:2,bottom:2,left:2,right:2,background:'#00000000'}).webp({quality:88,alphaQuality:100,effort:6}).toBuffer();
  await fs.writeFile(path.join(process.argv[out+1],`badge-khach-${n+1}.webp`),crop);
 }
}

// Contact sheet: each figure on grass at 2× nearest, its pivot marked.
const cw=220,ch=200,layers=[];
for(const [i,r]of receipt.entries()){
 const left=(i%4)*cw,top=Math.floor(i/4)*ch,ox=left+Math.floor((cw-r.width*2)/2),oy=top+ch-16-r.pivotY*2;
 layers.push({input:Buffer.from(`<svg width="${cw}" height="${ch}"><rect width="${cw}" height="${ch}" fill="${i%2?'#4C6B3A':'#3E5B30'}"/><polygon points="${cw/2},${ch-32} ${cw/2+64},${ch-16} ${cw/2},${ch} ${cw/2-64},${ch-16}" fill="none" stroke="#F5D69A"/></svg>`),left,top});
 layers.push({input:await sharp(await read(r.file)).resize(r.width*2,r.height*2,{kernel:'nearest'}).png().toBuffer(),left:ox,top:oy});
}
await write('../docs/codex-briefs/guests-01-preview.png',await sharp({create:{width:cw*4,height:ch*2,channels:4,background:'#34443e'}}).composite(layers).png().toBuffer());
console.log(`Exported ${receipt.length} guest sprites, HD registrations${out>0?', 6 Floo badges':''} and the preview.`);

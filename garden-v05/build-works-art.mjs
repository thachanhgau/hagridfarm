// «Công trình chung» (Section 4, 22/11/2026): four Codex ImageGen sheets (2 × 2 cells: parts 1–3, then the decor piece;
// docs/codex-briefs/works-01.md) on flat magenta -> magenta key + edge despill -> per-cell subject crop -> own-colour Lanczos
// HD webp -> binary-alpha native PNG. Parts: environment/works/<project>-<n>.png (160 × 144, pivot 80,112 = the centre of a
// 2 × 2 footprint, base on its bottom corner). Decor: decor-assets/native/ev_works_<id>.png + right view + atlas + manifest row.
// Only environment/works/* and the four ev_works_* records belong to this importer. Then run build-runtime-webp.mjs.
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
const PROJECTS=[['hut','ev_works_hut','Mô hình chòi bác Hagrid'],['buckbeak','ev_works_buckbeak','Tượng Buckbeak nhỏ'],['owl','ev_works_owl','Chuồng cú nhỏ'],['fence','ev_works_lantern','Đèn lồng bác Hagrid']];
const PART={w:160,h:144,pivotY:112,baseY:142,maxW:128,maxH:136},DECOR={w:64,h:96,pivotY:80,baseY:94,maxW:50,maxH:72};

function bounds(data,w,h,threshold=1){
 let l=w,t=h,r=-1,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=threshold){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}
 if(r<0)throw Error('Empty artwork');
 return {x:l,y:t,w:r-l+1,h:b-t+1};
}
// Flat #FF00FF -> alpha 0; pixels next to the key lose their magenta spill.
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
// Centred, its lowest point on baseY (the footprint's bottom corner), shrunk evenly to fit maxW × maxH.
async function exportFrame(file,subject,spec){
 const {w,h}=spec,sprite=await sharp(subject).resize(spec.maxW*2,spec.maxH*2,{fit:'inside',kernel:'lanczos3'}).png().toBuffer();
 const m=await sharp(sprite).metadata();
 const painted=await sharp({create:{width:w*2,height:h*2,channels:4,background:'#00000000'}})
  .composite([{input:sprite,left:Math.floor((w*2-m.width)/2),top:spec.baseY*2-m.height}]).png().toBuffer();
 const hdBytes=await sharp(painted).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const hdFile=`decor-assets/hd/${hash(hdBytes).slice(0,24)}.webp`;
 await write(hdFile,hdBytes);
 const data=await sharp(hdBytes).ensureAlpha().resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
 for(let p=3;p<data.length;p+=4){if(data[p]<128)data.fill(0,p-3,p+1);else data[p]=255;}
 const native=await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
 await write(file,native);hd[file]={file:hdFile,density:2,width:w,height:h};
 return {file,width:w,height:h,pivotX:w/2,pivotY:spec.pivotY,bounds:bounds(data,w,h),sha256:hash(native),hd:hdFile};
}

const manifest=JSON.parse(await read('decor-assets-manifest.json')),receipt=[],masters=[];
for(const [project,id,label]of PROJECTS){
 const file=`masters-items/works/works-${project}.png`,master=await read(file),{width,height}=await sharp(master).metadata();
 masters.push({file,sha256:hash(master)});
 const cells=[];
 for(let c=0;c<4;c++){
  const col=c%2,row=Math.floor(c/2),left=Math.floor(col*width/2),top=Math.floor(row*height/2);
  cells.push(await cropSubject(await keyMagenta(await sharp(master).extract({left,top,width:Math.floor((col+1)*width/2)-left,height:Math.floor((row+1)*height/2)-top}).png().toBuffer())));
 }
 for(let i=0;i<3;i++)receipt.push(await exportFrame(`environment/works/${project}-${i+1}.png`,cells[i],PART));
 const a=await exportFrame(`decor-assets/native/${id}.png`,cells[3],DECOR),b=await exportFrame(`decor-assets/native/${id}_right.png`,await sharp(cells[3]).flop().png().toBuffer(),DECOR);
 receipt.push(a,b);
 const atlas=`decor-assets/native/${id}_atlas.png`;
 await write(atlas,await sharp({create:{width:128,height:96,channels:4,background:'#00000000'}}).composite([{input:await read(a.file),left:0,top:0},{input:await read(b.file),left:64,top:0}]).png().toBuffer());
 const hdAtlas=await sharp({create:{width:256,height:192,channels:4,background:'#00000000'}}).composite([{input:await read(a.hd),left:0,top:0},{input:await read(b.hd),left:128,top:0}]).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const atlasHd=`decor-assets/hd/${hash(hdAtlas).slice(0,24)}-atlas.webp`;
 await write(atlasHd,hdAtlas);hd[atlas]={file:atlasHd,density:2,width:128,height:96};
 const spec=({file,width,height,pivotX,pivotY,bounds})=>({file,width,height,pivotX,pivotY,bounds});
 const item={id,...spec(a),kind:'decor',collection:'event',label,group:'Công trình chung',storeItem:false,rotatable:true,rightFile:b.file,rightBounds:b.bounds,footprintTiles:[1,1],angles:['default','right'],
  frames:Array(4).fill(atlas),rightFrames:Array(4).fill(atlas),atlasRects:Array.from({length:4},()=>({x:0,y:0,w:64,h:96})),rightAtlasRects:Array.from({length:4},()=>({x:64,y:0,w:64,h:96})),
  durations:[1000,1000,1000,1000],framesIdentical:true,artRevision:'authored-works-20261122',master:file};
 const index=manifest.items.findIndex(r=>r.id===id);
 if(index<0)manifest.items.push(item);else manifest.items[index]=item;
}
await write('decor-assets-manifest.json',JSON.stringify(manifest,null,2)+'\n');
await write('hd-art.mjs',hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(hd)};`));
await write('masters-items/works/export-receipt.json',JSON.stringify({masters,frames:receipt},null,2)+'\n');

// Contact sheet: each project's three parts and decor on grass with the 2 × 2 / 1 × 1 footprint diamond under them, 2× nearest.
const cw=360,ch=320,layers=[];
const diamond=(cx,cy,n)=>`<polygon points="${cx},${cy-16*n} ${cx+32*n},${cy} ${cx},${cy+16*n} ${cx-32*n},${cy}" fill="none" stroke="#F5D69A" stroke-width="1"/>`;
for(const [r,[project,id]]of PROJECTS.entries())for(let c=0;c<4;c++){
 const left=c*cw,top=r*ch,part=c<3,spec=part?PART:DECOR,file=part?`environment/works/${project}-${c+1}.png`:`decor-assets/native/${id}.png`;
 const ox=left+Math.floor((cw-spec.w*2)/2),oy=top+8,cx=ox+spec.w,cy=oy+spec.pivotY*2;
 layers.push({input:Buffer.from(`<svg width="${cw}" height="${ch}"><rect width="${cw}" height="${ch}" fill="${(r+c)%2?'#4C6B3A':'#3E5B30'}"/>${diamond(cx-left,cy-top,part?4:2)}</svg>`),left,top});
 layers.push({input:await sharp(await read(file)).resize(spec.w*2,spec.h*2,{kernel:'nearest'}).png().toBuffer(),left:ox,top:oy});
}
await write('../docs/codex-briefs/works-01-preview.png',await sharp({create:{width:cw*4,height:ch*4,channels:4,background:'#34443e'}}).composite(layers).png().toBuffer());
console.log('Exported 12 project parts, 4 decor pieces (two facings + atlas), manifest rows, HD registrations and preview.');

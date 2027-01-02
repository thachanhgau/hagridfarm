// Mùa xuân 2027: turns the approved masters into the 112 store pieces and the six trees of levels 500–700.
//   node garden-v05/build-spring-art.mjs <thư mục tranh gốc 2027-mua-xuan> <thư mục HPVNN>      then build-runtime-webp.mjs
// Writes native PNGs (1×), decor-assets/hd WebP (2×), SPRING_ROWS in spring-products.mjs, the trees in level-assets.json/.js and
// their harvest icons in flow-item-art.mjs. Measures: HPVNN docs/garden/item-art-standard.md (converter hagrid-item-art.cjs).
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {buildScript} from './build-level-assets.mjs';import {DB} from './balance-data.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),[art,hpvnn]=process.argv.slice(2).map(p=>path.resolve(p));
const require=createRequire(path.join(hpvnn,'client/package.json')),sharp=require('sharp'),{convert}=require(path.join(hpvnn,'.agents/skills/hpvnn-game-ui/scripts/hagrid-item-art.cjs'));
const text=f=>fs.readFile(f,'utf8'),at=f=>path.join(root,f),blank={r:0,g:0,b:0,alpha:0};
const save=async(f,img)=>{await fs.mkdir(path.dirname(at(f)),{recursive:true});await (f.endsWith('.webp')?img.webp({lossless:true,exact:true,effort:6}):img.png()).toFile(at(f));};
// Ink box of an RGBA buffer.
function ink(data,W,H){let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};}

// 112 pieces: sets A (Tết ở Hogsmeade), D (lối đi, đèn) and E (Làng quê, ids sp_vn_) of mon-do.txt. Kept in step with spring-products.mjs CANVAS.
const CANVAS={'1x1':[64,96],'2x1':[96,112],'3x1':[128,128],'2x2':[128,160],'3x2':[160,192],'3x3':[192,208]};
const plan=(await text(path.join(hpvnn,'docs/plans/2027-01-01-hagrid-mua-xuan/mon-do.txt'))).split('\n'),ramps={},rows=[];
for(const l of (await text(path.join(art,'mau.txt'))).split('\n')){const a=l.trim().split(/\s+/);if(/^sp_/.test(a[0]))ramps[a[0]]=a.slice(1,4);}
let set='';for(const l of plan){const h=l.match(/^## (\w)/);if(h)set=h[1];if(!/^sp_/.test(l)||!/[ADE]/.test(set))continue;
 const [id,label,size,lore,draw]=l.split('|').map(s=>s.trim().normalize('NFC')),own=draw.match(/^\[(\w+ \w+ \w+)\]/);rows.push({id,label,size,lore,ramps:own?own[1].split(' '):ramps[id]});}
if(rows.length!==112)throw Error('112 pieces expected, '+rows.length);
const village=r=>r.id.startsWith('sp_vn_');rows.sort((a,b)=>village(b)-village(a)); // the newest set heads the store's list; same order in garden-spring-rows.js
const out=await Promise.all([0,1,2,3].map(async lane=>{const done=[];for(const [i,r]of rows.entries()){if(i%4!==lane)continue;
 const [W,H]=CANVAS[r.size],row=[r.id,r.label,r.size,r.lore];
 for(const side of ['left','right'])for(const d of [1,2]){
  const {data,info}=await sharp((await convert(path.join(art,'tranh',r.id+'.png'),side,r.size,r.ramps,d)).png).ensureAlpha().raw().toBuffer({resolveWithObject:true}),b=ink(data,info.width,info.height);
  const input=await sharp(data,{raw:info}).extract({left:b.x,top:b.y,width:b.w,height:b.h}).png().toBuffer(),name=r.id+(side==='right'?'_right':'');
  await save(d===1?`decor-assets/native/${name}.png`:`decor-assets/hd/${name}.webp`,sharp({create:{width:W*d,height:H*d,channels:4,background:blank}}).composite([{input,left:Math.floor((W*d-b.w)/2),top:H*d-4*d-b.h}]));
  if(d===1)row.push(b.w,b.h);
 }
 done.push([i,row]);}return done;}));
const springFile=at('spring-products.mjs'),data=out.flat().sort((a,b)=>a[0]-b[0]).map(([,row])=>' '+JSON.stringify(row)+',').join('\n');
await fs.writeFile(springFile,(await text(springFile)).replace(/export const SPRING_ROWS=\[[\s\S]*?\n?\];/,()=>`export const SPRING_ROWS=[\n${data}\n];`));

// Six trees: a 3×2 sheet of 512 px cells (1–4 growth, 5 harvest), each tree in its own colours (VE-CAY.md). `cell` master pixels make one.
const colours={};for(const m of (await text(path.join(art,'cay-tien/VE-CAY.md'))).matchAll(/^\*\*(\w+)\*\*:.*Colours: (.*)$/gm))colours[m[1]]=['#231F2E',...m[2].match(/#[0-9A-F]{6}/gi)].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
async function treeCells(id,cell){
 const pal=colours[id],{data,info}=await sharp(path.join(art,'cay-tien/tranh',id+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true}),N=512/cell,seen=new Map();
 const near=(r,g,b)=>{const k=r<<16|g<<8|b;let v=seen.get(k);if(v===undefined){let best=1e9;pal.forEach((p,i)=>{const q=(p[0]-r)**2*2+(p[1]-g)**2*4+(p[2]-b)**2*3;if(q<best){best=q;v=i;}});seen.set(k,v);}return v;};
 return [0,1,2,3,4].map(o=>{const ox=(o%3)*512,oy=Math.floor(o/3)*512,g=new Int8Array(N*N).fill(-1),px=(x,y)=>x<0||y<0||x>=N||y>=N?-1:g[y*N+x];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=new Map();let n=0;for(let j=0;j<cell;j++)for(let i=0;i<cell;i++){const k=((oy+y*cell+j)*info.width+ox+x*cell+i)*4;if(data[k+3]<128)continue;n++;const v=near(data[k],data[k+1],data[k+2]);c.set(v,(c.get(v)||0)+1);}if(n>=cell*cell/2)g[y*N+x]=[...c].sort((a,b)=>b[1]-a[1])[0][0];}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(px(x,y)>=0&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>px(x+a,y+b)<0))g[y*N+x]=-1;
  const raw=Buffer.alloc(N*N*4);for(let i=0;i<N*N;i++)if(g[i]>=0)raw.set([...pal[g[i]],255],i*4);return {raw,N,b:ink(raw,N,N)};});
}
const trees=[],harvest={};
for(const id of Object.keys(colours)){
 const crop=DB.crops.find(c=>c.id===id),frames=[];
 for(const d of [1,2])for(const [o,{raw,N,b}]of (await treeCells(id,8/d)).entries()){
  // Growth: 64×96, foot on (32, 80). Harvest icon: 64×64, foot on (32, 56).
  const [H,foot]=o<4?[96,80]:[64,56],input=await sharp(raw,{raw:{width:N,height:N,channels:4}}).extract({left:b.x,top:b.y,width:b.w,height:b.h}).png().toBuffer(),left=32*d-Math.round(b.w/2),top=foot*d-b.h;
  const file=d===2?`decor-assets/hd/${o<4?`${id}-${o+1}`:`harvest_${id}`}.webp`:o<4?`native-levels/${id}/frame-0${o+1}.png`:`native-items/harvest_${id}/frame-01.png`;
  await save(file,sharp({create:{width:64*d,height:H*d,channels:4,background:blank}}).composite([{input,left,top}]));
  if(d===1){const spec={file,width:64,height:H,pivotX:32,pivotY:foot,bounds:{x:left,y:top,w:b.w,h:b.h}};if(o<4)frames.push(spec);else harvest['harvest_'+id]=spec;}
 }
 const still={frames:[3],durations:[1200],loop:true};
 trees.push({id,label:crop.label,kind:'crop',frames,clips:{growth:{frames:[0,1,2,3],durations:[900,900,900,900],loop:false},idle:still,action:still}});
}
const levels=JSON.parse(await text(at('level-assets.json')));levels.items=[...levels.items.filter(i=>!colours[i.id]),...trees];levels.itemCount=levels.items.length;levels.frameCount=levels.items.reduce((n,i)=>n+i.frames.length,0);
await fs.writeFile(at('level-assets.json'),JSON.stringify(levels,null,2)+'\n');await fs.writeFile(at('level-assets.js'),buildScript(levels));
const flow=await text(at('flow-item-art.mjs')),icons=JSON.parse(flow.match(/Object\.freeze\((\{[\s\S]*\})\)/)[1]);
await fs.writeFile(at('flow-item-art.mjs'),flow.replace(/Object\.freeze\(\{[\s\S]*\}\)/,()=>`Object.freeze(${JSON.stringify({...icons,...harvest},null,2)})`));
console.log(JSON.stringify({pieces:rows.length,trees:trees.map(t=>t.id+' '+t.frames.map(f=>f.bounds.w+'x'+f.bounds.h).join(' ')+' | '+Object.values(harvest['harvest_'+t.id].bounds).join(','))},null,1));

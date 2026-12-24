// «Công trình chung» (Section 4, 22/11/2026; redrawn on coordinate locks the same day, docs/codex-briefs/works-02.md).
// Pipeline, per Codex sheet (2 × 2 cells of 512, flat magenta):
//   1. cut each cell's fixed canvas rectangle (works-locks.mjs); never crop to the ink or fit it into a box;
//   2. magenta key + edge despill;
//   3. tone-match in OKLab to the garden's wood and stone (hut, fences, sign, kitchen corner: chroma median ~0.045,
//      lightness median ~0.45);
//   4. HD webp = canvas × 2;
//   5. native PNG = canvas ÷ K, binary alpha, snapped to SPRITE_PALETTE (docs/art-bible.md §3);
//   6. measure the front base edges of the ground blocks marked `measure` on the native raster against the lock, else stop;
//      thin posts, rails and gates are checked on the preview, which draws every solid lock block over the cut.
// Outputs:
//   - parts: environment/works/<project>-<n>.png (160 × 144, pivot 80,112 = centre of the 2 × 2 footprint);
//   - decor: decor-assets/native/ev_works_<id>.png + right view + atlas + manifest row.
// Only environment/works/* and the ev_works_* / ev_week_* records belong to this importer. Then run build-runtime-webp.mjs.
// `node build-works-art.mjs week` imports the sheets of «Tuần lễ của bác Hagrid» (WEEK_LOCKS, masters-items/week) instead.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {SPRITE_PALETTE} from './palette.mjs';
import {CELL, LOCKS, WEEK_LOCKS, boxFaces, canvasRect, measuredEdges} from './works-locks.mjs';
import {pixelAxisError} from './audit-noel-native-axes.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const sharp=createRequire(import.meta.url)(process.env.SHARP_MODULE||'/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read=f=>fs.readFile(path.join(root,f));
async function write(f,data){await fs.mkdir(path.dirname(path.join(root,f)),{recursive:true});await fs.writeFile(path.join(root,f),data);}
const hash=b=>createHash('sha256').update(b).digest('hex');
const hdText=(await read('hd-art.mjs')).toString();
const hd=JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);
// Weeks 10–26 run alone: `node build-works-art.mjs week w10,w14,w18,w22,w26`. A full run would also rewrite the older rows, whose
// pivots ground-centre.mjs has corrected since.
const WEEK=process.argv[2]==='week',ONLY=process.argv[3]?.split(','),ALL=WEEK?WEEK_LOCKS:LOCKS,SHEETS=ONLY?Object.fromEntries(ONLY.map(k=>[k,ALL[k]])):ALL;
// Which cell of a sheet is a 1×1 decoration; the others are the project's parts, in order.
const DECOR_ID={hut:{3:'ev_works_hut'},buckbeak:{3:'ev_works_buckbeak'},owl:{3:'ev_works_owl'},fence:{3:'ev_works_lantern'},
 kitchen:{3:'ev_week_kitchen'},tet:{3:'ev_week_tet'},appeal:{3:'ev_week_buckbeak'},pieces1:{0:'ev_week_flobber',1:'ev_week_niffler',2:'ev_week_sprout',3:'ev_week_valentine'},pieces2:{0:'ev_week_skrewt',1:'ev_week_bowtruckle'},
 w10:{0:'ev_week_gnomes',1:'ev_week_foal',2:'ev_week_cabbage',3:'ev_week_exam'},w14:{0:'ev_week_centaur',1:'ev_week_grawp',2:'ev_week_felix',3:'ev_week_luna'},
 w18:{0:'ev_week_maze',1:'ev_week_monsterbook',2:'ev_week_egg',3:'ev_week_rockcakes'},w22:{0:'ev_week_snargaluff',1:'ev_week_wedding',2:'ev_week_phoenix',3:'ev_week_worldcup'},w26:{0:'ev_week_burrow'},grass:{}};
// Things hidden in the garden (garden-week-ui.mjs hiddenArt): one 64 × 64 raster each, no catalogue row.
const HIDDEN_FILE={w26:{1:'environment/week/hidden-luna.png',2:'environment/week/hidden-monsterbook.png'},grass:{0:'environment/duty/grass-1.png',1:'environment/duty/grass-2.png'}};
const RUN=process.argv[3]==='grass'?'grass':'week-04'; // names the receipt and the preview of a run with a third argument
const SET=WEEK?{masters:'masters-items/week',prefix:'week',group:'Tuần lễ của bác Hagrid',revision:'authored-week-20261224-locked',preview:ONLY?`${RUN}-preview.png`:'week-01-preview.png'}
 :{masters:process.env.WORKS_MASTERS||'masters-items/works',prefix:'works',group:'Công trình chung',revision:'authored-works-20261122-locked',preview:'works-02-preview.png'};
// Measured 22/11 on environment/layers/hut.png, fenceNE/NW, hagrid-farm-sign, ev_kitchen_corner (HD, alpha > 200).
const TONE={chroma:0.05,lightness:0.46};

// OKLab (Björn Ottosson).
const toLin=c=>(c/=255)<=0.04045?c/12.92:((c+0.055)/1.055)**2.4,toSrgb=c=>Math.round(255*Math.min(1,Math.max(0,c<=0.0031308?12.92*c:1.055*c**(1/2.4)-0.055)));
function oklab(r,g,b){r=toLin(r);g=toLin(g);b=toLin(b);
 const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
 return [0.2104542553*l+0.793617785*m-0.0040720468*s,1.9779984951*l-2.428592205*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.808683649*s];}
function srgb(L,a,b){const l=(L+0.3963377774*a+0.2158037573*b)**3,m=(L-0.1055613458*a-0.0638541728*b)**3,s=(L-0.0894841775*a-1.291485548*b)**3;
 return [toSrgb(4.0767416621*l-3.3077115913*m+0.2309699292*s),toSrgb(-1.2684380046*l+2.6097574011*m-0.3413193965*s),toSrgb(-0.0041960761*l-0.7034186147*m+1.707614701*s)];}
const PAL=SPRITE_PALETTE.map(h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return {c,lab:oklab(...c)};});
const median=v=>[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)];

// Flat #FF00FF -> alpha 0; pixels next to the key lose their magenta spill.
function keyMagenta(data,w,h){
 const key=new Uint8Array(w*h);
 for(let i=0;i<w*h;i++){const r=data[i*4],g=data[i*4+1],b=data[i*4+2];if(r>150&&b>150&&g<120&&Math.abs(r-b)<90)key[i]=1;}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x;if(key[i]){data[i*4+3]=0;continue;}
  let near=false;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<w&&yy<h&&key[yy*w+xx]){near=true;break;}}
  if(!near)continue;
  const g=data[i*4+1],cap=g+40;
  if(data[i*4]>cap&&data[i*4+2]>cap){data[i*4]=Math.min(data[i*4],cap);data[i*4+2]=Math.min(data[i*4+2],cap);}
 }
}
// One chroma scale and one lightness shift for the whole sheet: every cell keeps the same relative colours,
// glow included (it stays the brightest, warmest part).
function toneOf(pixels){
 const C=[],L=[];
 for(const d of pixels)for(let i=0;i<d.length;i+=4)if(d[i+3]>=128){const [l,a,b]=oklab(d[i],d[i+1],d[i+2]);C.push(Math.hypot(a,b));L.push(l);}
 // Weeks 10–26 carry their meaning in colour (a pure gold foal, green shamrocks, white foam): a light touch only, or the snap below
 // finds grey-blue and brown neighbours for washed-out greens and golds.
 if(ONLY)return {scale:Math.max(0.85,Math.min(1,TONE.chroma/median(C))),shift:Math.max(-0.04,Math.min(0.04,TONE.lightness-median(L)))};
 return {scale:Math.min(1,TONE.chroma/median(C)),shift:TONE.lightness-median(L)};
}
function applyTone(d,{scale,shift}){
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const [l,a,b]=oklab(d[i],d[i+1],d[i+2]);d.set(srgb(Math.min(0.98,Math.max(0.05,l+shift)),a*scale,b*scale),i);}
}
// Nearest OKLab colour, with extra weight on matching chroma: neutral stone takes the grey-blue stone ramp, as the hut's
// does, instead of flickering into brown.
function snapPalette(d){
 const cache=new Map();
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const k=(d[i]<<16)|(d[i+1]<<8)|d[i+2];
  if(!cache.has(k)){const p=oklab(d[i],d[i+1],d[i+2]),cp=Math.hypot(p[1],p[2]);cache.set(k,PAL.reduce((best,q)=>{const e=(q.lab[0]-p[0])**2+(q.lab[1]-p[1])**2+(q.lab[2]-p[2])**2+(ONLY?1:3)*(Math.hypot(q.lab[1],q.lab[2])-cp)**2;return e<best.e?{e,c:q.c}:best;},{e:Infinity}).c);}
  d.set(cache.get(k),i);}
}
// After the snap, a lone pixel whose 8 neighbours mostly (≥ 5) share one other colour takes that colour: neutral stone
// sits between the blue-grey and brown ramps and would otherwise flicker between them. Edges and details survive.
function despeckle(d,w,h){
 const src=Buffer.from(d),key=i=>src[i+3]?(src[i]<<16)|(src[i+1]<<8)|src[i+2]:-1;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=(y*w+x)*4;if(!src[i+3])continue;const me=key(i),count=new Map();
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const k=key(((y+dy)*w+x+dx)*4);count.set(k,(count.get(k)||0)+1);}
  if(count.get(me))continue;
  for(const [k,n] of count)if(n>=5&&k>=0){d[i]=k>>16;d[i+1]=(k>>8)&255;d[i+2]=k&255;break;}
 }
}
// Two separate gates (docs/grid-fit-guideline.md §4.1 item 5), on the lowest opaque pixel per column along each
// measured front base edge (4 px corner caps excluded):
//   angle    — residual to the exact ±0.5 line (pixelAxisError, as audit-noel-native-axes.mjs), ≤ 1 native px;
//   position — that line's offset from the lock's edge, ≤ 2 native px (the footprint gate).
function measureEdges(d,w,spec,boxes){
 const bottom=x=>{for(let y=spec.h-1;y>=0;y--)if(d[(y*w+x)*4+3])return y;return -1;};
 return measuredEdges(spec,boxes).map(({side,a,b})=>{
  const slope=(b[1]-a[1])/(b[0]-a[0]),points=[];
  for(let x=Math.ceil(a[0])+4;x<=Math.floor(b[0])-4;x++){const y=bottom(x);if(y<0)return {side,passed:false,missing:x};points.push([x+0.5,y+0.5]);}
  const {axisIntercept,maxPixelError}=pixelAxisError(points,slope),offset=axisIntercept-(a[1]-slope*a[0]);
  return {side,maxPixelError:+maxPixelError.toFixed(2),offset:+offset.toFixed(2),columns:points.length,passed:maxPixelError<=1&&Math.abs(offset)<=2};
 });
}
async function exportCanvas(file,canvas,spec,boxes){
 const {w,h}=spec,k=spec.k;
 const hdBytes=await sharp(canvas,{raw:{width:w*k,height:h*k,channels:4}}).resize(w*2,h*2,{kernel:'lanczos3'}).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const hdFile=`decor-assets/hd/${hash(hdBytes).slice(0,24)}.webp`;
 await write(hdFile,hdBytes);
 const data=await sharp(canvas,{raw:{width:w*k,height:h*k,channels:4}}).resize(w,h,{kernel:'lanczos3'}).raw().toBuffer();
 for(let p=3;p<data.length;p+=4){if(data[p]<128)data.fill(0,p-3,p+1);else data[p]=255;}
 snapPalette(data);despeckle(data,w,h);
 const native=await sharp(data,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
 await write(file,native);hd[file]={file:hdFile,density:2,width:w,height:h};
 let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
 return {file,width:w,height:h,pivotX:spec.pivotX,pivotY:spec.pivotY,bounds:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1},sha256:hash(native),hd:hdFile,edges:boxes?measureEdges(data,w,spec,boxes):undefined};
}
const flopRaw=(d,w,h)=>{const o=Buffer.alloc(d.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++)d.copy(o,(y*w+(w-1-x))*4,(y*w+x)*4,(y*w+x)*4+4);return o;};

const partFile=(project,i)=>HIDDEN_FILE[project]?.[i]||`environment/works/${project}-${i+1}.png`;
const manifest=JSON.parse(await read('decor-assets-manifest.json')),receipt=[],masters=[];
for(const [project,cells] of Object.entries(SHEETS)){
 const file=`${SET.masters}/${SET.prefix}-${project}.png`,master=await read(file),meta=await sharp(master).metadata();
 if(meta.width!==CELL*2||meta.height!==CELL*2)throw Error(`${file}: ${meta.width}×${meta.height}, the locks need ${CELL*2}×${CELL*2}`);
 masters.push({file,sha256:hash(master)});
 const canvases=[];
 for(const [i,[,spec]] of cells.entries()){
  const r=canvasRect(spec),left=(i%2)*CELL+r.left,top=Math.floor(i/2)*CELL+r.top;
  const d=await sharp(master).extract({left,top,width:r.width,height:r.height}).ensureAlpha().raw().toBuffer();
  keyMagenta(d,r.width,r.height);canvases.push(d);
 }
 const tone=toneOf(canvases);canvases.forEach(d=>applyTone(d,tone));
 for(const [i,[label,spec,boxes]] of cells.entries())if(!DECOR_ID[project][i])receipt.push({label,tone,...await exportCanvas(partFile(project,i),canvases[i],spec,boxes)});
 for(const [i,id] of Object.entries(DECOR_ID[project])){
 const [label,spec,boxes]=cells[i],K=spec.k;
 const a=await exportCanvas(`decor-assets/native/${id}.png`,canvases[i],spec,boxes);
 const b=await exportCanvas(`decor-assets/native/${id}_right.png`,flopRaw(canvases[i],spec.w*K,spec.h*K),spec,null);
 receipt.push({label,tone,...a},{label:label+' (right)',...b});
 const atlas=`decor-assets/native/${id}_atlas.png`;
 await write(atlas,await sharp({create:{width:128,height:96,channels:4,background:'#00000000'}}).composite([{input:await read(a.file),left:0,top:0},{input:await read(b.file),left:64,top:0}]).png().toBuffer());
 const hdAtlas=await sharp({create:{width:256,height:192,channels:4,background:'#00000000'}}).composite([{input:await read(a.hd),left:0,top:0},{input:await read(b.hd),left:128,top:0}]).webp({quality:90,alphaQuality:100,effort:6}).toBuffer();
 const atlasHd=`decor-assets/hd/${hash(hdAtlas).slice(0,24)}-atlas.webp`;
 await write(atlasHd,hdAtlas);hd[atlas]={file:atlasHd,density:2,width:128,height:96};
 const row=({file,width,height,pivotX,pivotY,bounds})=>({file,width,height,pivotX,pivotY,bounds});
 const item={id,...row(a),kind:'decor',collection:'event',label,group:SET.group,storeItem:false,rotatable:true,rightFile:b.file,rightBounds:b.bounds,footprintTiles:[1,1],angles:['default','right'],
  frames:Array(4).fill(atlas),rightFrames:Array(4).fill(atlas),atlasRects:Array.from({length:4},()=>({x:0,y:0,w:64,h:96})),rightAtlasRects:Array.from({length:4},()=>({x:64,y:0,w:64,h:96})),
  durations:[1000,1000,1000,1000],framesIdentical:true,artRevision:SET.revision,master:file};
 const index=manifest.items.findIndex(r=>r.id===id);
 if(index<0)manifest.items.push(item);else manifest.items[index]=item;
 }
}
const failed=receipt.filter(r=>r.edges?.some(e=>!e.passed));
await write(`${WEEK?SET.masters:'masters-items/works'}/export-receipt${ONLY?`-${RUN}`:''}.json`,JSON.stringify({method:'front base edges of the measured ground blocks, lowest opaque pixel per column, 4 px corner caps excluded: angle = residual to the exact ±0.5 line ≤ 1 native px; position = offset from the lock edge ≤ 2 native px',masters,frames:receipt},null,2)+'\n');
console.log(receipt.filter(r=>r.edges?.length).map(r=>`${r.label.padEnd(26)} ${r.edges.map(e=>`angle ${e.maxPixelError} offset ${e.offset}`).join(' | ')} ${r.edges.every(e=>e.passed)?'ok':'FAIL'}`).join('\n'));
if(failed.length){console.error(`${failed.length} cut(s) miss the lock: nothing written to the manifest. Redraw those cells.`);process.exit(1);}
await write('decor-assets-manifest.json',JSON.stringify(manifest,null,2)+'\n');
await write('hd-art.mjs',hdText.replace(/export const HD_ART=\{.*\};/,()=>`export const HD_ART=${JSON.stringify(hd)};`));

// Contact sheet: every cut at 3× nearest on grass, every solid lock block drawn over it in thin cyan (the visual axis
// check for posts, rails and gates) and the measured edges in white.
const cw=500,ch=460,layers=[];
for(const [r,[project,cells]] of Object.entries(SHEETS).entries())for(const [c,[,spec,boxes]] of cells.entries()){
 const id=DECOR_ID[project][c],file=id?`decor-assets/native/${id}.png`:partFile(project,c),S=3,left=c*cw,top=r*ch,ox=left+Math.floor((cw-spec.w*S)/2),oy=top+8;
 const rect=canvasRect(spec),nat=([x,y])=>`${(ox-left+(x-rect.left)/spec.k*S).toFixed(1)},${(oy-top+(y-rect.top)/spec.k*S).toFixed(1)}`,pt=p=>`${ox-left+p[0]*S},${oy-top+p[1]*S}`;
 const wire=boxes.filter(b=>!b.free).flatMap(b=>boxFaces(spec,[0,0],b.box)).map(f=>`<polygon points="${f.pts.map(nat).join(' ')}" fill="none" stroke="#7FE0F0" stroke-opacity=".55" stroke-width="1"/>`).join('');
 const edges=measuredEdges(spec,boxes).map(e=>`<line x1="${pt(e.a).split(',')[0]}" y1="${pt(e.a).split(',')[1]}" x2="${pt(e.b).split(',')[0]}" y2="${pt(e.b).split(',')[1]}" stroke="#fff" stroke-width="1.5"/>`).join('');
 layers.push({input:Buffer.from(`<svg width="${cw}" height="${ch}"><rect width="${cw}" height="${ch}" fill="${(r+c)%2?'#4C6B3A':'#3E5B30'}"/></svg>`),left,top});
 layers.push({input:await sharp(await read(file)).resize(spec.w*S,spec.h*S,{kernel:'nearest'}).png().toBuffer(),left:ox,top:oy});
 layers.push({input:Buffer.from(`<svg width="${cw}" height="${ch}">${wire}${edges}</svg>`),left,top});
}
await write(`../docs/codex-briefs/${SET.preview}`,await sharp({create:{width:cw*4,height:ch*Object.keys(SHEETS).length,channels:4,background:'#34443e'}}).composite(layers).png().toBuffer());
console.log(`Exported ${receipt.length} cuts from ${Object.keys(SHEETS).length} sheets, manifest rows, HD registrations, receipt and preview.`);

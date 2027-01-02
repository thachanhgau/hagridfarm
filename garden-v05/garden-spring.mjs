// Spring sky (trial, 02/01/2027): the farm is an island floating on a sea of clouds, snow peaks and cherry hills rising out of it.
// Imported only when spring is on; the renderer bakes it into the ground and the page backdrop, so a frame only adds petals.
import {clearStops,elfPose} from './garden-elves.mjs?v=27.1.36';
import {activeMap} from './garden-maps.mjs?v=27.1.36';
const dir='environment/spring/';
export const SPRING_FILES=Object.freeze(['nen_troi','may_chan','cloud_long','cloud_round','torii','toro','bang_ten','crane_up','crane_down'].map(id=>dir+id+'.png'));
// One painted 2560x1440 page tile, seamless on all four sides; built by bien-may/nui.cjs in the spring art folder.
export const SPRING_TILE=dir+'nen_troi.png';
export const SPRING_SKY='#bed9ef';
// Moonlit night: the same pictures in the night palette, and the moon itself.
const NIGHT_SKY='#34457f',MOON=dir+'trang.png',MOON_BED=dir+'trang_nen.png',GLOW=dir+'den.png',DEM=new Set(['nen_troi','may_chan','cloud_long','cloud_round'].map(id=>dir+id+'.png'));
export const nightFile=file=>DEM.has(file)?file.replace('.png','_dem.png'):file;
export const springFiles=night=>night?[...SPRING_FILES.map(nightFile),MOON,MOON_BED,GLOW]:SPRING_FILES;
export const skyColor=night=>night?NIGHT_SKY:SPRING_SKY;
// The great moon stands over the hut, its top above the map's edge: a page layer shows it whole behind the canvas, and its
// disc is a hole in the ground picture. So hut and fence stand in front of it and the night tint never dulls it. Halo and
// clouds inside the map are baked into the sky (MOON_BED); each frame also slides the moon under the hole, for the postcards.
const MOON_AT=[984,118],MOON_R=150;
export const moonBox=image=>{const img=image(MOON);return {src:img.src,x:MOON_AT[0]-img.width/2,y:MOON_AT[1]-img.height/2,w:img.width,h:img.height};};
function openMoon(c,image){
 const img=image(MOON_BED),[x,y]=MOON_AT;c.drawImage(img,x-img.width/2,y-img.height/2);
 for(let dy=1-MOON_R;dy<MOON_R-1;dy++){const half=Math.floor(Math.sqrt((MOON_R-1)**2-(dy+.5)**2));c.clearRect(x-half,y+dy,half*2,1);}
}
export function drawMoon(c,image){const img=image(MOON);c.save();c.globalCompositeOperation='destination-over';c.drawImage(img,MOON_AT[0]-img.width/2,MOON_AT[1]-img.height/2);c.restore();}
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0;};

export function drawBits(c,bits){for(const [img,x,y,flip] of bits){if(flip){c.save();c.translate(x+img.width,y);c.scale(-1,1);c.drawImage(img,0,0);c.restore();}else c.drawImage(img,x,y);}}

const GROUND=['#655663','#84747a','#6f8c48','#84a552','#96b65e','#a9c671'];
const rgb=GROUND.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
// Canvas paths are smooth-edged; the garden is not. Draw on a map-size sheet, snap to the ramp, add blades and stones.
function crisp(c,W,H,make,draw,carve){
 const sheet=make(W,H),s=sheet.getContext('2d',{willReadFrequently:true});draw(s);
 const im=s.getImageData(0,0,W,H),d=im.data,px=new Uint32Array(d.buffer);let last=0,tone=0;
 for(let i=0,n=0;i<d.length;i+=4,n++){
  const p=px[n];if(!p)continue;if(d[i+3]<128){px[n]=0;continue;}
  let k=tone;if(p!==last){let best=1e9;for(let j=0;j<rgb.length;j++){const e=Math.abs(rgb[j][0]-d[i])+Math.abs(rgb[j][1]-d[i+1])+Math.abs(rgb[j][2]-d[i+2]);if(e<best){best=e;k=j;}}last=p;tone=k;}
  const x=n%W,y=(n-x)/W,h=hash(x>>1,y)%23;
  if(k===4)k=h<2?3:h===2?5:4;else if(k<2)k=hash(x>>2,y>>1)%7===0?1-k:k;
  d[i]=rgb[k][0];d[i+1]=rgb[k][1];d[i+2]=rgb[k][2];d[i+3]=255;
 }
 carve?.(d);
 s.putImageData(im,0,0);c.drawImage(sheet,0,0,W,H);sheet.width=sheet.height=0;
}
const smooth=v=>v*v*(3-2*v),at=(x,y)=>(hash(x,y)%1024)/1023;
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v;}
const ROCK=['#4b3d4e','#655663','#84747a','#a39394','#bdafa8'],LEAF=['#4f6b3a','#6f8c48','#96b65e'],WATER=['#8cc4de','#b4dcec','#d8eff5','#f4fbfa'];
const pack=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rock=ROCK.map(pack),leaf=LEAF.map(pack),water=WATER.map(pack);
// Where the grass edge and the underside end in each column, and the falls: [left, top, bottom, width].
let brink=null,foot=null,falls=[];const RIM=20,RIM_DEEP=34;
const deepAt=(x,l,r)=>(26+150*(1-Math.abs(x-(l+r)/2)/((r-l)/2))**.8)*(.45+.8*noise((x>>1)/21,3)+.3*noise((x>>1)/6,9));
// A ground taken from the store is never drawn here, so the renderer measures it on its own.
export function measureRim(points,W,H){
 brink=new Int32Array(W);foot=new Int32Array(W);falls=[];let l=W,r=0;
 const edge=(x,y)=>{for(let q=-RIM;q<=RIM;q++){const X=Math.round(x)+q;if(X>=0&&X<W)brink[X]=Math.max(brink[X],Math.min(H-1,Math.round(y+RIM_DEEP+Math.sqrt(RIM*RIM-q*q))-1));}};
 points.forEach((a,i)=>{const b=points[(i+1)%points.length],n=Math.max(1,Math.ceil(Math.abs(b[0]-a[0])));for(let k=0;k<=n;k++)edge(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);});
 for(let x=0;x<W;x++)if(brink[x]){l=Math.min(l,x);r=x;}
 for(let x=l;x<=r;x++)foot[x]=Math.min(H-26-Math.round(noise((x>>1)/9,13)*16),Math.round(brink[x]+deepAt(x,l,r)));
 // Each fall slips over the grass edge, so its top follows the slope; none near the front corner, where the cliff is too low.
 for(const [x,w] of [[640,24],[770,34],[1440,26],[1560,46],[1890,26]])falls.push([x,Math.max(brink[x],brink[x+w])-12,Math.min(H-16,foot[x]+14),w]);
 return [l,r];
}

// The farm as a floating island: a grassy rim, then a craggy underside that deepens toward the middle, with falls and cloud.
export function drawRim(c,points,image,W,H,make,night=false){
 if(night)openMoon(c,image);
 const [l,r]=measureRim(points,W,H),mid=(l+r)/2;
 crisp(c,W,H,make,c=>{
  const shape=(dy,grow,color)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.closePath();c.fillStyle=c.strokeStyle=color;c.lineWidth=grow*2;c.lineJoin='round';c.stroke();c.fill();};
  for(let dy=RIM_DEEP;dy>0;dy-=2)shape(dy,RIM,dy>24?GROUND[0]:dy>9?GROUND[1]:GROUND[2]);
  shape(0,RIM,GROUND[4]);
 },d=>{
  const put=(x,y,k)=>{if(y>=0&&y<H){const o=(y*W+x)*4;d[o]=k[0];d[o+1]=k[1];d[o+2]=k[2];d[o+3]=255;}};
  for(let x=l;x<=r;x++){
   const q=x>>1,deep=deepAt(x,l,r),y0=brink[x]-16-Math.round(noise(q/5,5)*9);
   for(let y=y0;y<=foot[x];y++){const e=y>>1,u=(y-y0)/(foot[x]-y0+1),v=noise(q/11+e/40,e/21)*.62+noise(q/4,e/8)*.38+(x<mid?.1:-.1)-u*.3;put(x,y,rock[Math.max(0,Math.min(4,Math.floor(v*5+.35)))]);}
   if(hash(q,77)%17===0){const n=10+hash(q,78)%Math.max(12,Math.round(deep*.55));for(let y=y0;y<Math.min(y0+n,foot[x]-6);y++){put(x,y,leaf[hash(q,y>>2)%3]);if((y>>1)%4===0&&x+2<r)put(x+2,y,leaf[2]);}}
  }
  for(const [x,,b,w] of falls)
   for(let i=0;i<w;i++)for(let y=brink[x+i]-20+(i<3||i>w-4?3:0);y<b;y++)put(x+i,y,water[Math.max(0,Math.min(3,Math.floor((noise(i/2.6+x,y/24)*.75+noise(i*.9+x,y/9)*.25+(i<2||i>w-3?-.18:.12))*4)))]);
 });
 const puffs=[];
 points.forEach((a,i)=>{const b=points[(i+1)%points.length];if(b[0]<a[0])return;const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/62));
  for(let k=0;k<n;k++){const h=hash(Math.round(a[0])+k*31,Math.round(a[1])+i*17),t=(k+(h%50)/100)/n;if(h%7)puffs.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-8-(h>>>5)%10,h]);}});
 // Cloud at the island's foot: a thin far row, a full near row, and one puff where each fall lands.
 for(let x=0;x<W;x+=46){const h=hash(x,41);if(foot[x]&&h%4)puffs.push([x+h%30,foot[x]+12+(h>>>5)%34,h]);}
 for(const [x,,b,w] of falls)puffs.push([x+w/2,b+16,2],[x+w/2-34,b+24,3]);
 for(const p of puffs){p[0]=Math.max(84,Math.min(W-84,p[0]));p[1]=Math.min(p[1],H-3);}
 puffs.sort((p,q)=>p[1]-q[1]);
 for(const [x,y,h] of puffs){const img=image(dir+(h%3?'cloud_long':'cloud_round')+'.png');drawBits(c,[[img,Math.round(x-img.width/2),Math.round(y-img.height),(h>>>8&1)===1]]);}
 // The cloud bank under the front corner runs on past the map edge: the page tile carries the same bank at the same spot.
 c.drawImage(image(dir+'may_chan.png'),560,H-150);
}

// Water sliding down the falls, specks of foam at the bottom.
export function drawFalls(c,clock){
 for(const [x,a,b,w] of falls){const n=b-a;
  for(let i=0;i<w/2;i++){const h=hash(x+i,5),y=a+Math.floor(clock*.07+h%n)%n;c.fillStyle=i%3?WATER[3]:WATER[0];c.fillRect(x+1+h%(w-3),y,2,Math.min(5+h%9,b-y));}
  for(let i=0;i<5;i++){const h=hash(x+i,Math.floor(clock/260));c.fillStyle=WATER[3];c.fillRect(x-6+h%(w+12),b-4-(h>>>6)%8,2,2);}
 }
}
// The Lý dragon (trial: ?rong=0..3 egg stages, 4 hatched): egg on its lotus pedestal where December's hearth stood, then the
// hatchling on the cottage lawn, and the grown dragon crossing the sky. Pictures load the first time they are drawn.
// Its lawn lies between the owl post and the front fence: inside the smallest garden (row 9.5) and off every plot of both maps.
export const DRAGON={stops:[[2.6,8.5,'idle',2600],[4.4,8.5,'play',3200],[4.4,8.8,'puff',2600],[2.6,8.8,'walk-1',0]],sleep:[2.6,8.5]};
export function dragonObjects(iso,clock,{stage,night=false,blocked=[]}){
 const put=(id,[col,row],file,box,flip=false)=>{const [x,y]=iso(col,row);return {kind:'elf',id,feet:[col,row],xy:[Math.round(x),Math.round(y)],flip,still:id==='ly-egg',asset:{...box,file:`${dir}rong/${file}.png`}};};
 const egg=put('ly-egg',[activeMap().hearth[0]-1,activeMap().hearth[1]+.5],stage>3?'trung-vo':'trung-'+stage,{width:96,height:96,pivotX:48,pivotY:92,bounds:{x:6,y:8,w:84,h:84}});
 if(stage<4)return [egg];
 const stops=clearStops(DRAGON.stops,blocked);if(!stops)return [egg];
 const [col,row,pose,flip]=night?[...DRAGON.sleep,'sleep',false]:elfPose('ly',clock,stops);
 return [egg,put('ly',[col,row],'con-'+pose,{width:112,height:112,pivotX:56,pivotY:108,bounds:{x:10,y:26,w:92,h:82}},flip)];
}
// It swims: the picture goes up and down in strips four pixels wide, a little more towards the tail.
export function drawDragon(c,image,W,clock){
 const img=image(dir+'rong/lon.png');if(!img)return;
 const x=Math.round(W+40-clock*.05%(W+460)),y=26+Math.round(Math.sin(clock/2600)*10);
 for(let i=0;i<img.width;i+=4)c.drawImage(img,i,0,4,img.height,x+i,y+Math.round(Math.sin(clock/340-i/26)*(1+i/64)),4,img.height);
}
// The blessing (trial: ?rong=4&phuc=1, over and over): the sky darkens, the dragon swims low over the garden at twice its size,
// gold rain follows its pearl, each crop the pearl has passed is ripe, and a small pearl falls on the hatchling's lawn.
export const BLESSING={ms:22000,from:1800,speed:.215,drop:1500};
const PEARL=[44,228],GOLD=['#fdf3c8','#ffe08a','#f3b63f'],LAWN=[3.4,9.5];
const shine=(c,x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,214,110,${a})`);g.addColorStop(.35,`rgba(232,158,52,${a*.45})`);g.addColorStop(1,'rgba(232,158,52,0)');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalCompositeOperation='source-over';};
const pearlX=(W,t)=>W+100-(t-BLESSING.from)*BLESSING.speed;
export function blessedEntry(entry,x,W,clock,now){
 const grow=entry.growMs||1;return {...entry,growMs:grow,plantedAt:now-grow*(x>pearlX(W,clock%BLESSING.ms)?1:.55)};
}
export function drawBlessing(c,image,W,H,clock,iso,night=false){
 const img=image(dir+'rong/lon.png');if(!img)return;
 const t=clock%BLESSING.ms,out=(W+900)/BLESSING.speed+BLESSING.from,near=Math.max(0,Math.min(1,t/1800,(BLESSING.ms-t)/2200));
 const px=Math.round(pearlX(W,t)),py=Math.round(H*.34+Math.sin(t/2500)*120),x=px-PEARL[0],y=py-PEARL[1];
 c.save();c.imageSmoothingEnabled=false;
 // The veil ends before the map does, so the page's own sky shows no edge.
 const veil=c.createRadialGradient(0,0,0,0,0,1);veil.addColorStop(0,'rgba(34,24,66,1)');veil.addColorStop(.6,'rgba(34,24,66,.85)');veil.addColorStop(1,'rgba(34,24,66,0)');
 c.save();c.globalAlpha=near*(night?.3:.56);c.translate(W/2,H/2);c.scale(W/2,H/2);c.fillStyle=veil;c.fillRect(-1,-1,2,2);c.restore();
 // Gold rain: thick right behind the pearl, thinning with distance; it lingers a little when the dragon is gone.
 c.globalAlpha=near;
 for(let i=0;i<900;i++){
  const a=hash(i,61),gone=(a%2000)/2000,X=px+20+Math.floor(gone*gone*2300);if(X<0||X>=W)continue;
  const Y=Math.floor((clock*(.62+(a>>>12)%40/100)+(a>>>4)%H)%H),n=14+(a>>>9)%26;c.fillStyle=GOLD[a%3];c.fillRect(X,Y,a%5?2:4,n);
 }
 const k=Math.floor(clock/120);
 for(let i=0;i<110;i++){const s=k+hash(i,71),a=s%14;if(a>4)continue;const X=hash(i,Math.floor(s/14)+300)%W,Y=Math.floor(H*.16)+hash(i,Math.floor(s/14)+1300)%Math.floor(H*.66);if(X<px)continue;
  const r=a===2?7:a===1||a===3?4:2;c.fillStyle=GOLD[i%2];c.fillRect(X-r,Y-1,r*2+2,2);c.fillRect(X-1,Y-r,2,r*2+2);}
 if(t<out){
  shine(c,px,py,430+Math.round(Math.sin(clock/300)*20),.8);
  const dy=Math.round(Math.sin(clock/420-PEARL[0]/52)*1.5)*2;
  for(let i=0;i<16;i++){const q=i*Math.PI/8+clock/2600,far=i%2?84:130+Math.round(Math.sin(clock/240+i)*14);c.fillStyle=GOLD[i%2];for(let r=52;r<far;r+=6)c.fillRect(Math.round((px+Math.cos(q)*r)/2)*2,Math.round((py+dy+Math.sin(q)*r)/2)*2,r>far-24?2:4,r>far-24?2:4);}
  for(let i=0;i<img.width;i+=2)c.drawImage(img,i,0,2,img.height,x+i*2,y+Math.round(Math.sin(clock/420-i/26)*(1+i/40))*2,4,img.height*2);
 }
 const [lx,ly]=iso(...LAWN),start=(W+100-lx)/BLESSING.speed+BLESSING.from,d=(t-start)/BLESSING.drop;
 if(d>0){
  const e=Math.min(1,d)**2,Y=Math.round(H*.34+(ly-14-H*.34)*e+(d>1?Math.sin(clock/420)*3:0)),X=Math.round(lx);
  shine(c,X,Y,110,.7);
  for(const [r,f] of [[9,'#6f4a1c'],[7,'#f3b63f'],[5,'#ffe08a'],[3,'#fdf3c8']]){c.fillStyle=f;for(let q=-r;q<r;q++){const h=Math.round(Math.sqrt(r*r-(q+.5)**2));c.fillRect(X-h,Y+q,h*2,1);}}
 }
 c.restore();
}
// Cranes crossing above everything, and glints of fairy dust.
export function drawSky(c,image,W,clock){
 const up=image(dir+'crane_up.png'),down=image(dir+'crane_down.png');
 for(let i=0;i<4;i++){
  const t=clock*.045+[0,90,150,1500][i],x=Math.round(t%(W+200)-120),y=Math.round([250,286,222,980][i]+Math.sin(clock/1700+i)*8),beat=Math.floor(clock/260+i*1.7)%8;
  c.drawImage(beat===1||beat===3?down:up,x,y);
 }
 const k=Math.floor(clock/170);
 for(let i=0;i<34;i++){const a=(k+hash(i,31))%22;if(a>4)continue;const turn=Math.floor((k+hash(i,31))/22),x=hash(i,turn+900)%W,y=hash(i,turn+1900)%1400,r=a===2?3:a===1||a===3?2:1;
  c.fillStyle='#fdf3c8';c.fillRect(x-r,y,r*2+1,1);c.fillRect(x,y-r,1,r*2+1);}
}

// Spring road (trial): laid in cell space one map pixel at a time, so stones lie flat like the lawn. kind 1 mossy flagstones, 2 red brick
// with a stone kerb, 3 pale gravel with stepping stones. Once per ground build.
const ROAD={stone:['#5f5a58','#857f76','#a59d8b','#c2b99f','#dcd5bd'],brick:['#6e3b34','#94503f','#b4654a','#cb7f5b','#e0a077'],moss:['#4d6a35','#6b8a40'],sand:['#b7a582','#cdbd97','#ddd0ac','#ebe1c4']};
const TONE=Object.fromEntries(Object.entries(ROAD).map(([k,v])=>[k,v.map(pack)]));
export const SPRING_ROAD=[[[0,5],[0,14]],[[0,14],[28,14]],[[28,2],[28,24]],[[4,24],[28,24]],[[16,33.5],[16,24]]];
// Pale gravel for the path along the ridge.
export const SPRING_TRAIL={edge:'#7c9a4c',bank:'#b7a582',dirt:'#ddd0ac',pebbles:['#b7a582','#ebe1c4']};
// It stops under the gate at a stone step; the gravel path starts on the other side.
export const GATE_ROAD=[[[16,32.4],[16,32.9]]],GATE_STEP=[[[15.35,33.5],[16.65,33.5]]];
export function drawRoad(c,map,segments,make,kind=1){
 const boxes=segments.map(([[a,b],[e,f]])=>[Math.min(a,e)-.8,Math.max(a,e)+.8,Math.min(b,f)-.8,Math.max(b,f)+.8]),low=(size,v)=>Math.max(0,Math.min(size,Math.floor(v))),{x:mx,y:my}=map.origin;
 const X=low(map.width,mx+Math.min(...boxes.map(([c0,,,r1])=>c0-r1))*32),Y=low(map.height,my+Math.min(...boxes.map(([c0,,r0])=>c0+r0))*16);
 const W=low(map.width,mx+Math.max(...boxes.map(([,c1,r0])=>c1-r0))*32+1)-X,H=low(map.height,my+Math.max(...boxes.map(([,c1,,r1])=>c1+r1))*16+1)-Y;if(W<1||H<1)return;
 const ox=mx-X,oy=my-Y,sheet=make(W,H),s=sheet.getContext('2d',{willReadFrequently:true}),im=s.createImageData(W,H),d=im.data;
 // what lies at a point: [stone id, ramp, base tone] or null for grass; id 0 = joint or bed
 const lane=(u,v)=>{let best=null;for(const [[a,b],[e,f]] of segments){const along=b===f,x=along?u:v,y=along?v:u,lo=Math.min(along?a:b,along?e:f)-.5,hi=Math.max(along?a:b,along?e:f)+.5,m=y-(along?b:a);if(x<lo||x>hi||Math.abs(m)>.72)continue;if(!best||Math.abs(m)<Math.abs(best[1]))best=[x,m,along];}return best;};
 const near=(u,v,step,seed,jit)=>{const i=Math.floor(u/step),j=Math.floor(v/step);let a=[9,0,0,0],b=9;for(let p=i-1;p<=i+1;p++)for(let q=j-1;q<=j+1;q++){const h=hash(p*7+seed,q*13+seed),x=(p+.5+((h&255)/255-.5)*jit)*step,y=(q+.5+((h>>>8&255)/255-.5)*jit)*step,r=Math.hypot(u-x,v-y);if(r<a[0]){b=a[0];a=[r,x,y,h];}else if(r<b)b=r;}return [...a,b-a[0]];};
 const flag=(u,v,step,seed,half)=>{const [,x,y,h,gap]=near(u,v,step,seed,.62),l=lane(x,y);return l&&Math.abs(l[1])<=half?[gap<step*.13?0:1+h%1e6,h]:null;};
 const look=kind===2?(u,v)=>{const l=lane(u,v);if(!l||Math.abs(l[1])>.5)return null;const [x,m,al]=l;
   if(Math.abs(m)>.36){const k=Math.floor(x/.42),h=hash(k*3+(m>0?1:2),al?5:9);return [1+h%1e6,h,'stone',3];}
   const row=Math.floor((m+.36)/.18),k=Math.floor(x/.36+(row&1)*.5),h=hash(k,row*17+(al?3:11));return [1+h%1e6,h,'brick',h%9===0?1:h%3===0?3:2];}
  :kind===3?(u,v)=>{const l=lane(u,v);if(!l)return null;const e=flag(u,v,.2,41,.53);if(e&&Math.abs(l[1])>.34)return [e[0],e[1],e[0]?'stone':'moss',e[0]?2+e[1]%2:0];if(!e||Math.abs(l[1])>.44)return null;
   const k=Math.round(l[0]/.62),h=hash(k,l[2]?7:8),dx=l[0]-k*.62,dy=l[1]-((k&1)-.5)*.14,r=Math.hypot(dx/.25,dy/.22);if(r<1)return [1+h%1e6,h,'stone',2+h%2];if(r<1.16)return [0,h,'sand',0];
   return [0,h,'sand',-1];}
  :kind===4?(u,v)=>{const l=lane(u,v);if(!l||Math.abs(l[1])>.34)return null;const k=Math.floor((l[0]-.1)/.58),h=hash(k,61);return [1+h%1e6,h,'stone',2+h%2];}
  :(u,v)=>{const e=flag(u,v,.34,23,.46);return e&&(e[0]?[e[0],e[1],'stone',1+(e[1]>>>4)%3]:[0,e[1],'moss',-1]);};
 const ids=new Int32Array(W*H).fill(-1),put=(k,rgb)=>{const i=k*4;d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]=255;},info=new Map();
 for(const [c0,c1,r0,r1] of boxes)for(let y=Math.max(0,Math.floor(oy+(c0+r0)*16));y<=Math.min(H-1,oy+(c1+r1)*16);y++){
  const q=(y+.5-oy)/16,p0=Math.max(2*c0-q,q-2*r1),p1=Math.min(2*c1-q,q-2*r0);
  for(let x=Math.max(0,Math.ceil(ox+p0*32-.5));x<=Math.min(W-1,ox+p1*32-.5);x++){
   const k=y*W+x;if(ids[k]!==-1)continue;const p=(x+.5-ox)/32,u=(q+p)/2,v=(q-p)/2;
   const t=look(u,v);if(!t)continue;ids[k]=t[0];if(t[0]){info.set(t[0],t);continue;}
   const n=hash(x,y)%17,ramp=TONE[t[2]];put(k,t[3]>=0?ramp[t[3]]:t[2]==='sand'?ramp[n<2?0:n<5?1:n<15?2:3]:ramp[n<12?0:1]);}}
 for(let k=W;k<ids.length-W;k++){const id=ids[k];if(id<=0)continue;const [,h,name,base]=info.get(id),ramp=TONE[name],x=k%W,y=(k-x)/W;
  const up=ids[k-W]!==id,down=ids[k+W]!==id,right=ids[k+1]!==id,left=ids[k-1]!==id,n=hash(x>>1,y)%19;
  put(k,down||right&&kind%2===0?TONE[name][0]:up||left?ramp[Math.min(4,base+1)]:ramp[n===0?Math.max(1,base-1):n===1?Math.min(4,base+1):base]);}
 s.putImageData(im,0,0);c.drawImage(sheet,X,Y,W,H);sheet.width=sheet.height=0;
}

// Petals lying on the grass: small drifts, baked into the ground.
export function drawFallenPetals(c,W,H){
 const tones=['#f6becb','#f2eedc','#dc86a4','#f6becb'];
 for(let i=0;i<420;i++){const h=hash(i,71),x=h%W,y=hash(i,72)%H,n=4+h%12;
  for(let j=0;j<n;j++){const k=hash(i*31+j,73);c.fillStyle=tones[k%4];c.fillRect(x+(k>>>3)%46-23,y+(k>>>10)%22-11,k%5?2:3,k%3?1:2);}}
}

// Falling petals, drawn over the farm each frame.
// Spring wind: an 18 s breath that crosses the garden from the left. Everything in the air rides its running total, so a gust
// carries petals and leaves further and tumbles them faster instead of jerking them.
const BREATH=18000,turnRate=2*Math.PI/BREATH,drift=t=>t+.9*(t-Math.sin(t*turnRate)/turnRate);
const FAR=[['..aa.|.abba|abbc.|.cc..','.....|.aab.|bbc..|.....','aa...|abba.|.bbc.|..cc.','..a..|..b..|.bb..|.c...'],
 ['......aa|...bbac.|.bbabc..|babcc...|cc......','........|..bbaac.|babbcc..|cc......|........','aa......|cbab....|.cbbab..|..ccbab.|....ccc.','...a....|..bac...|..bac...|.bac....|.cc.....']];
const NEAR=[['..aaa...|.aabbb..|aabbbbb.|abbbbbc.|.bbbbcc.|..bccc..','......aa|...aabb.|.aabbbc.|abbbcc..|.ccc....|........','.aa.....|aabb....|abbbb...|.bbbbbc.|..bbbcc.|....cc..','...aa...|...ab...|..abb...|..abc...|..bbc...|...c....'],
 ['..........aa.|.......aabba.|.....aabbbb..|...aabbcbbc..|..abbcbbbc...|.abcbbbcc....|.bcccc.......|c............','.............|....aaaaa....|..aabbbbbbaa.|.ccccccccccca|c.bbbbbbbbb..|....cccc.....','c............|.cbaa........|.abcbbaa.....|..abbcbbba...|...bbbbcbba..|....bbbbbcba.|......ccbbbc.|.........ccc.','.....a.......|....aba......|....abb......|....bcb......|....bcb......|....bcc......|.....c.......|.....c.......']];
// Cherry petals, yellow mai petals, young green leaves and the bronze ones cherry trees open with.
const AIR=[[0,['#fff0f2','#f6becb','#dc86a4'],9],[0,['#fff3b8','#f4cf5c','#cf9636'],4],[1,['#eef3b4','#b9d06a','#5f7d33'],4],[1,['#f3c391','#d98a5a','#8f4a38'],2]];
const MIX=AIR.flatMap(([,,n],kind)=>Array(n).fill(kind)),sheets={};
function airSprites(night){
 return sheets[night]||=[FAR,NEAR].map(size=>AIR.map(([shape,ramp])=>size[shape].map(frame=>{
  const rows=frame.split('|'),img=document.createElement('canvas'),c=img.getContext('2d');img.width=rows[0].length;img.height=rows.length;
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='.'){c.fillStyle=ramp['abc'.indexOf(ch)];c.fillRect(x,y,1,1);}}));
  if(night){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(44,58,118,.4)';c.fillRect(0,0,img.width,img.height);}
  return img;})));
}
export function drawPetals(c,bounds,clock,{night=false,rain=false}={}){
 const sprites=airSprites(night),left=bounds.left-260,top=bounds.top-120,w=bounds.right-left+260,h=bounds.bottom-top+160;
 for(let i=0;i<(rain?52:150);i++){
  const a=hash(i,11),b=hash(i,12),x0=a%w,t=drift(Math.max(0,clock-x0*2.4)),speed=(i%5<3?.03:.021)+(a>>>12)%9*.0016;
  const x=(x0+t*speed)%w,y=(b%h+clock*(rain?.03:.011)+(b>>>12)%5*clock*.0014+Math.sin(clock/1300+i*1.7)*16)%h;
  c.drawImage(sprites[i%5<3?1:0][MIX[i%MIX.length]][Math.floor(t/620+i)%4],Math.round(left+x),Math.round(top+(y+h)%h));
 }
 if(!rain)drawBreeze(c,bounds,clock,night,sprites);
}
// At the height of each breath two streams of petals and leaves cross the garden behind a thin curl of air.
const STREAMS=[[3200,.3],[7400,.56]],STREAM_SPEED=.2;
function drawBreeze(c,bounds,clock,night,sprites){
 const breath=Math.floor(clock/BREATH),left=bounds.left-320,w=bounds.right-bounds.left+560,h=bounds.bottom-bounds.top;
 // The last breath's petals are still on their way out when the next one begins.
 for(const n of [breath-1,breath])STREAMS.forEach(([start,level],k)=>{
  const age=clock-n*BREATH-start,bend=hash(n,k+41)%7,path=x=>bounds.top+h*(level-.1)+(x-left)*.16+Math.sin(x/230+bend)*44;
  if(age<=0)return;
  for(let j=0;j<120;j++){
   const a=hash(n*120+j,k+91),run=(age-j*22-a%500)*STREAM_SPEED*(1+(a>>>9)%8*.02);if(run<0||run>w)continue;
   const x=left+run,spread=((a>>>13)%100/50-1)*((a>>>20)%100/100)*64,lift=Math.sin(age/420+j)*5;
   c.drawImage(sprites[j%4?1:0][MIX[(a>>>5)%MIX.length]][Math.floor(age/170+j)%4],Math.round(x),Math.round(path(x)+spread+lift));
  }
  const head=(age-900)/3000;if(head<=0||head>=1.7)return;
  c.save();c.fillStyle=night?'#a9bbe6':'#fbfdf4';
  const x0=left+360,y0=path(x0)-34;
  for(let s=Math.max(0,head-.7);s<Math.min(1,head);s+=.005){
   const end=Math.min(s-head+.7,head-s),turn=Math.max(0,s-.76)/.24,r=22-turn*14,angle=turn*5,along=Math.min(s,.76);
   const x=x0+along*620+Math.sin(angle)*r,y=y0+path(x0+along*620)-path(x0)+(turn?(Math.cos(angle)-1)*r:0);
   c.globalAlpha=end<.12?.25:night?.42:.62;c.fillRect(Math.round(x),Math.round(y),3,end<.2?1:2);
  }
  c.restore();
 });
}
// Spring drizzle: fine slanting threads over the whole scene, thinning towards the picture's edge, and small rings where they land.
export function drawRain(c,W,H,clock,night=false){
 c.save();
 for(const [from,to,colour,alpha] of [[0,420,night?'#8ea4dc':'#eef7fc',.5],[420,620,night?'#c3d0f4':'#ffffff',.8]]){
  c.fillStyle=colour;c.globalAlpha=alpha;c.beginPath();
  for(let i=from;i<to;i++){
   const a=hash(i,61),b=hash(i,62),near=i>=420,fall=clock*((near?.5:.36)+(a>>>14)%6*.02),y=Math.round((b%H+fall)%H),x=Math.round((a%W+fall*.2)%W),len=(near?5:3)+(b>>>14)%3;
   if(Math.min(x,W-x,y+60,H-y)<(a>>>6)%260)continue;
   for(let k=0;k<4;k++)c.rect(x+k,y+k*len,1,len);
  }
  c.fill();
 }
 c.fillStyle=night?'#a9bbe6':'#f2fafd';c.globalAlpha=night?.5:.75;
 for(let i=0;i<110;i++){
  const a=hash(i,71),life=(clock+a%1400)%1400;if(life>380)continue;
  const at=hash(i,Math.floor((clock+a%1400)/1400)+72),col=at%340/10,row=(at>>>10)%330/10,x=Math.round(1120+(col-row)*32),y=Math.round(300+(col+row)*16);
  if(life<90)c.fillRect(x,y-3,1,4);else if(life<210){c.fillRect(x-2,y-1,5,1);c.fillRect(x-2,y+1,5,1);c.fillRect(x-3,y,1,1);c.fillRect(x+3,y,1,1);}
  else{c.fillRect(x-3,y-2,7,1);c.fillRect(x-3,y+2,7,1);c.fillRect(x-6,y-1,2,1);c.fillRect(x+5,y-1,2,1);c.fillRect(x-6,y+1,2,1);c.fillRect(x+5,y+1,2,1);}
 }
 c.restore();
}
// Shallow puddles holding the pale sky, a few on open lawn, none on the road.
export function drawPuddle(c,x,y,col,row,seed,clock){
 if(seed%3||SPRING_ROAD.some(([a,b])=>col>Math.min(a[0],b[0])-1.4&&col<Math.max(a[0],b[0])+1.4&&row>Math.min(a[1],b[1])-1.4&&row<Math.max(a[1],b[1])+1.4))return;
 x=Math.round(x);y=Math.round(y);const w=17+seed%13,half=(dy,grow)=>{const r=1-(dy/(7+grow))**2;return r<=0?0:Math.round((w+grow*2)*Math.sqrt(r)*(dy>1?.82:1))+hash(seed,dy+20)%3;};
 for(const [grow,colour] of [[1,'#68843f'],[0,'#8fbad6']])for(let dy=-8;dy<=8;dy++){const r=half(dy,grow);if(r>2){c.fillStyle=colour;c.fillRect(x-r,y+dy,r*2,1);}}
 c.fillStyle='#bcdcec';for(let dy=-5;dy<-1;dy++){const r=half(dy,0)-4;c.fillRect(x-r,y+dy,Math.round(r*1.3),1);}
 c.fillStyle='#f2fafd';c.fillRect(x-Math.round(w*.5),y-4,7,1);c.fillRect(x-Math.round(w*.5)+9,y-4,2,1);
 const age=(clock+seed*97)%1600/1600,r=3+Math.round(age*(w-7)),ry=Math.max(1,Math.round(r*.32));
 if(age<.8){c.fillRect(x-Math.round(r*.6),y+1-ry,Math.round(r*1.2),1);c.fillRect(x-Math.round(r*.6),y+1+ry,Math.round(r*1.2),1);c.fillRect(x-r,y+1,2,1);c.fillRect(x+r-2,y+1,2,1);}
}

// The path to the gate runs along a narrow grassy ridge instead of hanging in the sky.
export function drawRidge(c,trail,image,W,H,make,sign){
 crisp(c,W,H,make,c=>{
 const band=(dy,w,color)=>{c.beginPath();trail.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.strokeStyle=color;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke();};
 for(let dy=26;dy>0;dy-=2)band(dy,92,dy>18?GROUND[0]:dy>7?GROUND[1]:GROUND[2]);
 band(0,92,GROUND[4]);
 if(sign){const x=(sign.left+sign.right)/2,y=sign.bottom-88;for(let dy=22;dy>=0;dy-=2){c.beginPath();c.ellipse(x,y+dy,128,52,.46,0,7);c.fillStyle=dy>14?GROUND[0]:dy>5?GROUND[1]:dy?GROUND[2]:GROUND[4];c.fill();}}
 });
 drawBits(c,ridgePuffs(trail,image,W));
 if(sign){const x=(sign.left+sign.right)/2,y=sign.bottom-88;for(const [id,dx,dy,flip] of [['long',-95,8,0],['round',-20,62,1],['long',52,92,0],['round',112,78,1]]){const img=image(dir+'cloud_'+id+'.png');if(img)drawBits(c,[[img,Math.round(x+dx-img.width/2),Math.round(y+dy-img.height/2),flip]]);}}
}
// One and the same puff sits on the join of the two tiles, so neither side cuts a cloud in half.
function ridgePuffs(trail,image,W){
 const bits=[];for(let i=8;i<trail.length;i+=16){const [x,y]=trail[i];if(x<150||x>W-150)continue;const h=hash(Math.round(x),i),img=image(dir+(h%2?'cloud_long':'cloud_round')+'.png');if(img)bits.push([img,Math.round(x-img.width/2)+h%21-10,Math.round(y+62+(h>>>5)%12-img.height),(h>>>8&1)===1]);}
 const join=trail.find(([x])=>x<0||x>W),img=image(dir+'cloud_long.png');if(join&&img)for(const dx of [-96,96,0])bits.push([img,Math.round((join[0]<0?0:W)+dx-img.width/2),join[1]+(dx?60:72)-img.height,false]);
 return bits;
}
// The name sign stands where the wooden one does in other seasons; its lettering is part of the picture.
export function drawSign(c,frame,image){const img=image(dir+'bang_ten.png');c.drawImage(img,frame.left+40,frame.bottom-16-img.height);}
// A stone lantern every few steps along the path: [left, top] of each.
const LAMP=[45,85];
export function lampSpots(trail,first,W){
 const out=[];let last=first?trail[first]:[1e9,0];
 for(const [x,y] of trail.slice(first)){if(x<40||x>W-40||Math.hypot(x-last[0],y-last[1])<210)continue;last=[x,y];out.push([Math.round(x-LAMP[0]/2),Math.round(y-26-LAMP[1])]);}
 return out;
}
// The spring fence and the red gate. [left, top, extra width, extra height] of a piece's own layer:
export const fenceBox=piece=>piece.gate?[40,190,96,200]:[20,60,40,74];
const INK='#231f2e',RED=['#6e2638','#a93440','#d94f4a','#f08a6a'];
// An azalea at the foot of a post: three leafy clumps lit from the upper left, big blossoms on top.
function azalea(c,x,y,flip){
 const R=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(flip?x-dx-w:x+dx,y+dy,w,h);},ball=(cx,cy,r,col)=>{for(let dy=-r;dy<=r;dy++){const half=Math.round(Math.sqrt(r*r+r-dy*dy));R(cx-half,cy+dy,half*2+1,1,col);}},clumps=[[-9,-6,6],[9,-5,5],[0,-10,8]];
 for(const [dx,dy,r] of clumps)ball(dx,dy,r+1,INK);
 for(const [dx,dy,r] of clumps){ball(dx,dy,r,'#3a4a22');ball(dx-1,dy-1,r-1,'#5f6e2c');ball(dx-2,dy-2,r-3,'#8a9a3a');}
 for(const [dx,dy] of [[-13,-8],[-7,-5],[-4,-14],[2,-17],[1,-9],[6,-12],[10,-7],[-9,-11],[-1,-4]]){R(dx,dy+1,5,3,'#9c4c74');R(dx+1,dy,3,5,'#9c4c74');R(dx,dy+1,4,2,'#dc86a4');R(dx+1,dy,2,4,'#dc86a4');R(dx+1,dy+1,2,1,'#f6becb');}
}
const gateLeg=(col,row)=>row>0&&(Math.abs(col-14.5)<.01||Math.abs(col-17.5)<.01);
export function drawFence(c,piece,image){
 const turn=piece.a[0]>piece.b[0],[a,b]=turn?[piece.b,piece.a]:[piece.a,piece.b],[from,to]=turn?[piece.cellB,piece.cellA]:[piece.cellA,piece.cellB];
 const [x0,y0]=a.map(Math.round),[x1,y1]=b.map(Math.round),s=(y1-y0)/(x1-x0),at=x=>Math.floor(y0+(x-x0)*s),R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 // Both legs of the painted gate stand on the two fence ends, so the fence has no post of its own there.
 if(piece.gate){c.drawImage(image(dir+'torii.png'),x0-36,y0-176);return;}
 const leg=([col,row])=>gateLeg(col,row),start=leg(from)?x0+13:x0;
 for(let x=start;x<=x1;x++)R(x,at(x)-1,1,5,'#5f7d42');
 for(const h of [28,13])for(let x=start;x<=x1;x++)[INK,RED[3],RED[2],RED[1],RED[0],INK].forEach((col,k)=>R(x,at(x)-h+k,1,1,col));
 for(let x=x0+10;x<x1-7;x+=10)if(x>start+2){const y=at(x);R(x-1,y-22,5,9,INK);R(x,y-22,3,9,RED[1]);R(x,y-22,1,9,RED[2]);}
 for(const [x,cell] of [[x0,from],[x1,to]])if(!leg(cell)){const y=at(x);
  R(x-4,y-36,8,38,INK);R(x-3,y-36,6,37,RED[1]);R(x-3,y-36,2,37,RED[2]);R(x+1,y-36,2,37,RED[0]);
  R(x-4,y-5,8,7,INK);R(x-3,y-4,6,5,'#687486');R(x-3,y-4,3,2,'#a6b1ae');
  R(x-5,y-41,10,6,INK);R(x-4,y-40,8,3,'#41465c');R(x-4,y-40,7,1,'#687486');}
 if(piece.lantern&&!leg(from)){const y=at(x0)-41;R(x0-6,y-11,12,12,INK);R(x0-4,y-9,8,8,'#e7ae73');R(x0-3,y-9,3,7,'#f5d69a');R(x0-1,y-9,1,8,'#8b4a3f');R(x0-8,y-13,16,3,INK);R(x0-6,y-15,12,2,INK);R(x0-6,y-13,11,1,'#687486');}
 if(!piece.lantern&&hash(Math.round(from[0]*9),Math.round(from[1]*9))%3===0&&!leg(from)&&!leg(to))azalea(c,x0+16,at(x0+16)+4,s<0);
}
// The lanterns along the path, standing on the ridge.
export function drawShrine(c,trail,image,first=10){
 const lamp=image(dir+'toro.png');drawBits(c,lampSpots(trail,first,c.canvas.width).map(([x,y])=>[lamp,x,y,false]));
}
// Their light at night, drawn over the night tint.
export function drawLamps(c,image,spots){const img=image(GLOW);for(const [x,y] of spots)c.drawImage(img,x+22-75,y+34-58);}
// The little lanterns on the fence posts, lit at night: the same glow at half size.
export function drawFenceLamps(c,pieces,image){
 const img=image(GLOW),w=img.width/2,h=img.height/2;
 for(const p of pieces){if(!p.lantern||p.gate)continue;const turn=p.a[0]>p.b[0],[x,y]=(turn?p.b:p.a).map(Math.round),[col,row]=turn?p.cellB:p.cellA;if(!gateLeg(col,row))c.drawImage(img,x-w/2,y-46-h/2,w,h);}
}

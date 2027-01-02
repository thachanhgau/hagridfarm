// Spring sky (trial, 02/01/2027): the farm is an island floating on a sea of clouds, among cherry trees and smaller islands.
// Imported only when spring is on; the renderer bakes it into the ground and the page backdrop, so a frame only adds petals.
const dir='environment/spring/';
export const SPRING_FILES=Object.freeze(['sakura_big','sakura_small','sakura_weeping','pine','cloud_long','cloud_round','isle_fall','isle_pagoda','torii','toro','crane_up','crane_down','nui_tuyet','nui_da','nui_nhon','nui_tuyet_xa','nui_da_xa','nui_nhon_xa'].map(id=>dir+id+'.png'));
export const SPRING_SKY='#bed9ef';
const SKY=[[164,206,232],[176,212,236],[190,217,239],[205,219,240],[221,221,239],[237,223,234],[247,230,229]];
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0;};

// Long flat bands of mist in seven flat tones, blue to rose. Every wave has a whole number of turns across the tile, so it repeats cleanly.
export function paintSky(c,W,H){
 const waves=[[1,2,1,.3],[1,-3,1,2.1],[1,6,.8,4.4],[-1,8,.55,1.2],[2,11,.3,5.3],[-3,13,.2,.8],[5,10,.12,3.6],[-7,19,.08,2.7]];
 const im=c.createImageData(W,H),d=im.data,tau=Math.PI*2,total=waves.reduce((s,w)=>s+w[2],0);
 const X=waves.map(([a])=>Float32Array.from({length:W*2},(_,i)=>i<W?Math.cos(tau*a*i/W):Math.sin(tau*a*(i-W)/W)));
 for(let y=0;y<H;y++){
  const py=waves.map(([,b,k,p])=>{const t=tau*b*y/H+p;return [Math.cos(t)*k,Math.sin(t)*k];});
  for(let x=0;x<W;x++){
   let v=0;for(let i=0;i<waves.length;i++)v+=X[i][x]*py[i][0]-X[i][W+x]*py[i][1];
   const s=SKY[Math.max(0,Math.min(6,Math.floor((v/total*2+.94)*3.5)))],o=(y*W+x)*4;
   d[o]=s[0];d[o+1]=s[1];d[o+2]=s[2];d[o+3]=255;
  }
 }
 c.putImageData(im,0,0);
}

// Floating islands, as [picture, centre x, foot y] on the page tile; the trees under them make room.
const ISLES=[['isle_pagoda',2420,880],['isle_fall',1610,290],['isle_fall',1960,1350,1]];
const TILE=[2560,1440],AROUND=[-1,0,1].flatMap(i=>[-1,0,1].map(j=>[i*TILE[0],j*TILE[1]]));
const meets=(a,b)=>AROUND.some(([x,y])=>a.left+x<b.right&&a.right+x>b.left&&a.top+y<b.bottom&&a.bottom+y>b.top);
// Mountains rising out of the cloud, same order; the hazy far ones (_xa) stand behind and the nearer ones overlap them.
const PEAKS=[['nui_nhon_xa',1745,330],['nui_da_xa',1935,310,1],['nui_tuyet_xa',2260,300],['nui_da_xa',2420,350],['nui_da_xa',90,330],['nui_nhon_xa',345,360,1],['nui_tuyet_xa',2130,1270],['nui_da_xa',2290,1290,1],
 ['nui_da',1862,418],['nui_tuyet',2040,466],['nui_da',2285,440],['nui_nhon',2200,508],['nui_da',2352,540,1],['nui_da',92,450,1],['nui_da',312,446],['nui_nhon',200,500],['nui_nhon',2400,1400,1],['nui_da',2270,1415],['nui_da',2490,1425,1]];
// The forest's own tree spots, thinned to groves, each tree standing in a puff of cloud. Every picture stays inside the spot's
// rectangle, so a grove that wraps round the tile still joins up.
export function springTrees(wallpaper,image){
 const out=ISLES.flatMap(([id,x,y,flip])=>{const a=image(dir+id+'.png'),c=image(dir+'cloud_long.png'),l=x-(a.width>>1);
  return [{rect:{left:l-20,top:y-a.height,right:l+a.width+20,bottom:y+20},bits:[[a,l,y-a.height,!!flip],[c,x-118,y-26,false],[c,x-20,y-14,true]]}];}),isles=[...out];
 const long=image(dir+'cloud_long.png'),round=image(dir+'cloud_round.png');
 for(const [id,x,y,flip] of PEAKS){
  const a=image(dir+id+'.png'),w=a.width,l=x-(w>>1),far=id.endsWith('_xa'),bits=[[a,l,y-a.height,!!flip]];
  // A bank of cloud over the foot, two rows deep, and one wisp across the face.
  for(let row=0;row<2;row++)for(let k=-20-row*26;k<w-50;k+=62){const h=hash(l+k,y+row),img=h%3?long:round;bits.push([img,l+k+h%22,y-img.height-16+row*19+(h>>>6)%8+(id.startsWith('nui_tuyet')?16:0),(h>>>9&1)===1]);}
  if(!far&&id!=='nui_tuyet')bits.push([long,l+(flip?w-120:-30),y-Math.round(a.height*.46),!!flip]);
  const rect={left:l-46,top:y-a.height,right:l+w+60,bottom:y+34};
  isles.push({rect:{left:l,top:y-a.height,right:l+w,bottom:y-50}});
  // One that crosses the tile's edge is drawn again on the other side, so the page repeats without a cut.
  for(const [dx,dy] of AROUND)if(rect.left+dx<TILE[0]&&rect.right+dx>0&&rect.top+dy<TILE[1]&&rect.bottom+dy>0)out.push({rect:{left:rect.left+dx,top:rect.top+dy,right:rect.right+dx,bottom:rect.bottom+dy},bits:bits.map(([i,bx,by,f])=>[i,bx+dx,by+dy,f])});
 }
 for(const t of wallpaper){
  if(isles.some(({rect})=>meets(t.rect,rect)))continue;
  const h=hash(t.x,t.y),big=t.rect.bottom-t.rect.top>=200,wide=t.rect.right-t.rect.left>=170;
  const cloud=image(dir+(wide?'cloud_long':'cloud_round')+'.png');
  const id=t.id==='log'?null:big&&h%5<2?'sakura_weeping':wide?'sakura_big':t.id==='pine'&&h%5===0&&t.rect.bottom-t.rect.top<200?'pine':'sakura_small';
  if(!big&&id&&h%100<42)continue;
  const art=id&&image(dir+id+'.png'),cx=Math.round((t.rect.left+t.rect.right)/2),b=t.rect.bottom,bits=[];
  if(art)bits.push([art,cx-(art.width>>1),b-7-art.height,(h>>>9&1)===1]);
  if(cloud)bits.push([cloud,cx-(cloud.width>>1)+(h>>>4)%13-6,b-cloud.height,(h>>>10&1)===1]);
  out.push({...t,bits});
 }
 for(let i=0;i<60;i++){
  const x=hash(i,61)%2340,y=70+hash(i,62)%1320,rect={left:x,top:y-60,right:x+210,bottom:y};
  if(out.some(o=>meets(rect,o.rect)))continue;
  out.push({rect,bits:[[round,x+46,y-58,i%2===0],[long,x,y-40,i%3===0],[long,x+66,y-39,i%3!==0]]});
 }
 return out.sort((a,b)=>a.rect.bottom-b.rect.bottom);
}
export function drawBits(c,bits){for(const [img,x,y,flip] of bits){if(flip){c.save();c.translate(x+img.width,y);c.scale(-1,1);c.drawImage(img,0,0);c.restore();}else c.drawImage(img,x,y);}}

const GROUND=['#655663','#84747a','#6f8c48','#84a552','#96b65e','#a9c671'];
const rgb=GROUND.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
// Canvas paths are smooth-edged; the garden is not. Draw on a map-size sheet, snap to the ramp, add blades and stones.
function crisp(c,W,H,make,draw,carve){
 const sheet=make(W,H),s=sheet.getContext('2d',{willReadFrequently:true});draw(s);
 const im=s.getImageData(0,0,W,H),d=im.data;
 for(let i=0,n=0;i<d.length;i+=4,n++){
  if(d[i+3]<128){d[i+3]=0;continue;}
  let k=0,best=1e9;for(let j=0;j<rgb.length;j++){const e=Math.abs(rgb[j][0]-d[i])+Math.abs(rgb[j][1]-d[i+1])+Math.abs(rgb[j][2]-d[i+2]);if(e<best){best=e;k=j;}}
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
// Where the island's underside ends in each column, for the trees in front and the falls.
let brink=null,foot=null,falls=[];
export const onCliff=({rect})=>{const x=Math.round((rect.left+rect.right)/2);return Boolean(foot?.[x])&&rect.bottom>brink[x]-30&&rect.bottom<foot[x]+30;};

// The farm as a floating island: a grassy rim, then a craggy underside that deepens toward the middle, with falls and cloud.
export function drawRim(c,points,image,W,H,make){
 brink=new Int32Array(W);foot=new Int32Array(W);falls=[];
 crisp(c,W,H,make,c=>{
  const shape=(dy,grow,color)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.closePath();c.fillStyle=c.strokeStyle=color;c.lineWidth=grow*2;c.lineJoin='round';c.stroke();c.fill();};
  for(let dy=34;dy>0;dy-=2)shape(dy,20,dy>24?GROUND[0]:dy>9?GROUND[1]:GROUND[2]);
  shape(0,20,GROUND[4]);
 },d=>{
  const put=(x,y,k)=>{if(y>=0&&y<H){const o=(y*W+x)*4;d[o]=k[0];d[o+1]=k[1];d[o+2]=k[2];d[o+3]=255;}};
  let l=W,r=0;for(let x=0;x<W;x++)for(let y=H-1;y>0;y--)if(d[(y*W+x)*4+3]){brink[x]=y;l=Math.min(l,x);r=x;break;}
  const mid=(l+r)/2,half=(r-l)/2;
  for(let x=l;x<=r;x++){
   const q=x>>1,deep=(26+150*(1-Math.abs(x-mid)/half)**.8)*(.45+.8*noise(q/21,3)+.3*noise(q/6,9)),y0=brink[x]-16-Math.round(noise(q/5,5)*9);
   foot[x]=Math.min(H-26-Math.round(noise(q/9,13)*16),Math.round(brink[x]+deep));
   for(let y=y0;y<=foot[x];y++){const e=y>>1,u=(y-y0)/(foot[x]-y0+1),v=noise(q/11+e/40,e/21)*.62+noise(q/4,e/8)*.38+(x<mid?.1:-.1)-u*.3;put(x,y,rock[Math.max(0,Math.min(4,Math.floor(v*5+.35)))]);}
   if(hash(q,77)%17===0){const n=10+hash(q,78)%Math.max(12,Math.round(deep*.55));for(let y=y0;y<Math.min(y0+n,foot[x]-6);y++){put(x,y,leaf[hash(q,y>>2)%3]);if((y>>1)%4===0&&x+2<r)put(x+2,y,leaf[2]);}}
  }
  for(const [x,w] of [[730,26],[1020,38],[1262,22],[1520,48],[1890,26]]){
   const a=brink[x]-30,b=Math.min(H-16,foot[x]+14);falls.push([x,a,b,w]);
   for(let i=0;i<w;i++)for(let y=a+(i<2||i>w-3?4:0);y<b;y++)put(x+i,y,water[Math.max(0,Math.min(3,Math.floor((noise(i/2.6+x,y/24)*.75+noise(i*.9+x,y/9)*.25+(i<2||i>w-3?-.18:.12))*4)))]);
  }
 });
 const puffs=[];
 points.forEach((a,i)=>{const b=points[(i+1)%points.length];if(b[0]<a[0])return;const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/62));
  for(let k=0;k<n;k++){const h=hash(Math.round(a[0])+k*31,Math.round(a[1])+i*17),t=(k+(h%50)/100)/n;if(h%7)puffs.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-8-(h>>>5)%10,h]);}});
 // Cloud at the island's foot: a thin far row, a full near row, and one puff where each fall lands.
 for(let x=0;x<W;x+=46){const h=hash(x,41);if(foot[x]&&h%4)puffs.push([x+h%30,foot[x]+12+(h>>>5)%34,h]);}
 for(const [x,,b,w] of falls)puffs.push([x+w/2,b+16,2],[x+w/2-34,b+24,3]);
 // The map sheet ends just below the front corner, so the last row of cloud hides the rock's foot there.
 for(let x=0;x<W;x+=34)if(foot[x]>H-60)puffs.push([x+hash(x,7)%20,H-3-hash(x,8)%16,hash(x,9)]);
 for(const p of puffs)p[1]=Math.min(p[1],H-3);
 puffs.sort((p,q)=>p[1]-q[1]);
 for(const [x,y,h] of puffs){const img=image(dir+(h%3?'cloud_long':'cloud_round')+'.png');drawBits(c,[[img,Math.round(x-img.width/2),Math.round(y-img.height),(h>>>8&1)===1]]);}
}

// Water sliding down the falls, specks of foam at the bottom.
export function drawFalls(c,clock){
 for(const [x,a,b,w] of falls){const n=b-a;
  for(let i=0;i<w/2;i++){const h=hash(x+i,5),y=a+Math.floor(clock*.07+h%n)%n;c.fillStyle=i%3?WATER[3]:WATER[0];c.fillRect(x+1+h%(w-3),y,2,Math.min(5+h%9,b-y));}
  for(let i=0;i<5;i++){const h=hash(x+i,Math.floor(clock/260));c.fillStyle=WATER[3];c.fillRect(x-6+h%(w+12),b-4-(h>>>6)%8,2,2);}
 }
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

// Petals lying on the grass: small drifts, baked into the ground.
export function drawFallenPetals(c,W,H){
 const tones=['#f6becb','#f2eedc','#dc86a4','#f6becb'];
 for(let i=0;i<420;i++){const h=hash(i,71),x=h%W,y=hash(i,72)%H,n=4+h%12;
  for(let j=0;j<n;j++){const k=hash(i*31+j,73);c.fillStyle=tones[k%4];c.fillRect(x+(k>>>3)%46-23,y+(k>>>10)%22-11,k%5?2:3,k%3?1:2);}}
}

// Falling petals, drawn over the farm each frame.
export function drawPetals(c,bounds,clock){
 const w=bounds.right-bounds.left,h=bounds.bottom-bounds.top;
 for(let i=0;i<80;i++){
  const a=hash(i,11),b=hash(i,12),speed=.012+(a%7)*.0016,t=clock*speed;
  const y=((b%h)+t)%h,x=((a%w)+t*1.3+Math.sin(clock/1100+i)*12)%w,turn=Math.floor(clock/320+i)%4;
  c.fillStyle=i%4?'#f6becb':'#f2eedc';const px=Math.round(bounds.left+x),py=Math.round(bounds.top+y);
  c.fillRect(px,py,turn===1?3:5,turn===3?2:3);if(turn===0){c.fillStyle='#dc86a4';c.fillRect(px+3,py+2,2,1);}
 }
}

// The path to the gate runs along a narrow grassy ridge instead of hanging in the sky.
export function drawRidge(c,trail,image,W,H,make,sign){
 crisp(c,W,H,make,c=>{
 const band=(dy,w,color)=>{c.beginPath();trail.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.strokeStyle=color;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke();};
 for(let dy=26;dy>0;dy-=2)band(dy,92,dy>18?GROUND[0]:dy>7?GROUND[1]:GROUND[2]);
 band(0,92,GROUND[4]);
 if(sign){const x=(sign.left+sign.right)/2,y=sign.bottom-88;for(let dy=22;dy>=0;dy-=2){c.beginPath();c.ellipse(x,y+dy,128,52,.46,0,7);c.fillStyle=dy>14?GROUND[0]:dy>5?GROUND[1]:dy?GROUND[2]:GROUND[4];c.fill();}}
 });
 drawBits(c,ridgePuffs(trail,image));
 if(sign){const x=(sign.left+sign.right)/2,y=sign.bottom-88;for(const [id,dx,dy,flip] of [['long',-95,8,0],['round',-20,62,1],['long',52,92,0],['round',112,78,1]]){const img=image(dir+'cloud_'+id+'.png');if(img)drawBits(c,[[img,Math.round(x+dx-img.width/2),Math.round(y+dy-img.height/2),flip]]);}}
}
function ridgePuffs(trail,image){
 const bits=[];for(let i=8;i<trail.length;i+=16){const [x,y]=trail[i],h=hash(Math.round(x),i),img=image(dir+(h%2?'cloud_long':'cloud_round')+'.png');if(img)bits.push([img,Math.round(x-img.width/2)+h%21-10,Math.round(y+62+(h>>>5)%12-img.height),(h>>>8&1)===1]);}
 return bits;
}
// The gate across the path and a stone lantern every few steps, standing on the ridge.
export function drawShrine(c,trail,image,first=10){
 const lamp=image(dir+'toro.png'),gate=image(dir+'torii.png');
 const bits=[];let last=first?trail[first]:[1e9,0];for(const [x,y] of trail.slice(first)){if(x<40||x>c.canvas.width-40||Math.hypot(x-last[0],y-last[1])<210)continue;last=[x,y];bits.push([lamp,Math.round(x-lamp.width/2),Math.round(y-36-lamp.height+10),false]);}
 if(first){const [x,y]=trail[first];bits.push([gate,Math.round(x-gate.width*.47),Math.round(y-gate.height*.9+8),false]);}
 drawBits(c,bits);
}

// Spring sky (trial, 02/01/2027): the farm stands on a hilltop above a sea of clouds, among cherry trees.
// Imported only when spring is on; the renderer bakes it into the ground and the page backdrop, so a frame only adds petals.
const dir='environment/spring/';
export const SPRING_FILES=Object.freeze(['sakura_big','sakura_small','sakura_weeping','pine','cloud_long','cloud_round'].map(id=>dir+id+'.png'));
export const SPRING_SKY='#b8deea';
const SKY=[[168,214,232],[176,218,234],[185,223,236],[196,228,238],[208,233,239],[222,238,240]];
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0;};

// Long flat bands of mist in six flat tones. Every wave has a whole number of turns across the tile, so it repeats cleanly.
export function paintSky(c,W,H){
 const waves=[[1,2,1,.3],[1,-3,1,2.1],[1,6,.8,4.4],[-1,8,.55,1.2],[2,11,.3,5.3],[-3,13,.2,.8],[5,10,.12,3.6],[-7,19,.08,2.7]];
 const im=c.createImageData(W,H),d=im.data,tau=Math.PI*2,total=waves.reduce((s,w)=>s+w[2],0);
 const X=waves.map(([a])=>Float32Array.from({length:W*2},(_,i)=>i<W?Math.cos(tau*a*i/W):Math.sin(tau*a*(i-W)/W)));
 for(let y=0;y<H;y++){
  const py=waves.map(([,b,k,p])=>{const t=tau*b*y/H+p;return [Math.cos(t)*k,Math.sin(t)*k];});
  for(let x=0;x<W;x++){
   let v=0;for(let i=0;i<waves.length;i++)v+=X[i][x]*py[i][0]-X[i][W+x]*py[i][1];
   const s=SKY[Math.max(0,Math.min(5,Math.floor((v/total*2+1)*3)))],o=(y*W+x)*4;
   d[o]=s[0];d[o+1]=s[1];d[o+2]=s[2];d[o+3]=255;
  }
 }
 c.putImageData(im,0,0);
}

// The forest's own tree spots, thinned to groves, each tree standing in a puff of cloud. Every picture stays inside the spot's
// rectangle, so a grove that wraps round the tile still joins up.
export function springTrees(wallpaper,image){
 const out=[];
 for(const t of wallpaper){
  const h=hash(t.x,t.y),big=t.rect.bottom-t.rect.top>=200,wide=t.rect.right-t.rect.left>=170;
  const cloud=image(dir+(wide?'cloud_long':'cloud_round')+'.png');
  const id=t.id==='log'?null:big&&h%5<2?'sakura_weeping':wide?'sakura_big':t.id==='pine'&&h%5===0&&t.rect.bottom-t.rect.top<200?'pine':'sakura_small';
  if(!big&&id&&h%100<42)continue;
  const art=id&&image(dir+id+'.png'),cx=Math.round((t.rect.left+t.rect.right)/2),b=t.rect.bottom,bits=[];
  if(art)bits.push([art,cx-(art.width>>1),b-7-art.height,(h>>>9&1)===1]);
  if(cloud)bits.push([cloud,cx-(cloud.width>>1)+(h>>>4)%13-6,b-cloud.height,(h>>>10&1)===1]);
  out.push({...t,bits});
 }
 return out;
}
export function drawBits(c,bits){for(const [img,x,y,flip] of bits){if(flip){c.save();c.translate(x+img.width,y);c.scale(-1,1);c.drawImage(img,0,0);c.restore();}else c.drawImage(img,x,y);}}

const GROUND=['#9a8468','#b39b7c','#6f8c48','#84a552','#96b65e','#a9c671'];
const rgb=GROUND.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
// Canvas paths are smooth-edged; the garden is not. Draw on a map-size sheet, snap to the ramp, add blades and stones.
function crisp(c,W,H,make,draw){
 const sheet=make(W,H),s=sheet.getContext('2d',{willReadFrequently:true});draw(s);
 const im=s.getImageData(0,0,W,H),d=im.data;
 for(let i=0,n=0;i<d.length;i+=4,n++){
  if(d[i+3]<128){d[i+3]=0;continue;}
  let k=0,best=1e9;for(let j=0;j<rgb.length;j++){const e=Math.abs(rgb[j][0]-d[i])+Math.abs(rgb[j][1]-d[i+1])+Math.abs(rgb[j][2]-d[i+2]);if(e<best){best=e;k=j;}}
  const x=n%W,y=(n-x)/W,h=hash(x>>1,y)%23;
  if(k===4)k=h<2?3:h===2?5:4;else if(k<2)k=hash(x>>2,y>>1)%7===0?1-k:k;
  d[i]=rgb[k][0];d[i+1]=rgb[k][1];d[i+2]=rgb[k][2];d[i+3]=255;
 }
 s.putImageData(im,0,0);c.drawImage(sheet,0,0,W,H);sheet.width=sheet.height=0;
}
// The hilltop's rim outside the fence: grass, then a low bank on the two sides that face us, its foot lost in cloud.
export function drawRim(c,points,image,W,H,make){
 crisp(c,W,H,make,c=>{
 const shape=(dy,grow,color)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.closePath();c.fillStyle=c.strokeStyle=color;c.lineWidth=grow*2;c.lineJoin='round';c.stroke();c.fill();};
 for(let dy=34;dy>0;dy-=2)shape(dy,20,dy>24?GROUND[0]:dy>9?GROUND[1]:GROUND[2]);
 shape(0,20,GROUND[4]);
 });
 const puffs=[];
 points.forEach((a,i)=>{const b=points[(i+1)%points.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/62)),front=b[0]<a[0];
  for(let k=0;k<n;k++){const h=hash(Math.round(a[0])+k*31,Math.round(a[1])+i*17),t=(k+(h%50)/100)/n;if(h%7===0)continue;
   puffs.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+(front?66+(h>>>5)%16:-8-(h>>>5)%10),h]);}});
 puffs.sort((p,q)=>p[1]-q[1]);
 for(const [x,y,h] of puffs){const img=image(dir+(h%3?'cloud_long':'cloud_round')+'.png');if(img)drawBits(c,[[img,Math.round(x-img.width/2),Math.round(y-img.height),(h>>>8&1)===1]]);}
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

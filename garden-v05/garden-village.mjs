// «Làng quê» (02/01/2027): the second spring backdrop a member may pick, a northern Vietnamese village getting ready for Tết.
// Everything in the air (petals, birds, rain), the road and the sign are garden-spring.mjs's; only what stands on the ground differs.
import {crisp,drawBits,hash,lampSpots} from './garden-spring.mjs?v=27.1.42';
export * from './garden-spring.mjs?v=27.1.42';
const dir='environment/village/',spring='environment/spring/',LAMP=dir+'den_tre.png',GATE=dir+'cong.png',GLOW=spring+'den.png';
export const PLACE='lang';
// Painted 2560x1440 page tile, seamless on all four sides; built by lang.cjs in the spring art folder (lang-que).
export const SPRING_TILE=dir+'nen_lang.png';
// The forest lake, its thickets and its nook become a village pond, bamboo and a haystack corner: same canvas, same pivot.
export const SWAP=Object.freeze({...Object.fromEntries([1,2,3].map(n=>[`environment/pond/pond-${n}.png`,dir+'ho.png'])),'environment/pond/shore-thicket.png':dir+'bui.png','environment/pond/pond-nook.png':dir+'goc.png'});
export const SPRING_FILES=Object.freeze([SPRING_TILE,GATE,LAMP,...new Set(Object.values(SWAP)),...['bang_ten','crane_up','crane_down'].map(id=>spring+id+'.png')]);
export const nightFile=file=>file===SPRING_TILE?dir+'nen_lang_dem.png':file;
export const springFiles=night=>night?[...SPRING_FILES.map(nightFile),GLOW]:SPRING_FILES;
export const skyColor=night=>night?'#33465f':'#8db45a';
// Solid ground: no moon through the sky, no falls off the edge.
export const moonBox=()=>({x:0,y:0,w:0,h:0}),drawMoon=()=>{},measureRim=()=>{},drawFalls=()=>{};
export const SPRING_TRAIL={edge:'#6f8c48',bank:'#93704f',dirt:'#c2a077',pebbles:['#ab875f','#d9bd92']};
const EARTH=['#7a5a41','#93704f','#6f8c48','#84a552','#96b65e','#a9c671','#5f8f93','#8cb7b2'];

// The farm stands on a low earth bank with an irrigation ditch round its foot.
export function drawRim(c,points,image,W,H,make){
 crisp(c,W,H,make,c=>{
  const shape=(dy,grow,k)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.closePath();c.fillStyle=c.strokeStyle=EARTH[k];c.lineWidth=grow*2;c.lineJoin='round';c.stroke();c.fill();};
  shape(15,40,2);shape(14,36,4);shape(14,31,1);shape(17,29,6);shape(20,26,7);
  for(let dy=16;dy>0;dy--)shape(dy,20,dy>11?0:dy>3?1:2);
  shape(0,20,4);
 },null,EARTH);
}
// The path runs along a low dike between the paddies; the sign stands on a widening of it.
export function drawRidge(c,trail,image,W,H,make,sign){
 crisp(c,W,H,make,c=>{
  const layer=(dy,k)=>{c.fillStyle=c.strokeStyle=EARTH[k];c.lineWidth=84;c.lineJoin=c.lineCap='round';c.beginPath();trail.forEach(([x,y],i)=>i?c.lineTo(x,y+dy):c.moveTo(x,y+dy));c.stroke();
   if(sign){c.beginPath();c.ellipse((sign.left+sign.right)/2,sign.bottom-88+dy,128,52,.46,0,7);c.fill();}};
  for(let dy=9;dy>0;dy--)layer(dy,dy>6?0:dy>2?1:2);
  layer(0,4);
 },null,EARTH);
}
// Paper lanterns on bamboo poles along the path.
export function drawShrine(c,trail,image,first=10){drawBits(c,lampSpots(trail,first,c.canvas.width).map(([x,y])=>[image(LAMP),x,y,false]));}
export function drawLamps(c,image,spots){for(const [x,y] of spots)c.drawImage(image(GLOW),x+9-75,y+32-58);}

// Bamboo: a pole's shading from the lit side to the dark one.
const INK='#231f2e',CANE=['#eef3b4','#b9d06a','#8a9a3a','#5f6e2c'],gateLeg=(col,row)=>row>0&&(Math.abs(col-14.5)<.01||Math.abs(col-17.5)<.01);
export function drawFence(c,piece,image){
 const turn=piece.a[0]>piece.b[0],[a,b]=turn?[piece.b,piece.a]:[piece.a,piece.b],[from,to]=turn?[piece.cellB,piece.cellA]:[piece.cellA,piece.cellB];
 const [x0,y0]=a.map(Math.round),[x1,y1]=b.map(Math.round),at=x=>Math.floor(y0+(x-x0)*(y1-y0)/(x1-x0)),R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 // The village gate stands on the two fence ends.
 if(piece.gate){c.drawImage(image(GATE),x0-35,y0-146);return;}
 const leg=([col,row])=>gateLeg(col,row),start=leg(from)?x0+13:x0;
 for(let x=start;x<=x1;x++)R(x,at(x)-1,1,4,'#5f7d42');
 // Split canes crossed between two rails.
 for(let x=start+4;x<x1-18;x+=14)for(const way of [1,-1])for(let k=0;k<=17;k++){const u=way>0?x+k:x+17-k,y=at(u)-9-k;R(u-1,y,4,2,INK);R(u,y,2,1,way>0?CANE[1]:CANE[2]);}
 for(const h of [30,12])for(let x=start;x<=x1;x++){const node=(x-start)%19===9;[INK,CANE[node?3:0],CANE[node?0:1],CANE[2],CANE[3],INK].forEach((col,k)=>R(x,at(x)-h+k,1,1,col));}
 for(const [x,cell] of [[x0,from],[x1,to]])if(!leg(cell)){const y=at(x);
  R(x-4,y-41,8,43,INK);R(x-3,y-40,2,41,CANE[0]);R(x-1,y-40,2,41,CANE[1]);R(x+1,y-40,2,41,CANE[3]);R(x-2,y-40,4,1,INK);
  for(const dy of [6,18,30]){R(x-4,y-dy,8,1,CANE[3]);R(x-3,y-dy-1,5,1,CANE[0]);}
  for(const dy of [29,11]){R(x-4,y-dy,8,4,INK);R(x-4,y-dy+1,8,1,'#c2a077');R(x-4,y-dy+2,8,1,'#93704f');}}
 if(piece.lantern&&!leg(from)){const y=at(x0)-41;R(x0-6,y-11,12,12,INK);R(x0-4,y-9,8,8,'#e7ae73');R(x0-3,y-9,3,7,'#f5d69a');R(x0-1,y-9,1,8,'#93704f');R(x0-7,y-13,14,3,INK);R(x0-5,y-12,10,1,CANE[1]);}
 if(!piece.lantern&&hash(Math.round(from[0]*9),Math.round(from[1]*9))%3===0&&!leg(from)&&!leg(to))marigolds(c,x0+17,at(x0+17)+5);
}
// Marigolds for Tết at the foot of a post.
function marigolds(c,x,y){
 const R=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y+dy,w,h);};
 for(const [grow,col] of [[1,INK],[0,'#3a4a22']])for(let dy=-10-grow;dy<=grow;dy++){const half=Math.round(Math.sqrt(1-((dy+5)/(6.5+grow))**2)*(13+grow));R(-half,dy,half*2+1,1,col);}
 for(const [dx,dy] of [[-10,-4],[-5,-1],[2,-2],[8,-3],[-2,-6],[5,-8]])R(dx,dy,3,1,'#8a9a3a');
 for(const [dx,dy] of [[-11,-9],[-5,-12],[1,-8],[6,-12],[9,-6],[-7,-5]]){R(dx,dy+1,6,3,'#8f4a38');R(dx+1,dy,4,5,'#8f4a38');R(dx+1,dy,4,4,'#cf9636');R(dx,dy+1,5,2,'#cf9636');R(dx+1,dy,3,2,'#f4cf5c');R(dx+2,dy,1,1,'#ffe08a');}
}

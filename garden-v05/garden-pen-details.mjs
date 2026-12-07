// Low, native pixel-art habitat details. Paint the whole layer below actors.
import {densityOf,deviceLine,fillAt} from './device-pixels.mjs?v=27.1.11';
const styles={
 clear:{ground:'#777044',shade:'#4a3c2c',grass:'#71934b',wood:'#8b4a3f',cap:'#b49a66',dark:'#4a3c2c',stone:'#777044',water:'#687486',hay:'#b49a66',moss:'#3f6a45'},
 rain:{ground:'#5d6046',shade:'#24483f',grass:'#777044',wood:'#735044',cap:'#b49a66',dark:'#24483f',stone:'#687486',water:'#70a8b6',hay:'#b49a66',moss:'#3f6a45'},
 autumn:{ground:'#777044',shade:'#4a3c2c',grass:'#a57554',wood:'#a57554',cap:'#b49a66',dark:'#4a3c2c',stone:'#777044',water:'#687486',hay:'#e7ae73',moss:'#777044'},
 snow:{ground:'#e8f0ed',shade:'#a6b1ae',grass:'#d6d8bf',wood:'#777044',cap:'#e8f0ed',dark:'#5d6046',stone:'#687486',water:'#b7dee0',hay:'#b49a66',moss:'#a6b1ae'},
};
function rect(c,x,y,w,h,color){const d=densityOf(c);if(d>1)return fillAt(c,x,y,w,h,color,d);c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
function line(c,a,b,color,width=2){const d=densityOf(c);if(d>1)return deviceLine(c,a,b,color,width,d);const n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));for(let i=0;i<=n;i++){const p=mix(a,b,i/n);rect(c,p[0]-width/2,p[1]-width/2,width,width,color);}}
function diamond(c,points,color){
 const d=densityOf(c);if(d>1)return deviceDiamond(c,points,color,d);
 const min=Math.ceil(Math.min(...points.map(p=>p[1]))),max=Math.floor(Math.max(...points.map(p=>p[1])));
 for(let y=min;y<=max;y++){
  const xs=[];for(let i=0;i<4;i++){const a=points[i],b=points[(i+1)%4];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
  if(xs.length>=2)rect(c,Math.min(...xs),y,Math.max(...xs)-Math.min(...xs),1,color);
 }
}
// The same native-pixel fence draws the enclosure and its shop thumbnail.
const fenceStyles=[
 {wood:'#a57554',light:'#e7ae73',metal:'#735044'},
 {wood:'#735044',light:'#a57554',metal:'#41465c'},
 {wood:'#3f6a45',light:'#b0bd67',metal:'#735044'},
 {wood:'#735044',light:'#a6b1ae',metal:'#687486'},
 {wood:'#41465c',light:'#a6b1ae',metal:'#687486'},
 {wood:'#8b4a3f',light:'#e7ae73',metal:'#c97952'},
];
// Density > 1: the ground diamond in device-pixel rows, and each turf fleck as a 1 px blade pair in its 1× footprint.
function deviceDiamond(c,points,color,d){
 const ys=points.map(p=>p[1]),min=Math.ceil(Math.min(...ys)*d)/d,max=Math.floor(Math.max(...ys)*d)/d;
 for(let k=0,y=min;y<=max+1/d/2;k++,y=min+k/d){
  const xs=[];for(let i=0;i<4;i++){const a=points[i],b=points[(i+1)%4];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
  if(xs.length>=2)fillAt(c,Math.min(...xs),y,Math.max(...xs)-Math.min(...xs),1/d,color,d);
 }
}
function tuftAt(c,x,y,w,color,d){const p=1/d;fillAt(c,x,y+p,w,p,color,d);fillAt(c,x+p,y,Math.max(p,w-3*p),p,color,d);}
export function penFencePieces(pen,iso,{sharedEast=false,sharedNorth=false}={}){
 const cells=[[pen.col,pen.row],[pen.col+pen.width,pen.row],[pen.col+pen.width,pen.row+pen.height],[pen.col,pen.row+pen.height]];
 const pieces=[];
 for(let edge=0;edge<4;edge++){
  if(sharedEast&&edge===1||sharedNorth&&edge===0)continue;
  const a=cells[edge],b=cells[(edge+1)%4];
  const count=Math.ceil(edge%2?pen.height:pen.width);
  for(let i=0;i<count;i++){
   const pa=iso(...mix(a,b,i/count)),pb=iso(...mix(a,b,(i+1)/count));
   pieces.push({kind:'pen-fence',id:pen.id+':fence:'+edge+':'+i,penId:pen.id,edge,a:pa,b:pb,cellA:mix(a,b,i/count),cellB:mix(a,b,(i+1)/count),front:edge===1||edge===2,gate:edge===3&&i===Math.floor(count/2),xy:[(pa[0]+pb[0])/2,Math.max(pa[1],pb[1])]});
  }
 }
 return pieces;
}
export function drawPenFence(c,piece,weatherMode='clear'){
 const {a,b,front,gate}=piece,index=Math.max(0,(Number(String(piece.penId).split('_')[1])||1)-1)%6;
 const style=fenceStyles[index],dark='#231f2e',wood=weatherMode==='rain'?'#735044':style.wood;
 const cap=weatherMode==='snow'?'#e8f0ed':style.light,height=front?18:24;
 if(!gate)line(c,[a[0],a[1]+2],[b[0],b[1]+2],'#24483f',5);
 const end=gate?[a[0]-16,a[1]-5]:b;
 for(const h of [6,height-6]){
  line(c,[a[0],a[1]-h],[end[0],end[1]-h],dark,5);
  line(c,[a[0],a[1]-h],[end[0],end[1]-h],wood,3);
  line(c,[a[0],a[1]-h-1],[end[0],end[1]-h-1],cap,1);
 }
 if(gate){
  line(c,[a[0],a[1]-height+6],[end[0],end[1]-6],dark,4);
  line(c,[a[0],a[1]-height+6],[end[0],end[1]-6],style.light,2);
  const latch=mix(a,end,.78);rect(c,latch[0]-1,latch[1]-height+7,3,3,style.metal);
 }
 for(const [x,y] of [a,b]){
  rect(c,x-4,y-height,8,height+1,dark);
  rect(c,x-3,y-height+1,5,height-1,wood);
  rect(c,x-3,y-height+2,1,height-3,style.light);
  rect(c,x+1,y-height+3,2,height-4,style.metal);
  rect(c,x-4,y-height-2,8,3,cap);
  rect(c,x-3,y-height+5,6,2,style.metal);
  rect(c,x-1,y-height+5,1,1,style.light);
  rect(c,x-5,y,10,3,'#24483f');
 }
}
export function penDetailAnchors(pen,iso){
 return {water:iso(pen.col+pen.width*.55,pen.row+pen.height*.22),straw:iso(pen.col+pen.width*.52,pen.row+pen.height*.77),gate:iso(pen.col,pen.row+pen.height*.5)};
}
export function drawPenHabitat(c,{corners,pen,iso,weatherMode='clear',personalized=false}){
 const p=styles[weatherMode]||styles.clear;const [n,e,s,w]=corners;
 c.save();c.imageSmoothingEnabled=false;
 const hd=densityOf(c)>1?densityOf(c):0;
 diamond(c,corners,p.ground);
 // Small turf flecks; no tall grass, objects or opaque overlay above a creature.
 for(let r=1;r<9;r++)for(let q=1;q<14;q++){
  const xy=iso(pen.col+pen.width*q/14,pen.row+pen.height*r/9),seed=q*17+r*13;
  if(hd)tuftAt(c,xy[0],xy[1],2+seed%3,seed%3?p.grass:p.shade,hd);else rect(c,xy[0],xy[1],2+seed%3,1,seed%3?p.grass:p.shade);
 }
 const {water,straw,gate}=penDetailAnchors(pen,iso);
 // Low trough and bedding in the empty middle, between the two animal anchors.
 if(!personalized){
 rect(c,water[0]-11,water[1]-3,22,7,p.dark);rect(c,water[0]-9,water[1]-5,18,7,p.stone);rect(c,water[0]-7,water[1]-4,14,4,p.water);rect(c,water[0]-5,water[1]-4,6,1,'#d6d8bf');
 for(let i=0;i<18;i++){const dx=(i*13)%31-15,dy=(i*7)%11-5;rect(c,straw[0]+dx,straw[1]+dy,4+i%4,1,i%4?p.hay:p.wood);}
 }
 // Three low stepping stones make the west entry read as a path without a tall gate.
 for(const off of [-7,1,8]){rect(c,gate[0]+off,gate[1]+off*.35,7,3,p.stone);rect(c,gate[0]+off+1,gate[1]+off*.35,5,1,p.cap);}
 for(const t of [.24,.76]){const a=mix(n,e,t);rect(c,a[0]+3,a[1]-2,5,2,p.moss);rect(c,a[0]+5,a[1]-4,2,3,p.grass);}
 c.restore();return {gate,water,straw};
}

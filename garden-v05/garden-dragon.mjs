// «Trứng rồng thời Lý» and «Rồng ban phúc» (server HPVNN functions/games/garden-dragon-core.js keeps every count, day and gift).
// This module draws `snapshot.dragon` (a visitor: `visit.dragon`): the egg on its lotus pedestal where December's hearth stands,
// then the hatchling on the cottage lawn, the grown dragon crossing the sky, and a blessing. Its panel is «Chăm bé» of `ly`
// (garden-mood-ui.mjs). mobile-game imports it once the server sends a dragon; pictures load the first time they are drawn.
import {clearStops,elfPose} from './garden-elves.mjs?v=27.1.43';
import {activeMap} from './garden-maps.mjs?v=27.1.43';
import {LY_BABY} from './hd-art-all.mjs?v=27.1.43';

const file=name=>`environment/spring/rong/${name}.png`;
// The grown dragon, drawn looking left: where its head and its pearl are in each 384×256 picture.
const SIDE=[[75,102],[19,146]],GROWN={'bay-0':SIDE,'bay-1':SIDE,'bay-2':SIDE,'bay-3':SIDE,quay:[[119,106],[78,150]],lung:[[79,60],[27,27]]};
export const DRAGON_FILES=Object.freeze(['trung-0','trung-1','trung-2','trung-3','trung-vo',...LY_BABY.map(name=>'con-'+name),...Object.keys(GROWN)].map(file));
const SWIM_MS=230,FLY_MS=12180,SKY={speed:.05,look:6200};
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0;};

// Its lawn lies between the owl post and the front fence: inside the smallest garden (row 9.5) and off every plot of both maps.
export const DRAGON={stops:[[2.6,8.5,'idle',2600],[4.4,8.5,'play',3200],[4.4,8.8,'puff',2600],[2.6,8.8,'walk-1',0]],sleep:[2.6,8.5]};
export const eggSpot=()=>{const [col,row]=activeMap().hearth;return [col-1,row+.5];};
/** The egg (or its shell) and the hatchling, picked like a gia tinh: ids 'ly-egg' and 'ly'. */
export function dragonObjects(iso,clock,view,{night=false,cheering=false,hearth=false,blocked=[],image=null}={}){
 if(!view?.egg)return [];
 const put=(id,[col,row],name,box,flip=false)=>{const [x,y]=iso(col,row);return {kind:'elf',id,feet:[col,row],xy:[Math.round(x),Math.round(y)],flip,still:id==='ly-egg',asset:{...box,file:file(name)}};};
 // December's hearth stands on the same ground, so the pedestal steps aside for it.
 const out=hearth?[]:[put('ly-egg',eggSpot(),view.egg.hatched?'trung-vo':'trung-'+view.egg.stage,{width:96,height:96,pivotX:48,pivotY:92,bounds:{x:6,y:8,w:84,h:84}})];
 const stops=view.egg.hatched&&clearStops(DRAGON.stops,blocked);if(!stops)return out;
 let [col,row,pose,flip]=night?[...stops[0].slice(0,2),'sleep',false]:elfPose('ly',clock,stops),up=0;
 const turn=(ms,n)=>Math.floor(clock/ms)%n;
 if(night)pose=turn(1500,2)?'sleep-2':'sleep';
 else if(cheering)pose=turn(260,2)?'idle':'happy';
 else if(pose==='idle')pose=clock%2700>2530?'blink':'idle';
 else if(pose==='play'||pose==='puff')pose+=turn(pose==='play'?520:800,2)?'-2':'';
 else if(pose.startsWith('walk')){
  const [c,r]=elfPose('ly',clock+20,stops),away=c+r<col+row;
  // Every other lap (12,180 ms) it flies the long way out instead of walking.
  if(!away&&c-col>Math.abs(r-row)&&turn(FLY_MS,2)){pose='bay'+(turn(300,2)?'-2':'');up=Math.round(10+Math.sin(clock/260)*4);}
  else pose=(away?'back-':'walk-')+'3124'[turn(150,4)];
 }
 // Its poses all load at once; one still on its way shows as the plain pose, so it never blinks out.
 if(image&&!LY_BABY.map(name=>image(file('con-'+name)))[LY_BABY.indexOf(pose)])pose='idle';
 const baby=put('ly',[col,row],'con-'+pose,{width:112,height:112,pivotX:56,pivotY:108,bounds:{x:10,y:16,w:92,h:92}},flip);baby.xy[1]-=up;
 return [...out,baby];
}
const swim=clock=>'bay-'+Math.floor(clock/SWIM_MS)%4;
// On a wide screen the page's sky goes on past the map: fade out before its edge can cut anything.
const edge=(W,x)=>Math.max(0,Math.min(1,(Math.min(x,W-x)-10)/130));
// Head or pearl (`at`) on (x,y), `dir` -1 = looking right; each strip of the picture is moved by `lift`, so the body follows the way the head came.
function drawGrown(c,image,W,name,at,x,y,{dir=1,size=1,lift=()=>0}={}){
 const img=image(file(name)),[ax,ay]=GROWN[name][at],alpha=c.globalAlpha;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir*size,size);
 for(let i=0;i<img.width;i+=2){c.globalAlpha=alpha*edge(W,x+(i-ax)*dir*size);c.drawImage(img,i,0,2,img.height,i-ax,Math.round(lift((i-ax)*size)/size)-ay,2,img.height);}
 c.restore();
}
const ready=image=>Object.keys(GROWN).map(name=>image(file(name))).every(Boolean);
// Hanging in the air, its head turned to the garden (`quay`): the head keeps still, the body behind it goes on waving.
const hover=(clock,size=1)=>i=>Math.sin(clock/420-i/(46*size))*7*size*Math.max(0,Math.min(1,(i/size-40)/160));
// Across the sky one turn in three, left then right. Halfway it turns to look at the garden; on the way right it then flies off into the distance.
export function drawDragon(c,image,W,clock){
 const half=(W+460)/2,t=clock%(half*6/SKY.speed),into=half/SKY.speed;if(t>into*2+SKY.look||!ready(image))return;
 const dir=Math.floor(clock/(half*6/SKY.speed))%2?-1:1,path=x=>130+Math.sin(x/190)*20;
 const d=t<into?t*SKY.speed:Math.max(half,(t-SKY.look)*SKY.speed),x=dir>0?W+40-d:d-40,look=t-into;
 if(look>=0&&look<SKY.look)return drawGrown(c,image,W,'quay',0,x,path(x)+Math.sin(look/520)*5*Math.min(1,look/900),{dir,lift:hover(clock)});
 if(dir<0&&look>0){const gone=(look-SKY.look)/5200;if(gone<1){c.save();c.globalAlpha=Math.min(1,(1-gone)*2.5);drawGrown(c,image,W,'lung',0,x+gone*120,path(x)-gone*gone*190,{dir});c.restore();}return;}
 drawGrown(c,image,W,swim(clock),0,x,path(x),{dir,lift:i=>path(x+i*dir)-path(x)});
}

// The blessing, played once: the sky darkens, the dragon swims low over the garden at twice its size and stops in the middle to face it, gold rain follows its
// pearl, each crop the pearl has passed is ripe (the server ripened them all at once), and a small pearl falls on the lawn.
export const BLESSING={ms:26000,from:1800,speed:.215,drop:1500,look:4000};
const GOLD=['#fdf3c8','#ffe08a','#f3b63f'],LAWN=[3.4,9.5];
const shine=(c,x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,214,110,${a})`);g.addColorStop(.35,`rgba(232,158,52,${a*.45})`);g.addColorStop(1,'rgba(232,158,52,0)');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalCompositeOperation='source-over';};
const halfway=W=>(W/2+100)/BLESSING.speed+BLESSING.from; // when it stops to face the garden
const pearlX=(W,t)=>W+100-(Math.min(t,Math.max(halfway(W),t-BLESSING.look))-BLESSING.from)*BLESSING.speed,pearlAt=(W,x)=>(W+100-x)/BLESSING.speed+BLESSING.from+(x<W/2?BLESSING.look:0);
let started=null,plotsBefore=[];
/** Starts it; `plots` are the plots before the server's answer. Returns the ms until the small pearl lies on the lawn. */
export function beginBlessing(plots,iso,W,clock=performance.now()){started=clock;plotsBefore=plots||[];return Math.round(pearlAt(W,iso(...LAWN)[0])+BLESSING.drop);}
/** Ms since it began, or null while none plays. */
export const blessingTime=clock=>started!==null&&clock>0&&clock-started<BLESSING.ms?Math.max(0,clock-started):null;
/** The crop as it stood before, until the pearl has passed over it. */
export function blessedEntry(entry,plot,slot,x,W,t){
 const old=plotsBefore[plot]?.slots?.[slot];
 return old&&old.id===entry.id&&old.species===entry.species&&x<=pearlX(W,t)?{...entry,plantedAt:old.plantedAt}:entry;
}
export function drawBlessing(c,image,W,H,clock,t,iso,night=false){
 if(!ready(image))return;
 const out=(W+900)/BLESSING.speed+BLESSING.from+BLESSING.look,look=t-halfway(W),near=Math.max(0,Math.min(1,t/1800,(BLESSING.ms-t)/2200));
 const path=x=>H*.34+Math.sin((W+100-x)/540)*120,px=Math.round(pearlX(W,t)),faces=look>=0&&look<BLESSING.look,py=Math.round(path(px)+(faces?Math.sin(look/520)*8*Math.min(1,look/900):0));
 c.save();c.imageSmoothingEnabled=false;
 // The veil ends before the map does, so the page's own sky shows no edge.
 const veil=c.createRadialGradient(0,0,0,0,0,1);veil.addColorStop(0,'rgba(34,24,66,1)');veil.addColorStop(.6,'rgba(34,24,66,.85)');veil.addColorStop(1,'rgba(34,24,66,0)');
 c.save();c.globalAlpha=near*(night?.3:.56);c.translate(W/2,H/2);c.scale(W/2,H/2);c.fillStyle=veil;c.fillRect(-1,-1,2,2);c.restore();
 // Gold rain: thick right behind the pearl, thinning with distance; it lingers a little when the dragon is gone.
 c.globalAlpha=near;
 for(let i=0;i<900;i++){
  const a=hash(i,61),gone=(a%2000)/2000,X=px+20+(a>>>21)%260+Math.floor(gone*gone*2300);if(X<0||X>=W)continue;
  const Y=Math.floor((clock*(.62+(a>>>12)%40/100)+(a>>>4)%H)%H),n=14+(a>>>9)%26;c.fillStyle=GOLD[a%3];c.fillRect(X,Y,a%5?2:4,n);
 }
 const k=Math.floor(clock/120);
 for(let i=0;i<110;i++){const s=k+hash(i,71),a=s%14;if(a>4)continue;const X=hash(i,Math.floor(s/14)+300)%W,Y=Math.floor(H*.16)+hash(i,Math.floor(s/14)+1300)%Math.floor(H*.66);if(X<px)continue;
  const r=a===2?7:a===1||a===3?4:2;c.fillStyle=GOLD[i%2];c.fillRect(X-r,Y-1,r*2+2,2);c.fillRect(X-1,Y-r,2,r*2+2);}
 if(t<out){
  shine(c,px,py,430+Math.round(Math.sin(clock/300)*20),.8*Math.max(0,Math.min(1,px/450,(W-px)/450))); // gone before the map's edge can cut it
  c.globalAlpha=near*edge(W,px);for(let i=0;i<16;i++){const q=i*Math.PI/8+clock/2600,far=i%2?84:130+Math.round(Math.sin(clock/240+i)*14);c.fillStyle=GOLD[i%2];for(let r=52;r<far;r+=6)c.fillRect(Math.round((px+Math.cos(q)*r)/2)*2,Math.round((py+Math.sin(q)*r)/2)*2,r>far-24?2:4,r>far-24?2:4);}c.globalAlpha=near;
  if(faces)drawGrown(c,image,W,'quay',1,px,py,{size:2,lift:hover(clock,2)});else drawGrown(c,image,W,swim(clock),1,px,py,{size:2,lift:i=>path(px+i)-path(px)});
 }
 const [lx,ly]=iso(...LAWN),d=(t-pearlAt(W,lx))/BLESSING.drop;
 if(d>0){
  const e=Math.min(1,d)**2,Y=Math.round(H*.34+(ly-14-H*.34)*e+(d>1?Math.sin(clock/420)*3:0)),X=Math.round(lx);
  shine(c,X,Y,110,.7);
  for(const [r,f] of [[9,'#6f4a1c'],[7,'#f3b63f'],[5,'#ffe08a'],[3,'#fdf3c8']]){c.fillStyle=f;for(let q=-r;q<r;q++){const h=Math.round(Math.sqrt(r*r-(q+.5)**2));c.fillRect(X-h,Y+q,h*2,1);}}
 }
 c.restore();
}

export const dewText=(got,egg)=>got.hatched?'Trứng nở rồi. Rồng con đang ở bãi cỏ cạnh chòi bác Hagrid.':`Đã tưới sương cho trứng, ${got.dews}/${egg?.need??21} ngày.`;
export function blessText({rain,gift,sure}){
 const done=[[rain.crops,'cây chín'],[rain.trees,'cây ăn quả ra quả'],[rain.sick,'thú khỏe lại'],[rain.soil,'thửa đất hồi sức']].filter(([n])=>n).map(([n,what])=>`${n} ${what}`);
 return `Rồng Lý ban phúc${done.length?': '+done.join(', '):''}. Ngọc lộc${sure?' lần thứ chín':''}: ${gift.amount} ${gift.label}.`;
}
/** One line after a server reply when something waits today ('' when none). */
export function dragonNudge(view){
 if(!view)return '';
 if(view.letters.ready)return 'Thư của bác Hagrid vừa tới. Chạm cú đưa thư để đọc.';
 if(view.egg&&!view.egg.hatched&&!view.egg.dewToday)return 'Trứng rồng chờ tưới sương hôm nay.';
 return view.bless&&!view.bless.today?'Rồng Lý chờ con xin phúc hôm nay.':'';
}

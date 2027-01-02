// «Trứng rồng thời Lý» and «Rồng ban phúc» (server HPVNN functions/games/garden-dragon-core.js keeps every count, day and gift).
// This module draws `snapshot.dragon` (a visitor: `visit.dragon`): the egg on its lotus pedestal where December's hearth stands,
// then the hatchling on the cottage lawn, the grown dragon crossing the sky, and a blessing. Its panel is «Chăm bé» of `ly`
// (garden-mood-ui.mjs). mobile-game imports it once the server sends a dragon; pictures load the first time they are drawn.
import {clearStops,elfPose} from './garden-elves.mjs?v=27.1.40';
import {activeMap} from './garden-maps.mjs?v=27.1.40';

const file=name=>`environment/spring/rong/${name}.png`,GROWN=file('lon');
export const DRAGON_FILES=Object.freeze(['trung-0','trung-1','trung-2','trung-3','trung-vo','con-idle','con-walk-1','con-walk-2','con-sleep','con-play','con-puff','lon'].map(file));
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0;};

// Its lawn lies between the owl post and the front fence: inside the smallest garden (row 9.5) and off every plot of both maps.
export const DRAGON={stops:[[2.6,8.5,'idle',2600],[4.4,8.5,'play',3200],[4.4,8.8,'puff',2600],[2.6,8.8,'walk-1',0]],sleep:[2.6,8.5]};
export const eggSpot=()=>{const [col,row]=activeMap().hearth;return [col-1,row+.5];};
/** The egg (or its shell) and the hatchling, picked like a gia tinh: ids 'ly-egg' and 'ly'. */
export function dragonObjects(iso,clock,view,{night=false,cheering=false,hearth=false,blocked=[]}={}){
 if(!view?.egg)return [];
 const put=(id,[col,row],name,box,flip=false)=>{const [x,y]=iso(col,row);return {kind:'elf',id,feet:[col,row],xy:[Math.round(x),Math.round(y)],flip,still:id==='ly-egg',asset:{...box,file:file(name)}};};
 // December's hearth stands on the same ground, so the pedestal steps aside for it.
 const out=hearth?[]:[put('ly-egg',eggSpot(),view.egg.hatched?'trung-vo':'trung-'+view.egg.stage,{width:96,height:96,pivotX:48,pivotY:92,bounds:{x:6,y:8,w:84,h:84}})];
 const stops=view.egg.hatched&&clearStops(DRAGON.stops,blocked);if(!stops)return out;
 let [col,row,pose,flip]=night?[...stops[0].slice(0,2),'sleep',false]:elfPose('ly',clock,stops);
 if(!night&&cheering)pose='puff';
 return [...out,put('ly',[col,row],'con-'+pose,{width:112,height:112,pivotX:56,pivotY:108,bounds:{x:10,y:26,w:92,h:82}},flip)];
}
// It swims: the picture goes up and down in strips four pixels wide, a little more towards the tail. Away two turns in three.
export function drawDragon(c,image,W,clock){
 const along=clock*.05%((W+460)*3);if(along>W+460)return;
 const img=image(GROWN);if(!img)return;
 const x=Math.round(W+40-along),y=26+Math.round(Math.sin(clock/2600)*10);
 for(let i=0;i<img.width;i+=4)c.drawImage(img,i,0,4,img.height,x+i,y+Math.round(Math.sin(clock/340-i/26)*(1+i/64)),4,img.height);
}

// The blessing, played once: the sky darkens, the dragon swims low over the garden at twice its size, gold rain follows its
// pearl, each crop the pearl has passed is ripe (the server ripened them all at once), and a small pearl falls on the lawn.
export const BLESSING={ms:22000,from:1800,speed:.215,drop:1500};
const PEARL=[44,228],GOLD=['#fdf3c8','#ffe08a','#f3b63f'],LAWN=[3.4,9.5];
const shine=(c,x,y,r,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,214,110,${a})`);g.addColorStop(.35,`rgba(232,158,52,${a*.45})`);g.addColorStop(1,'rgba(232,158,52,0)');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalCompositeOperation='source-over';};
const pearlX=(W,t)=>W+100-(t-BLESSING.from)*BLESSING.speed,pearlAt=(W,x)=>(W+100-x)/BLESSING.speed+BLESSING.from;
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
 const img=image(GROWN);if(!img)return;
 const out=(W+900)/BLESSING.speed+BLESSING.from,near=Math.max(0,Math.min(1,t/1800,(BLESSING.ms-t)/2200));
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
  shine(c,px,py,430+Math.round(Math.sin(clock/300)*20),.8*Math.max(0,Math.min(1,px/450,(W-px)/450))); // gone before the map's edge can cut it
  const dy=Math.round(Math.sin(clock/420-PEARL[0]/52)*1.5)*2;
  for(let i=0;i<16;i++){const q=i*Math.PI/8+clock/2600,far=i%2?84:130+Math.round(Math.sin(clock/240+i)*14);c.fillStyle=GOLD[i%2];for(let r=52;r<far;r+=6)c.fillRect(Math.round((px+Math.cos(q)*r)/2)*2,Math.round((py+dy+Math.sin(q)*r)/2)*2,r>far-24?2:4,r>far-24?2:4);}
  for(let i=0;i<img.width;i+=2)c.drawImage(img,i,0,2,img.height,x+i*2,y+Math.round(Math.sin(clock/420-i/26)*(1+i/40))*2,4,img.height*2);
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

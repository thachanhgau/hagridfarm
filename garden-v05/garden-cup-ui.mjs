// «Cúp Nhà» tab of «Việc của bác Hagrid» (owner 25/12/2026): the four house hourglasses side by side, each house's
// champion under its own glass, then the gardens that gave the most. Loaded on the tab's first tap (garden-work-ui.mjs).
import {el,num} from './ui-utils.mjs?v=27.1.26';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.26';
import {avatar} from './garden-visits-ui.mjs?v=27.1.26';

// Gems per house, palette.mjs only: [body, shade, light].
export const HOUSE_GEMS = Object.freeze({
 gryffindor:['#C75B4B','#874056','#ED8A45'], hufflepuff:['#FFC36B','#ED8A45','#F5D69A'],
 ravenclaw:['#70A8B6','#6961A6','#B7DEE0'], slytherin:['#71934B','#3F6A45','#B0BD67'],
});
const HOUSE_ORDER = ['gryffindor','hufflepuff','ravenclaw','slytherin']; // a house keeps its place, the gems say who leads

// One glass, drawn on a 28 × 50 grid and shown at whole multiples.
export const GLASS = Object.freeze({w:28,h:50,top:5,neck:24,bottom:44});
/** Half width of the glass's inside at row y (0 outside it). */
export function glassHalf(y){
 const {top,neck,bottom}=GLASS;
 if(y<top||y>bottom)return 0;
 const t=y<=neck?(neck-y)/(neck-top):(y-neck)/(bottom-neck);
 return Math.max(1,Math.round(1+8*Math.sin(Math.min(1,t*1.5)*Math.PI/2)-(t>.92?1:0)));
}
/** How full the lower bulb stands (0–1): the leading house nearly fills it, the others in proportion; any point shows. */
export const glassLevel = (points,top) => points>0&&top>0?Math.max(.06,.94*points/top):0;

const speck = (x,y) => ((x>>1)*7+(y>>1)*13+((x>>1)*(y>>1))%5)%6; // 2 × 2 gems, the same in every draw
export function drawGlass(ctx,house,level,drip=-1){
 const [body,shade,light]=HOUSE_GEMS[house],{w,h,top,neck,bottom}=GLASS,mid=w/2,px=(color,x,y,cw=1,ch=1)=>{ctx.fillStyle=color;ctx.fillRect(x,y,cw,ch);};
 const gem=(x,y)=>{const n=speck(x,y);px(n===0?light:n<3?shade:body,x,y);};
 ctx.clearRect(0,0,w,h);
 for(const x of [2,w-4]){px('#231F2E',x-1,3,4,h-6);px('#A57554',x,3,2,h-6);px('#E7AE73',x,3,1,h-6);} // brass posts
 for(let y=top;y<=bottom;y++){const half=glassHalf(y);px('#687486',mid-half-1,y,half*2+2);px('#24483F',mid-half,y,half*2);}
 for(let y=neck-9;y<neck;y++){const half=glassHalf(y);for(let x=mid-half;x<mid+half;x++)if(y>neck-9+Math.abs(x-mid+.5)/3)gem(x,y);} // what is still to be won
 const surface=bottom+1-level*(bottom-neck-3);
 if(level>0)for(let y=neck+2;y<=bottom;y++){const half=glassHalf(y);for(let x=mid-half;x<mid+half;x++)if(y>=surface+Math.abs(x-mid+.5)/4-1)gem(x,y);}
 if(drip>=0)for(let y=neck+drip%5;y<surface-1;y+=5)px(light,mid-1,y,2,2);
 for(let y=top+2;y<=bottom-2;y++){const half=glassHalf(y);if(half<5)continue;px('#B7DEE0',mid-half-1,y);if(half>6&&y%20<9)px('#E8F0ED',mid-half+1,y);} // light on the glass
 for(const y of [0,h-5]){px('#231F2E',0,y,w,5);px('#C97952',1,y+1,w-2,3);px('#F5D69A',1,y+1,w-2);px('#735044',1,y+3,w-2);px('#FFC36B',mid-2,y+1,4,2);}
}

const shown=new Map(); // house → the level its glass last stood at: a re-render does not pour again
function glass(house,level){
 const canvas=el('canvas',{class:'cup-glass-art',width:GLASS.w,height:GLASS.h,'aria-hidden':'true'}),ctx=canvas.getContext?.('2d');
 if(!ctx)return canvas;
 const from=shown.get(house)??0,still=from===level||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 shown.set(house,level);
 drawGlass(ctx,house,still?level:from);
 if(!still){
  const start=performance.now(),step=now=>{const t=Math.max(0,Math.min(1,(now-start)/900)),ease=1-(1-t)**3;drawGlass(ctx,house,from+(level-from)*ease,t<1?Math.floor(now/50):-1);if(t<1)requestAnimationFrame(step);};
  requestAnimationFrame(step);
 }
 return canvas;
}

const nameOf = row => row.username||'Thành viên';
/** The tab's score part. `view` = snapshot.houseCup, `board` = the four houses' points, `gardens` = the server's list
 * ({champions, top, me}) or null until it is here; `visit(uid)` flies to a garden, null when this member cannot visit yet. */
export function cupScores({view,board,gardens,side,visit}){
 const top=Math.max(0,...board.map(row=>row.points)),row=house=>board.find(r=>r.house===house)||{house,label:house,points:0};
 const open=(entry,cls,children,label)=>visit&&!entry.me
  ?el('button',{type:'button',class:cls,'data-cup-visit':entry.uid,'aria-label':`${label}. Ghé vườn`,onclick:()=>visit(entry.uid)},children):el('div',{class:cls},children);
 const columns=HOUSE_ORDER.map(house=>{
  const {label,points}=row(house),lead=points>0&&points===top,champion=gardens?.champions?.[house];
  return el('li',{class:`cup-house${lead?' is-lead':''}${view.house===house?' is-mine':''}`,'data-house':house},[
   el('span',{class:'cup-crown'},lead?[pixelIcon('trophy',1)]:[]),glass(house,glassLevel(points,top)),
   el('strong',{text:label}),el('b',{text:num(points)}),
   champion?open(champion,'cup-champion',[el('em',{text:'Quán quân'}),avatar(nameOf(champion),champion.avatarUrl),el('span',{text:nameOf(champion)}),el('small',{text:num(champion.points)})],`Quán quân ${label}: ${nameOf(champion)}, ${num(champion.points)} điểm`)
    :el('div',{class:'cup-champion is-empty'},[el('em',{text:'Quán quân'}),el('span',{text:gardens?'Chưa có':'…'})]),
  ]);
 });
 const line=entry=>open(entry,`cup-garden${entry.me?' is-me':''}`,[
  el('b',{class:'cup-rank',text:String(entry.rank)}),avatar(nameOf(entry),entry.avatarUrl),
  el('span',{class:'cup-garden-name'},[el('strong',{text:entry.me?'Vườn của con':nameOf(entry)}),entry.gardenName?el('small',{text:entry.gardenName}):null].filter(Boolean)),
  el('b',{text:num(entry.points)}),
 ],`Hạng ${entry.rank}: ${nameOf(entry)}, ${num(entry.points)} điểm`);
 const rows=gardens?.top||[],me=gardens?.me;
 return [
  el('ol',{class:'cup-glasses','data-cup-board':side==='tanSuc'?'tan-suc':'house','aria-label':'Điểm bốn Nhà, quán quân từng Nhà'},columns),
  rows.length?el('p',{class:'sheet-label',text:'Vườn góp nhiều nhất'}):null,
  rows.length?el('ol',{class:'cup-gardens','aria-label':'Vườn góp nhiều điểm nhất tuần này'},[...rows,...(me&&!rows.some(r=>r.me)?[me]:[])].map(entry=>el('li',{'data-house':entry.house},[line(entry)]))):null,
 ].filter(Boolean);
}

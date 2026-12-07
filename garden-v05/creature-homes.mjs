// «Dời chuồng» (level 130): where each land creature stands. Spots 0–17 are the pen spots (two per pen: pen_1..pen_6,
// pen_ext_1..3, map.creatureSpots order), 18–22 the pasture spots (edge_2). The server stores the chosen map in
// garden.decorations.creatureHomes (action setCreatureHomes); with none saved this is the old placement.
import {PASTURE_ROAMERS,pastureSpot} from './garden-growth.mjs?v=27.1.11';

export const CREATURE_HOMES_LEVEL=130;
export const PASTURE_HOME=18, HOME_SPOTS=23;
export const homeExpansion=s=>s>=PASTURE_HOME?'edge_2':s>=12?`pen_ext_${(s>>1)-5}`:`pen_${(s>>1)+1}`;
export const homeName=s=>s>=PASTURE_HOME?'Bãi chăn':s>=12?`Chuồng mở rộng ${(s>>1)-5}`:`Chuồng ${(s>>1)+1}`;

/** Spot index per land creature: (a) a saved, unlocked, untaken home; (b) the rest keep the old rule. */
export function resolveCreatureHomes(land,homes,{built=new Set(),pastureOpen=built.has('edge_2')}={}){
 const open=s=>Number.isInteger(s)&&s>=0&&s<HOME_SPOTS&&(s>=PASTURE_HOME?pastureOpen:built.has(homeExpansion(s)));
 const out=land.map(()=>-1),taken=new Set(),take=(i,s)=>{out[i]=s;taken.add(s);};
 land.forEach((e,i)=>{const s=homes?.[e?.species];if(open(s)&&!taken.has(s))take(i,s);});
 land.forEach((e,i)=>{
  if(out[i]>=0)return;
  const k=PASTURE_ROAMERS.indexOf(e?.species),free=s=>open(s)&&!taken.has(s);
  if(pastureOpen&&k>=0&&free(PASTURE_HOME+k))return take(i,PASTURE_HOME+k);
  if(free(i))return take(i,i);
  const spare=Array.from({length:PASTURE_HOME},(_,s)=>s).find(free);
  take(i,spare??i); // ponytail: no free unlocked spot (housing check prevents it) keeps the land index, as before
 });
 return out;
}

/** [col,row] of a spot. */
export function spotPoint(map,s){
 if(s>=PASTURE_HOME){const {col,row}=pastureSpot(s-PASTURE_HOME);return [col,row];}
 return map.creatureSpots[s];
}

/** Return a new spots array after moving `species` to `target`, swapping with any occupant there. */
export function applyDraftSwap(land,spots,species,target){
 const next=[...spots];
 const fromIdx=land.findIndex(e=>e?.species===species);
 if(fromIdx<0)return next;
 const fromSpot=next[fromIdx];
 if(fromSpot===target)return next;
 const occIdx=next.indexOf(target);
 if(occIdx>=0)next[occIdx]=fromSpot;
 next[fromIdx]=target;
 return next;
}

/** How many creatures differ between two spot arrays. */
export function draftChangesCount(baseSpots,draftSpots){
 let changed=0;
 for(let i=0;i<baseSpots.length;i+=1)if(baseSpots[i]!==draftSpots[i])changed+=1;
 return changed;
}

/** Build the full `{species: spot}` map expected by server `setCreatureHomes`. */
export function spotsToHomesMap(land,spots){
 return Object.fromEntries(land.map((e,i)=>[e.species,spots[i]]));
}

/** The full species → spot map after `species` moves to `target`, swapping with whoever stands there. */
export function swapHome(land,spots,species,target){
 return spotsToHomesMap(land,applyDraftSwap(land,spots,species,target));
}

/** Destinations for the dialog: built pens, then the pasture if open; each with its spots and occupants. */
export function homeChoices(land,spots,{built=new Set(),pastureOpen=built.has('edge_2')}={}){
 const groups=[];
 for(let s=0;s<HOME_SPOTS;s++){
  if(s>=PASTURE_HOME?!pastureOpen:!built.has(homeExpansion(s)))continue;
  const name=homeName(s);
  if(groups.at(-1)?.name!==name)groups.push({name,cells:[]});
  const i=spots.indexOf(s);
  groups.at(-1).cells.push({spot:s,species:i>=0?land[i].species:null});
 }
 return groups;
}

/** «Sắp xếp chuồng thú» dialog: rearrange ALL land creatures in one instant local draft (tap-to-select + tap-to-swap/move
 * OR drag-and-drop any creature), then persist everything in a single `setCreatureHomes` save call. */
export function openCreatureHomes({el,closeOnBackdrop,iconButton,portrait,labelOf,species=null,view,save=null,move=null}){
 const close=()=>dialog.close();
 const guide=el('div',{class:'home-guide'});
 const body=el('div',{class:'home-groups'});
 const footer=el('div',{class:'home-footer'});
 const titleEl=el('h2',{id:'creatureHomesTitle',text:'Sắp xếp chuồng thú'});

 const init=view().v;
 const land=init.land,built=init.built;
 let savedSpots=[...init.spots];
 let draftSpots=[...init.spots];
 let selected=species&&land.some(e=>e.species===species)?species:null;
 let pending=false,drag=null,justDragged=false;

 const swapNow=(who,spot)=>{
  if(pending||!who)return;
  const next=applyDraftSwap(land,draftSpots,who,spot);
  if(next.every((s,i)=>s===draftSpots[i]))return;
  draftSpots=next;
  selected=null;
  render();
 };

 const doSave=async()=>{
  const changed=draftChangesCount(savedSpots,draftSpots);
  if(pending||changed<1)return;
  pending=true;body.setAttribute('aria-busy','true');render();
  try{
   const homes=spotsToHomesMap(land,draftSpots);
   const ok=save?await save(homes,changed):await move?.(land[0]?.species,draftSpots[0],'chuồng');
   if(ok!==false){
    savedSpots=[...draftSpots];
    dialog.close();
    return;
   }
  }finally{
   pending=false;body.removeAttribute('aria-busy');
   if(dialog.open)render();
  }
 };

 const tile=(g,c)=>{
  const sp=c.species;
  const isSel=Boolean(selected&&sp===selected);
  const idx=sp?land.findIndex(e=>e.species===sp):-1;
  const isMoved=idx>=0&&draftSpots[idx]!==savedSpots[idx];
  const name=sp?labelOf(sp):'Trống';
  const b=el('button',{type:'button',
   class:'home-cell'+(isSel?' is-here':'')+(sp?'':' is-empty')+(isMoved?' is-moved':''),
   'aria-pressed':String(isSel),
   'aria-label':`${g.name} · ${name}`,
   title:name,
   'data-spot':c.spot,'data-group':g.name,...(sp?{'data-species':sp}:{})},
   [sp?portrait(sp):el('span',{class:'home-cell-art'}),el('small',{text:name})]);
  b.onclick=()=>{
   if(justDragged||pending)return;
   if(!selected){
    if(sp){selected=sp;render();}
    return;
   }
   if(sp===selected){selected=null;render();return;}
   swapNow(selected,c.spot);
  };
  return b;
 };

 function render(){
  const groups=homeChoices(land,draftSpots,{built});
  const changed=draftChangesCount(savedSpots,draftSpots);
  body.classList.toggle('has-picked',Boolean(selected));
  if(selected){
   const clearBtn=el('button',{type:'button',class:'home-clear-btn',text:'Bỏ chọn',onclick:()=>{selected=null;render();}});
   guide.replaceChildren(
    el('span',{class:'home-guide-text'},[el('b',{text:labelOf(selected)}),el('span',{text:' · chạm ô bất kỳ để chuyển/đổi chỗ'})]),
    clearBtn,
   );
  }else{
   guide.replaceChildren(el('span',{class:'home-guide-text',text:'Chạm 1 bé rồi chạm ô bất kỳ để chuyển/đổi chỗ, hoặc kéo thả — xếp xong bấm Lưu.'}));
  }
  body.replaceChildren(...groups.map(g=>el('section',{class:'home-group'+(g.name==='Bãi chăn'?' is-pasture':''),'aria-label':g.name},
   [el('h3',{text:g.name}),el('div',{class:'home-cells'},g.cells.map(c=>tile(g,c)))])));

  const resetBtn=el('button',{type:'button',class:'home-reset-btn',text:'Hoàn tác',disabled:pending||changed<1,onclick:()=>{draftSpots=[...savedSpots];selected=null;render();}});
  const saveBtn=el('button',{type:'button',class:`home-save-btn${changed>0?' primary':''}`,text:pending?'Đang lưu…':changed>0?`Lưu sắp xếp (${changed})`:'Lưu sắp xếp',disabled:pending||changed<1,onclick:doSave});
  footer.replaceChildren(
   el('span',{class:`home-dirty-pill${changed>0?' is-dirty':''}`,text:changed>0?`Đã đổi ${changed} vị trí`:'Chưa đổi vị trí'}),
   el('div',{class:'home-footer-acts'},[resetBtn,saveBtn]),
  );
 }

 const dialog=el('dialog',{id:'creatureHomes',class:'owl-letter creature-homes','aria-labelledby':'creatureHomesTitle'},[
  el('div',{class:'popover-heading'},[titleEl,iconButton('close','Đóng',close,{class:'gp-close'})]),
  guide,body,footer,
 ]);
 // Drag: touch lifts after a 220 ms hold (a quick swipe still scrolls the list), a mouse after 6 px.
 const cellAt=(x,y)=>document.elementFromPoint(x,y)?.closest?.('#creatureHomes .home-cell');
 const place=(x,y)=>{drag.ghost.style.left=`${x-drag.ox}px`;drag.ghost.style.top=`${y-drag.oy}px`;};
 function lift(){
  drag.on=true;drag.cell.classList.add('is-lifted');
  drag.ghost=el('div',{class:'home-ghost','aria-hidden':'true'},[portrait(drag.species)]);dialog.append(drag.ghost);
  const r=drag.ghost.getBoundingClientRect();drag.ox=r.left;drag.oy=r.top;place(drag.x,drag.y);
 }
 function end(drop){
  if(!drag)return;const d=drag;drag=null;clearTimeout(d.timer);
  d.ghost?.remove();d.cell.classList.remove('is-lifted');dialog.querySelector('.home-cell.is-drop')?.classList.remove('is-drop');
  if(!d.on)return;justDragged=true;setTimeout(()=>{justDragged=false;},80);
  const to=drop&&cellAt(d.x,d.y);
  if(to&&to!==d.cell)swapNow(d.species,Number(to.dataset.spot));
 }
 body.addEventListener('pointerdown',e=>{
  const cell=e.target.closest('.home-cell[data-species]');if(!cell||pending||drag||e.button>0)return;
  drag={cell,species:cell.dataset.species,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,on:false,mouse:e.pointerType==='mouse'};
  if(!drag.mouse)drag.timer=setTimeout(()=>drag&&!drag.on&&lift(),220);
 });
 dialog.addEventListener('pointermove',e=>{
  if(!drag)return;drag.x=e.clientX;drag.y=e.clientY;
  if(!drag.on){if(Math.hypot(drag.x-drag.x0,drag.y-drag.y0)>(drag.mouse?6:8)){if(drag.mouse)lift();else end(false);}return;}
  place(drag.x,drag.y);
  const to=cellAt(drag.x,drag.y),old=dialog.querySelector('.home-cell.is-drop');
  if(old!==to){old?.classList.remove('is-drop');if(to&&to!==drag.cell)to.classList.add('is-drop');}
  // Near the dialog's top or bottom edge the list scrolls under the finger.
  const r=dialog.getBoundingClientRect();if(drag.y<r.top+64)dialog.scrollTop-=12;else if(drag.y>r.bottom-64)dialog.scrollTop+=12;
 });
 dialog.addEventListener('touchmove',e=>{if(drag?.on)e.preventDefault();},{passive:false});
 dialog.addEventListener('pointerup',()=>end(true));
 dialog.addEventListener('pointercancel',()=>end(false));
 render();
 dialog.addEventListener('close',()=>{end(false);dialog.remove();});
 closeOnBackdrop(dialog,close);
 (document.getElementById('gameShell')||document.body).append(dialog);
 dialog.showModal();
 return dialog;
}

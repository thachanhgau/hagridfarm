import {$,el,button,visualItemIcon} from './ui-utils.mjs?v=27.1.43';
import {pixelIcon,setAction} from './pixel-icons.mjs?v=27.1.43';
import {baseDecorId,decorLabelFor,decorSpot,decorFacingFor,decorPlaceFields} from './decor-runtime.mjs?v=27.1.43';
import {STORE_CATALOG} from './garden-store-catalog.mjs?v=27.1.43';
import {defaultDecorChoices,isDefaultDecorHidden} from './default-decor.mjs?v=27.1.43';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.43';

// Owner 02/01/2027 «slide nhiều quá mệt»: the tray shows one set at a time, a festival each; newest festival first.
export const DECOR_SETS=[['spring','Mùa xuân'],['village','Làng quê'],['xmas','Giáng sinh'],['event_halloween','Lễ Hội Ma'],['special','Đặc biệt'],['event','Quà tặng'],['garden','Của vườn']];
const SET_OF=new Map(STORE_CATALOG.filter(i=>i.kind==='decoration').map(i=>[i.decorationId||i.id,/^sp_vn_/.test(i.id)?'village':i.season||i.collection]));
export const decorSetOf=id=>{const set=SET_OF.get(baseDecorId(id));return DECOR_SETS.some(([s])=>s===set)?set:'garden';};
/** The tray's order: pieces waiting in storage first, each half as it was. */
export const trayOrder=rows=>[...rows.filter(r=>!r.placed),...rows.filter(r=>r.placed)];

export function ownedDecorChoices(decorations,assets) {
 return [...new Set(decorations?.owned||[])].filter(id=>assets.has(id)).map(id=>({
  ...assets.get(id),id,label:decorLabelFor(assets.get(id)),
  placed:!!decorSpot(decorations,id),facing:decorFacingFor(decorations,id),
 }));
}

// Garden defaults (pond, earned path decor, keepsake statues) move like bought pieces; a stashed one is placed anew.
export function defaultDecorRows(progression,decorations,rotations={}) {
 return defaultDecorChoices(progression).map(d=>({...d,isDefault:true,placed:!isDefaultDecorHidden(decorations,d.id),facing:rotations[d.id]==='right'?'right':'default'}));
}

// Owner 24/12/2026: a piece's picture loads when its tray shows it. A garden with the whole store fetched 258 of them
// (3.4 MB) behind a closed tray.
export function rowIcon(items,row,assets) {
 const art=rowPicture(items,row,assets);
 for(const img of art.tagName==='IMG'?[art]:art.querySelectorAll?.('img')??[])img.loading='lazy';
 return art;
}
// Owner 18/11/2026 «hình rất nhỏ»: the picture fills the 64 px choice.
function rowPicture(items,row,assets) {
 if(row.id==='scene:pond')return el('img',{src:runtimeImageUrl('environment/layers/pond.png'),alt:'',width:56,height:36,class:'decor-choice-pond'});
 if(row.id.startsWith('keepsake:'))return visualItemIcon(items,'keepsake_'+row.id.slice(9),{size:52,kind:'keepsake'});
 return visualItemIcon(items,row.id,{size:52,kind:'decoration',decorAssets:row.isDefault?null:assets,facing:row.facing});
}

// Construction keeps its existing grid and handlers inside buildPane; decor shares only the shell.
// Contest garden (garden-contest.mjs): `addCopy(row)` adds «Thêm bản» for a bought piece, `submit` puts «Nộp bài dự thi»
// next to «Mua thêm» (pieces released after joining, paid in the contest's gals).
export function setupBuildDecorDock({items,getDecorations,getAssets,getReady,openDecorate,openDefault,openStore,run,showPanel,getState,nothingToBuild=()=>false,getRotations=()=>({}),setDefaultVisible,focusDecor,addCopy=null,submit=null,getOverlaps=null,onResolveOverlaps=null,getTidy=null,openTidy=null}) {
 const root=$('buildDock'),buildPane=el('div',{id:'buildWorkPane',class:'work-dock'});
 const pane=el('div',{id:'decorWorkPane',class:'decor-work-pane',hidden:true});
 const tabs=el('div',{class:'build-decor-tabs',role:'group','aria-label':'Xây dựng và trang trí'});
 let section='build',selected=null,set=null,picked=null;
 // Nothing left to build: the tray opens on «Trang trí», and the other tab is «Bố trí» (owner 26/12/2026).
 const shown=()=>nothingToBuild()?'decor':section;
 const entries=new Map();
 const artKey=row=>row.facing+(getAssets()?.get?.(row.id)?'|art':'');
 function show(next){section=next;refresh();if(next==='decor')entries.get(selected)?.control.scrollIntoView({block:'nearest',inline:'nearest'});}
 const buildTab=button('',()=>nothingToBuild()?showPanel('layout'):show('build'),{id:'buildSectionButton','aria-pressed':'true','aria-controls':'buildWorkPane'});
 const decorTab=button('',()=>show('decor'),{id:'decorSectionButton','aria-pressed':'false','aria-controls':'decorWorkPane'});
 const buildName=el('span');buildTab.append(pixelIcon('build',1),buildName);
 decorTab.append(pixelIcon('scenery',1),el('span',{text:'Trang trí'}));
 tabs.append(buildTab,decorTab);
 const conflictBar=el('div',{class:'decor-conflict-bar',role:'status',hidden:true});
 const conflictText=el('span',{class:'decor-conflict-text'});
 const conflictRelocate=button('Tự dời chỗ trống',()=>{if(onResolveOverlaps&&getReady())act(()=>onResolveOverlaps('relocate'));},{class:'primary decor-conflict-btn'});
 const conflictStash=button('Cất vào kho',()=>{if(onResolveOverlaps&&getReady())act(()=>onResolveOverlaps('stash'));},{class:'decor-conflict-btn'});
 conflictBar.append(conflictText,el('div',{class:'decor-conflict-actions'},[conflictRelocate,conflictStash]));
 const tray=el('div',{id:'ownedDecorTray',class:'item-tray owned-decor-tray',role:'group','aria-label':'Trang trí của con · cuộn ngang'});
 const sets=el('div',{class:'decor-sets',role:'group','aria-label':'Bộ trang trí'});
 const empty=el('p',{class:'decor-dock-empty',text:'Chưa có món trang trí. Ghé cửa hàng để chọn thêm.'});
 const title=el('strong',{id:'decorDockName'}),status=el('span',{id:'decorDockStatus'});
 // A stashed garden default opens the placement bar too, so it can go anywhere, not only back home (owner 06/11/2026).
 const move=(row,from)=>(row.isDefault?openDefault:openDecorate)(row,from);
 const putAway=row=>row.isDefault?setDefaultVisible(row.id,false):run(null,'Đã cất '+row.label+'.',{action:'placeDecoration',...decorPlaceFields(getDecorations(),row.id,null,row.facing)});
 // Owner 26/12/2026: a tapped piece offers «Dời» and «Cất» right beside it; any touch elsewhere closes them. False when it cannot.
 function menu(id,box){
  const row=currentRows().find(r=>r.id===id);
  if(!row?.placed||!box||!getReady())return false;
  $('decorMenu')?.closeMenu();
  const choice=(text,go)=>button(text,()=>{node.closeMenu();if(getReady())go();},{'aria-label':text+' '+row.label});
  const node=el('div',{id:'decorMenu',class:'decor-menu',role:'group','aria-label':row.label},[el('strong',{text:row.label}),choice('Dời',()=>move(row)),choice('Cất',()=>putAway(row))]);
  const away=e=>{if(e.type==='keydown'?e.key==='Escape':!node.contains(e.target))node.closeMenu();},events=['pointerdown','wheel','resize','keydown'];
  node.closeMenu=()=>{node.remove();for(const t of events)removeEventListener(t,away,true);};
  for(const t of events)addEventListener(t,away,true);
  $('gameShell').append(node);
  // Under the piece, else over it, always between the top row and the bar.
  const w=node.offsetWidth,h=node.offsetHeight,bar=$('mainBar').getBoundingClientRect(),floor=(bar.height?bar.top:innerHeight)-8-h;
  node.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,box.left+box.width/2-w/2)))+'px';
  node.style.top=Math.round(box.bottom+6<=floor?box.bottom+6:Math.max(64,Math.min(floor,box.top-h-6)))+'px';
  return true;
 }
 const current=()=>currentRows().find(r=>r.id===selected);
 async function act(fn){
  place.disabled=stash.disabled=copy.disabled=conflictRelocate.disabled=conflictStash.disabled=true;
  try{await fn();}finally{refresh();(place.hidden?stash:place).focus({preventScroll:true});}
 }
 const place=button('',()=>{
  const row=current();
  if(!row||!getReady())return;
  move(row,place);
 },{id:'decorDockPlace',class:'primary'});
 const stash=button('',()=>{
  const row=current();
  if(!row?.placed||!getReady())return;
  act(()=>putAway(row));
 },{id:'decorDockStash','aria-label':'Cất món đang chọn'});
 stash.append(pixelIcon('chest',1),el('span',{text:'Cất'}));
 // The new copy is selected, ready to place (server addCopy answers its id).
 const copy=button('',()=>{
  const row=current();
  if(!row||row.isDefault||!getReady())return;
  act(async()=>{const id=await addCopy(row);if(id){selected=id;picked=decorSetOf(id);section='decor';}});
 },{id:'decorDockCopy','aria-label':'Thêm một bản của món đang chọn',title:'Thêm bản'});
 copy.append(pixelIcon('plus',1),el('span',{text:'Thêm bản'}));copy.hidden=true;
 const detail=el('div',{class:'decor-dock-detail'},[el('div',{class:'decor-dock-copy'},[title,status]),place,stash,copy]);
 const collection=button('',()=>{collection.focus();showPanel('collection');},{id:'decorDockCollection','aria-label':'Mở trang trí của vườn và kỷ vật'});
 collection.append(pixelIcon('scenery',1),el('span',{text:'Vườn & kỷ vật'}));
 const shop=button('',()=>openStore('decoration',shop),{id:'decorDockShop','aria-label':'Mua thêm trang trí'});
 shop.append(pixelIcon('shop',1),el('span',{text:'Mua thêm'}));
 const send=submit&&button('',()=>submit(send),{id:'decorDockSubmit',class:'primary','aria-label':'Nộp bài dự thi'});
 send?.append(pixelIcon('trophy',1),el('span',{text:'Nộp bài'}));
 const tidy=openTidy&&button('',()=>{if(getReady())openTidy();},{id:'decorDockTidy',hidden:true});
 if(tidy)tabs.append(tidy); // the whole garden's button, beside the two halves of the tray
 const footer=el('div',{class:'decor-dock-footer'},[collection,...(send?[shop,send]:[shop])]);
 pane.append(conflictBar,sets,tray,empty,detail,footer);
 root.classList.remove('work-dock');root.classList.add('build-decor-dock');
 root.setAttribute('aria-label','Xây dựng và trang trí');root.replaceChildren(tabs,buildPane,pane);
 function currentRows(){
  const decorations=getDecorations();
  return trayOrder([...ownedDecorChoices(decorations,getAssets()),...(getState?defaultDecorRows(getState(),decorations,getRotations()):[])]);
 }
 // One button per set the garden has pieces of, with their number; a garden with one set needs no buttons.
 function paintSets(rows){
  const counts=new Map();
  for(const r of rows){const id=decorSetOf(r.id);counts.set(id,(counts.get(id)||0)+1);}
  const has=DECOR_SETS.filter(([id])=>counts.has(id));
  set=counts.has(picked)?picked:has[0]?.[0]??null; // until one is picked: the newest festival (the pieces' art lands after the first draw)
  sets.hidden=has.length<2;
  const key=JSON.stringify([set,...counts]);
  if(sets.dataset.key===key)return;
  sets.dataset.key=key;
  const focused=sets.contains(document.activeElement);
  sets.replaceChildren(...has.map(([id,label])=>{
   const chip=button('',()=>{picked=id;refresh();tray.scrollLeft=0;},{'data-decor-set':id,'aria-pressed':String(id===set),'aria-label':`${label} · ${counts.get(id)} món`});
   chip.append(el('span',{text:label}),el('b',{text:String(counts.get(id))}));
   return chip;
  }));
  const on=sets.querySelector('[aria-pressed=true]');
  on?.scrollIntoView({block:'nearest',inline:'nearest'});if(focused)on?.focus({preventScroll:true});
 }
 function refresh(){
  const rows=currentRows(),ids=new Set(rows.map(r=>r.id));
  const section=shown();
  buildPane.hidden=section!=='build';pane.hidden=section!=='decor';
  buildName.textContent=nothingToBuild()?'Bố trí':'Công trình';
  buildTab.setAttribute('aria-pressed',section==='build');decorTab.setAttribute('aria-pressed',section==='decor');
  decorTab.setAttribute('aria-label',`Trang trí · ${rows.length} món`);
  for(const [id,entry] of entries)if(!ids.has(id)){entry.control.remove();entries.delete(id);}
  paintSets(rows);
  const shownRows=rows.filter(r=>decorSetOf(r.id)===set);
  tray.classList.toggle('is-two-rows',shownRows.length>10);
  if(!shownRows.some(r=>r.id===selected))selected=(shownRows.find(r=>!r.placed&&!r.isDefault)||shownRows[0])?.id||null;
  for(const [i,row] of rows.entries()){
   if(!entries.has(row.id)){
    const state=el('span',{class:'decor-choice-state'});
    // Owner 13/11/2026: a piece in the garden → the camera goes to it; a stored one → placing starts at once, mid-screen.
    const control=button('',()=>{selected=row.id;refresh();const now=current();if(!now||!getReady())return;if(now.placed)focusDecor?.(now);else place.click();},{'data-decor-id':row.id,class:'decor-dock-choice'});
    control.append(rowIcon(items,row,getAssets()),el('span',{class:'decor-choice-name',text:row.label}),state);
    entries.set(row.id,{control,state,art:artKey(row)});
   }
   const entry=entries.get(row.id);
   // Earned decor turns in place, and the manifest may land after the tray was drawn (owner 16/11/2026: a tall piece
   // drawn before it shrank to a dot at the frame's foot): swap only the icon so focus/scroll stay put.
   if(entry.art!==artKey(row)){entry.control.firstElementChild.replaceWith(rowIcon(items,row,getAssets()));entry.art=artKey(row);}
   if(tray.children[i]!==entry.control)tray.insertBefore(entry.control,tray.children[i]||null);
   entry.control.hidden=decorSetOf(row.id)!==set;
   entry.control.setAttribute('aria-pressed',row.id===selected);
   entry.control.setAttribute('aria-label',`${row.label} · ${row.placed?'Đang bày':'Đang cất'}`);
   entry.state.textContent=row.placed?'Đang bày':'Đang cất';
  }
  const overlaps=section==='decor'&&getOverlaps?getOverlaps():[];
  conflictBar.hidden=!overlaps.length||!onResolveOverlaps;
  if(!conflictBar.hidden){
   const first=overlaps[0];
   conflictText.textContent=overlaps.length===1?`1 món đang bị đè/vướng (${first.label}: ${first.reason})`:`Phát hiện ${overlaps.length} món bị đè/vướng sau khi sắp xếp hoặc cập nhật (vd: ${first.label}).`;
   conflictRelocate.disabled=conflictStash.disabled=!getReady();
  }
  const op=getTidy?.();
  if(tidy){tidy.hidden=!op;tidy.disabled=!getReady();if(op&&tidy.dataset.op!==op){tidy.dataset.op=op;const text=op==='tidy'?'Bày gọn':'Trả về như cũ';tidy.setAttribute('aria-label',op==='tidy'?'Bày gọn cả vườn, xem trước':'Trả vườn về như cũ, xem trước');tidy.replaceChildren(pixelIcon('scenery',1),el('span',{text}));}}
  const row=rows.find(r=>r.id===selected);
  tray.hidden=!rows.length;empty.hidden=!!rows.length;detail.hidden=!row;
  if(!row)return;
  const ready=getReady();
  title.textContent=row.label;
  status.textContent=row.isDefault?(row.placed?'Đồ của vườn · dời sang ô khác hoặc cất':'Đang cất · chọn chỗ đặt'):(row.placed?'Đang bày trong vườn':'Đang cất · sẵn sàng đặt');
  stash.hidden=!row.placed;stash.disabled=!ready;
  copy.hidden=!addCopy||row.isDefault;copy.disabled=!ready;
  const label=row.placed?'Dời chỗ':'Đặt';
  place.disabled=!ready;
  setAction(place,{icon:'scenery',label,text:label+' '+row.label});
 }
 // Tapping a piece in the garden selects it here, ready to move or stash.
 function select(id){
  section='decor';
  if(currentRows().some(r=>r.id===id)){selected=id;picked=decorSetOf(id);}
  refresh();entries.get(selected)?.control.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 refresh();
 return {buildPane,refresh,select,menu,showBuild:()=>show('build')};
}

import {createPlacementInput} from './placement-input.mjs?v=27.1.18';
import {isDefaultDecorHidden,decorationPlacements,defaultDecorFootprint} from './default-decor.mjs?v=27.1.18';
import {GRID_STEP,spriteGridMetrics,worldToGrid} from './garden-grid.mjs?v=27.1.18';
import {decorFootprint} from './garden-object-metrics.mjs?v=27.1.18';
export {decorFootprint} from './garden-object-metrics.mjs?v=27.1.18';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.18';
import {hdSrcset} from './render-resolution.mjs?v=27.1.18';
import {HD_ART} from './hd-art-all.mjs?v=27.1.18';
import {GARDEN_STAGES,GREENHOUSE_BAY,stageContains,keepsakeAnchorRow} from './garden-growth.mjs?v=27.1.18';
import {el,button} from './ui-utils.mjs?v=27.1.18';
import {iconButton} from './pixel-icons.mjs?v=27.1.18';
import {decorFacingFor,decorFootprintRect,decorLabelFor,decorSpot,snapDecorSpot} from './decor-runtime.mjs?v=27.1.18';
import {KEEPSAKE_ART} from './complete-object-art.mjs?v=27.1.18';
import {earnedDecorArt} from './earned-decor-sprites.mjs?v=27.1.18';
import {keepsakeDisplayPlacements,placementSuggestions} from './decor-placement-geometry.mjs?v=27.1.18';
import {
  HEARTH_GROUND,FEAST_GROUND,SNOWMAN_GROUND,PUMPKIN_ARCH_GROUND,RESERVED_ZONES,reservedZones,zoneRect,
  walksThrough,bayOpen,openLand,groundRect,
  collectSpatialObstacles,evaluateDecorSpot,blockingDecorOnGround,
} from './garden-spatial-registry.mjs?v=27.1.18';
export {HEARTH_GROUND,FEAST_GROUND,SNOWMAN_GROUND,PUMPKIN_ARCH_GROUND,RESERVED_ZONES,reservedZones,zoneRect,walksThrough,groundRect,blockingDecorOnGround,collectSpatialObstacles,evaluateDecorSpot};

const [,[,BAY_R0]]=GREENHOUSE_BAY;

/** The first placed store decoration or moved default standing on this ground, or null. */
export function decorOnGround(rect,decorations,opts={}){
 return blockingDecorOnGround(rect,decorations,opts)[0]?.id??null;
}

/**
 * Why a decoration cannot stand with its front tile at (col, row), or '' when it can.
 * Delegates to the canonical `garden-spatial-registry.mjs` so client placement, conflict audit,
 * and server validation all share the same footprint & reserved-zone rules.
 */
export function decorSpotProblem(col,row,ctx){
 return evaluateDecorSpot(col,row,ctx).reason;
}

/** Every foot spot on opened ground whose footprint fills whole cells (`snap`), and whether the item may stand there. */
export function decorSpotGrid(stage,problemAt,snap=at=>at,decorations=null){
 const list=[];
 if(!stage)return list;
 for(let row=stage.pond?-13.5:bayOpen(decorations)?BAY_R0:-1;row<=stage.bottom;row+=GRID_STEP)for(let col=-5;col<=stage.right;col+=GRID_STEP){
  const [c,r]=snap([col,row]);
  if(c===col&&r===row&&openLand(stage,col,row,decorations))list.push({at:[col,row],ok:!problemAt([col,row])});
 }
 return list;
}

/** Authored spot of a garden default before any move (a turned earned piece stepped onto whole cells). */
export function defaultDecorHome(id,map,stage,rotations={},built=[]){
 if(id==='scene:pond'){const o=map?.objects?.find(o=>o.id==='pond');return o?[o.col,o.row]:null;}
 if(id.startsWith('keepsake:'))return keepsakeDisplayPlacements(stage??GARDEN_STAGES.at(-1),keepsakeAnchorRow).find(p=>p.species===id.slice(9))?.anchor??null;
 return decorationPlacements(map,null,rotations).find(d=>d.id===id)?.at??null;
}

/** Art and ground size of a garden default (pond, earned decoration, keepsake statue) for the placement bar. */
export function defaultDecorItem(id,label,map,built=[]){
 const art=id==='scene:pond'?map?.props?.find(p=>p.id==='pond'):id.startsWith('keepsake:')?KEEPSAKE_ART[id.slice(9)]:earnedDecorArt(id);
 return {...art,id,label,isDefault:true,footprint:defaultDecorFootprint(id)};
}
const nearestFree=(grid,[col,row],reach)=>{
 let best=null,bd=reach;
 for(const g of grid)if(g.ok){const d=Math.hypot(g.at[0]-col,g.at[1]-row);if(d<=bd){bd=d;best=g.at;}}
 return best;
};

/**
 * Đặt trang trí: a small bar over the dock, the garden stays in view. The ground shows where the item
 * fits (green) and where it cannot stand (grey). A tap moves it there — onto the nearest green spot when
 * the tap lands just off one (red with the reason otherwise) — turns it, sliding to the nearest spot
 * the turned piece fits — and «Đặt» confirms both the position and facing.
 */
export function showDecorationPlacement({item,map,assetOf,getState,getStage,getDecorations,onPlace,preview,camera,iso,onClose,setTapHandler,toWorld,getSpot=null,startAt=null,facing=null,getDynamicObstacles=null}){
 for(const old of document.querySelectorAll('.decor-placement,.decor-bar')){try{old.close?.();}catch{}old.remove();}
 const itemLabel=decorLabelFor(item);
 // Garden defaults carry their own ground size; bought pieces use their catalog footprint.
 const footprint=item.footprint??decorFootprint(item.id);
 let selectedFacing=facing??decorFacingFor(getDecorations()??{},item.id);
 const savedSpot=()=>getSpot?getSpot():decorSpot(getDecorations()??{},item.id);
 // Owner 27/10/2026: a piece always covers whole cells. Legacy sockets (row 7.15) and older half-tile saves
 // open on the nearest whole-cell spot; «Đặt» then saves it there.
 const snap=spot=>snapDecorSpot(spot,footprint,selectedFacing);
 // A piece not in the garden starts mid-screen, where the player is looking (owner 13/11/2026); the spot centerAt frames.
 const viewSpot=()=>{const v=document.getElementById('cameraViewport')?.getBoundingClientRect();if(!v?.width||!toWorld)return null;const tall=v.height>v.width,p=toWorld(v.left+v.width*(tall?.5:.46),v.top+v.height*(tall?.4:.43));return p?snap(worldToGrid(p.x,p.y,map)):null;};
 const fromView=savedSpot()?null:viewSpot();
 let at=savedSpot()?snap(savedSpot()):fromView||(startAt&&snap(startAt));
 let pending=false,input,freeCursor=0;
 const evalCtx=()=>({map,stage:getStage?.(),state:getState?.(),decorations:getDecorations()??{},itemId:item.id,facing:selectedFacing,footprint,assetOf,dynamicObstacles:getDynamicObstacles?.()??null});
 const evalAt=spot=>spot?evaluateDecorSpot(spot[0],spot[1],evalCtx()):{ok:true,rect:null,obstacle:null,reason:''};
 const problemAt=spot=>evalAt(spot).reason;
 let grid=[],obstacles=[];
 const regrid=()=>{const c=evalCtx();obstacles=collectSpatialObstacles({...c,skipId:item.id});grid=decorSpotGrid(c.stage,problemAt,snap,c.decorations);freeCursor=0;};
 regrid();
 // A new item starts on the free spot nearest the middle of the opened garden.
 if(at&&problemAt(at)&&!savedSpot())at=nearestFree(grid,at,Infinity)??at;
 if(!at){const stage=getStage?.();at=nearestFree(grid,[Math.min(stage?.right??20,30)/2,Math.min(stage?.bottom??9,24)/2],Infinity);}

 const bar=el('div',{class:'decor-bar',role:'dialog','aria-labelledby':'decorPlaceTitle'});
 const thumb=el('img',{class:'decor-bar-thumb',alt:''});
 const title=el('strong',{id:'decorPlaceTitle',text:itemLabel});
 const where=el('span',{class:'decor-bar-where'});
 const size=el('span',{class:'decor-bar-size'});
 const turn=iconButton('replay','Xoay vật phẩm',rotate,{class:'decor-bar-turn',text:'Xoay'});
 const findSpot=iconButton('scenery','Tìm chỗ trống gần nhất',jumpNextFree,{class:'decor-bar-turn decor-bar-find',text:'Chỗ trống'});
 const apply=button('Đặt',commit,{class:'primary decor-bar-apply'});
 const stash=button('Cất vào kho',()=>save(null),{class:'decor-bar-stash'});
 const hint=el('p',{class:'decor-bar-hint',role:'status'});
 bar.append(
  el('div',{class:'decor-bar-head'},[thumb,el('div',{class:'decor-bar-text'},[title,where,size]),button('×',close,{class:'decor-bar-close','aria-label':'Đóng'})]),
  el('div',{class:'decor-bar-row'},[turn,findSpot,apply]),
  el('div',{class:'decor-bar-foot'},[hint,stash]),
 );

 const sameSpot=(a,b)=>!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];

 function jumpNextFree(){
  if(pending)return;
  const anchor=at||fromView||[12,10];
  let candidates=placementSuggestions(grid,anchor,40).filter(g=>!sameSpot(g.at,at));
  if(!candidates.length&&(!item.isDefault||item.rightFile)){
   selectedFacing=selectedFacing==='right'?'default':'right';
   regrid();
   candidates=placementSuggestions(grid,anchor,40);
  }
  if(!candidates.length){hint.dataset.error='1';hint.textContent='Không còn ô trống vừa kích thước món này ở cả hai góc xoay.';render();return;}
  const pick=candidates[freeCursor%candidates.length];
  freeCursor+=1;
  at=[pick.at[0],pick.at[1]];
  delete hint.dataset.error;
  sync(true);
 }

 function sync(centerCamera){
  if(at&&centerCamera&&camera&&iso){const xy=iso(at[0],at[1]);camera.centerAt(xy[0],xy[1]-50,Math.max(1.2,camera.scale?.()||1.2));}
  const ev=evalAt(at);
  preview({
   itemId:at?item.id:null,at,facing:selectedFacing,blocked:!ev.ok,grid,
   suggestions:placementSuggestions(grid,at,18),
   rect:at?decorFootprintRect(at[0],at[1],footprint,selectedFacing):null,
   obstacles,
   clashRect:ev.obstacle?.rect??null,
   clashLabel:ev.obstacle?.label??null,
  });
  render(ev.reason);
 }

 function render(problem=problemAt(at)){
  const saved=savedSpot(),savedFacing=decorFacingFor(getDecorations()??{},item.id);
  const right=selectedFacing==='right';
  const metrics=spriteGridMetrics(item,footprint,selectedFacing);
  size.textContent=`${metrics.footprint.join('×')} ô`;
  bar.dataset.col=at?.[0]??'';bar.dataset.row=at?.[1]??'';bar.dataset.facing=selectedFacing;bar.dataset.blocked=String(!!problem);input?.refresh();
  const thumbFile=right?(item.rightFile||item.file):item.file;
  thumb.srcset=hdSrcset(thumbFile,HD_ART,runtimeImageUrl);thumb.src=runtimeImageUrl(thumbFile);
  thumb.classList.toggle('is-flipped',right&&!item.rightFile);
  const here=sameSpot(at,saved),sameFacing=selectedFacing===savedFacing;
  // Level-1 land cannot hold a 3×2 piece, and a full garden may have no room left: say so, it stays stored.
  const noRoom=!at&&!grid.some(spot=>spot.ok);
  where.textContent=!at?(noRoom?'Vườn hiện chưa có chỗ vừa món này':'Chạm chỗ trống trên vườn'):here&&sameFacing?'Đang đặt ở đây':here?'Góc mới · nhấn «Đặt»':problem||'Chỗ mới · nhấn «Đặt»';
  turn.disabled=pending;turn.hidden=!!item.isDefault&&!item.rightFile;
  findSpot.disabled=pending||!grid.some(spot=>spot.ok);
  apply.disabled=pending||!at||!!problem||here&&sameFacing;
  apply.textContent=pending?'Đang lưu…':here&&!sameFacing?'Đặt góc này':here?'Đang ở đây':'Đặt';
  stash.hidden=!saved;stash.disabled=pending;
  if(!hint.dataset.error){hint.classList.toggle('is-keyboard',!noRoom);hint.textContent=noRoom?'Món vẫn ở trong kho · thử góc khác, cất bớt đồ hoặc chờ vườn mở rộng':'Ô đỏ: đang có vật/vùng cấm · Chấm xanh: chỗ trống · R: xoay · Enter: đặt';}
 }

 // Turning is always a preview action. Even when the item is standing at its
 // saved spot, the user must confirm the new facing with «Đặt».
 function rotate(){
  selectedFacing=selectedFacing==='right'?'default':'right';
  regrid();
  // New pieces have no saved anchor: keep their suggestion valid even if the
  // nearest free turned spot lies farther away in a crowded garden. Existing
  // pieces retain the small local search; confirmation alone changes a save.
  const isNew=!savedSpot();
  if(at)at=snap(at);
  if(at&&problemAt(at))at=nearestFree(grid,at,isNew?Infinity:2)??at;
  sync(isNew);
 }


 async function save(spot){
  if(pending)return;
  pending=true;delete hint.dataset.error;render();
  try{await onPlace(item.id,spot,selectedFacing);pending=false;regrid();close();}
  catch(e){pending=false;hint.dataset.error='1';hint.textContent=e.message;render();}
 }
 function commit(){if(at&&!problemAt(at))save(at);}

 function close(){
  if(pending)return;
  preview(null);
  setTapHandler?.(null);
  input?.dispose();
  bar.remove();
  document.body.classList.remove('placing-decor');
  onClose?.();
 }

 document.getElementById('gameShell').append(bar);
 document.body.classList.add('placing-decor');
 input=createPlacementInput({map,item,project:iso,toWorld,getAt:()=>at,getFacing:()=>selectedFacing,getPending:()=>pending,rotate,commit,close,snap,moveAt:(spot,kind)=>{
  const next=kind==='tap'&&problemAt(spot)?nearestFree(grid,spot,1)??spot:spot;
  if(at&&at[0]===next[0]&&at[1]===next[1])return;
  at=next;delete hint.dataset.error;sync(false);
 }});
 bar.querySelector('.decor-bar-row').insertBefore(input.tools,apply);
 setTapHandler?.(input.onTap);
 // a mid-screen start is already in view: the camera stays unless the nearest free spot moved it
 sync(!!at&&!sameSpot(at,fromView));
 (apply.disabled?input.tools.firstElementChild:apply).focus?.({preventScroll:true});
}

export function showVisualLayoutModal({getState,getStage,E,layoutSlots,camera,iso,previewLayout,onMoveBuilding,onClose}){
 for(const old of document.querySelectorAll('dialog.decor-placement')){try{old.close();}catch{}old.remove();}
 let kind='plot';
 let selectedBuilding=0;
 let selectedSlot=null;
 let pending=false,input;

 const dialog=el('dialog',{class:'decor-placement visual-layout-modal owl-letter','aria-labelledby':'layoutModalTitle'});
 const heading=el('div',{class:'popover-heading'});
 const kindBar=el('div',{class:'decor-angle-buttons layout-kind-tabs',role:'group','aria-label':'Loại công trình cần đổi chỗ'});
 const buildingRow=el('div',{class:'decor-angle-buttons layout-building-tabs',role:'group','aria-label':'Chọn công trình'});
 const grid=el('div',{class:'decor-slot-grid layout-slot-grid'});
 const notice=el('p',{class:'meta',role:'status'});
 const apply=button('Chọn một nền đất',commit,{class:'primary',disabled:true});

 function close(){
  if(pending)return;
  previewLayout?.(null);
  dialog.close();
  dialog.remove();
  onClose?.();
 }

 heading.append(
  el('h2',{id:'layoutModalTitle',text:'Sắp xếp trực quan trên bản đồ'}),
  iconButton('close','Đóng bảng sắp xếp',close,{class:'gp-close'})
 );

 function slotFitsStage(slot,stage){
  if(!slot||!stage)return true;
  return stageContains(stage,slot.col-0.5,slot.row-0.5)&&stageContains(stage,slot.col+slot.width,slot.row+slot.height);
 }

 function syncPreview(centerCamera=false){
  const s=getState();
  const key=kind==='plot'?'plots':'pens';
  const total=kind==='plot'?12:6;
  const positions=s?.layout?.[key]||Array.from({length:total},(_,i)=>i);
  const currentSlot=positions[selectedBuilding]??selectedBuilding;
  const target=selectedSlot!==null?selectedSlot:currentSlot;
  const slotObj=layoutSlots?.[key]?.[target];
  if(slotObj&&centerCamera&&camera&&iso){
   const xy=iso(slotObj.col+slotObj.width/2,slotObj.row+slotObj.height/2);
   camera.centerAt(xy[0],xy[1]-30,1.35);
  }
  previewLayout?.({kind,index:selectedBuilding,sourceSlot:currentSlot,targetSlot:target});
 }

 function render(){
  const s=getState();
  const stage=getStage?.();
  const key=kind==='plot'?'plots':'pens';
  // Thửa 13–18 (bậc Tận Sức) show only from level 100, like every level above 100.
  const plotTotal=(s?.level||1)>=(E?.TAN_SUC_LEVEL??100)?18:12,total=kind==='plot'?plotTotal:6;
  const builtCount=kind==='plot'?(s?.plots?.length||3):Math.min(6,Math.floor((E?.housingCapacity?.(s)||0)/2)); // «Chuồng mở rộng» stay put (phase 2)
  if(selectedBuilding>=Math.max(1,builtCount))selectedBuilding=0;
  const positions=s?.layout?.[key]||Array.from({length:total},(_,i)=>i);
  const currentSlot=positions[selectedBuilding]??selectedBuilding;
  if(selectedSlot===null)selectedSlot=currentSlot;

  kindBar.replaceChildren(
   button(`Thửa trồng (${s?.plots?.length||3}/${plotTotal})`,()=>{kind='plot';selectedBuilding=0;selectedSlot=null;render();syncPreview(true);},{
    class:'decor-angle-btn'+(kind==='plot'?' is-active':''),
    'aria-pressed':String(kind==='plot'),
    disabled:pending,
   }),
   button(`Chuồng nuôi (${Math.min(6,Math.floor((E?.housingCapacity?.(s)||0)/2))}/6)`,()=>{kind='pen';selectedBuilding=0;selectedSlot=null;render();syncPreview(true);},{
    class:'decor-angle-btn'+(kind==='pen'?' is-active':''),
    'aria-pressed':String(kind==='pen'),
    disabled:pending||builtCount===0&&kind==='pen',
   })
  );

  buildingRow.replaceChildren();
  if(builtCount<=0){
   buildingRow.append(el('small',{class:'meta',text:'Chưa có chuồng nuôi nào được xây. Hãy mở chuồng ở mục Xây trước.'}));
  }else{
   for(let i=0;i<builtCount;i+=1){
    const name=(kind==='plot'?'Thửa ':'Chuồng ')+(i+1);
    buildingRow.append(button(`${name} (Nền ${(positions[i]??i)+1})`,()=>{
     selectedBuilding=i;
     selectedSlot=positions[i]??i;
     syncPreview(true);
     render();
    },{
     class:'decor-angle-btn'+(selectedBuilding===i?' is-active':''),
     'aria-pressed':String(selectedBuilding===i),
     disabled:pending,
    }));
   }
  }

  grid.replaceChildren();
  for(let slotIdx=0;slotIdx<total;slotIdx+=1){
   const slotObj=layoutSlots?.[key]?.[slotIdx];
   const available=slotFitsStage(slotObj,stage);
   const requiredLv=GARDEN_STAGES.find(st=>slotFitsStage(slotObj,st))?.level||1;
   const occupantIdx=positions.indexOf(slotIdx);
   const occupantBuilt=occupantIdx>=0&&occupantIdx<builtCount;
   const occupantName=occupantBuilt?((kind==='plot'?'Thửa ':'Chuồng ')+(occupantIdx+1)):'Nền trống';
   const b=button('',()=>{
    selectedSlot=slotIdx;
    syncPreview(true);
    render();
   },{
    'aria-pressed':String(selectedSlot===slotIdx),
    disabled:pending||!available||builtCount<=0,
    'data-layout-slot':String(slotIdx),
   });
   b.append(
    el('b',{text:'Nền '+(slotIdx+1)}),
    el('span',{text:available?occupantName:`Mở cấp ${requiredLv}`}),
    el('small',{text:!available?`Khu đất chương sau`:slotIdx===currentSlot?'Vị trí hiện tại':occupantBuilt?'Đổi chỗ':'Chuyển tới nền này'})
   );
   grid.append(b);
  }

  const unchanged=selectedSlot===null||selectedSlot===currentSlot||builtCount<=0;
  const activeName=(kind==='plot'?'Thửa ':'Chuồng ')+(selectedBuilding+1);
  apply.disabled=pending||unchanged;
  apply.textContent=pending
   ?'Đang chuyển…'
   :builtCount<=0
    ?'Chưa có công trình để chuyển'
    :unchanged
     ?`${activeName} đang ở Nền ${currentSlot+1}`
     :`Chuyển ${activeName} → Nền ${selectedSlot+1}`;
 }

 async function commit(){
  if(pending||selectedSlot===null)return;
  const activeName=(kind==='plot'?'Thửa ':'Chuồng ')+(selectedBuilding+1);
  pending=true;
  render();
  try{
   await onMoveBuilding(kind,selectedBuilding,selectedSlot,`${activeName} đã chuyển sang Nền ${selectedSlot+1}.`);
   pending=false;
   syncPreview(false);
   render();
  }catch(e){
   notice.textContent=e.message;
   pending=false;
   render();
  }
 }

 dialog.append(
  heading,
  kindBar,
  buildingRow,
  grid,
  notice,
  apply
 );
 document.getElementById('gameShell').append(dialog);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 render();
 syncPreview(false);
 dialog.showModal();
}


import {previewable} from "./art-preview.mjs?v=27.1.26";
import {defaultDecorToggle,renderGardenDefaults} from './default-decor-ui.mjs?v=27.1.26';
import {edgeStepText} from './garden-orchard-ui.mjs?v=27.1.26';
import {renderGardenSettings} from './garden-settings-ui.mjs?v=27.1.26';
import {GARDEN_STAGES,gardenStage,stageContains} from "./garden-growth.mjs?v=27.1.26";
import {DECOR_SLOTS,decorFacingFor,decorLabelFor} from "./decor-runtime.mjs?v=27.1.26";
import {$,el,button,icon,num,duration,hours,levelName,realHours,timer,visualItemIcon,stageVisualIcon,levelUnlockVisual,FEED_CREATURE_MAP,itemDisplayName} from "./ui-utils.mjs?v=27.1.26";
import {renderAlmanacSection,renderPostcardSection} from "./garden-postcard.mjs?v=27.1.26";
import {renderTourSection} from "./garden-tour.mjs?v=27.1.26";
import {renderAchievementsSection} from "./garden-achievements.mjs?v=27.1.26";
import {renderEventsAndTasksSection,evaluateCreatureAffinity,renderGuestbookSection} from "./garden-events.mjs?v=27.1.26";
import {renderSceneryPicker,navIcon} from "./v24-visuals.mjs?v=27.1.26";
import {costChips,pixelIcon,iconButton,lockBadge,tanSucMark} from "./pixel-icons.mjs?v=27.1.26";
import {STORE_BUILDING_LEVEL,storableBuildings,storedSet} from "./stored-buildings.mjs?v=27.1.26";
import {CREATURE_HOMES_LEVEL} from "./creature-homes.mjs?v=27.1.26";
import {craftBuyUnitPrice} from "./work-trays.mjs?v=27.1.26";
import {runtimeImageUrl} from "./runtime-image-url.mjs?v=27.1.26";
export function createPanels(ctx){
 const {E,items,labels,getState,run,notify,selectCrop,selectCreature,focusPlot,getSelection,getSession,switchSession,exportSave,exportPlaytest,tickTimers}=ctx,{DB}=E;
 const panel=$("panel"),body=$("panelBody"),shade=$("popoverShade");
 let active=null,previousFocus=null,profileTab="achievements",postcardNode=null,recipeFilter="all",batches=1,armedBuyCraftKey="",armedBuyCraftTimer=null,roadStart=1,roadFilter="all",invFilter="all",confirmUproot=false,confirmStoreAll=false,buildTab="build";
 const names={roadmap:"Lộ trình",profile:"Hồ sơ người giữ vườn",tour:"Thăm vườn",events:"Lễ hội",scenery:"Khung cảnh",settings:"Cài đặt",plots:"Thửa đất",crops:"Hạt giống",creatures:"Sinh vật",craft:"Chế biến",build:"Xây dựng",inventory:"Kho",layout:"Bố trí",collection:"Trang trí",guide:"Sổ tay bác Hagrid"};
 const label=id=>labels[id]||id,now=()=>E.nowFor(getState(),Date.now()),paragraph=(text,cls="")=>el("p",{text,class:cls}),actions=(...children)=>el("div",{class:"actions"},children),toolbar=(...children)=>el("div",{class:"panel-toolbar"},children),keepsake=(px,text,label,fn)=>{const b=button("",fn,{"aria-label":label,title:label});b.append(pixelIcon(px,2),el("span",{text}));return b;},grid=()=>el("div",{class:"cards"});
 const detail=text=>el("details",{class:"v24-detail"},[el("summary",{text:"Chi tiết"}),paragraph(text)]);
 const navButton=(name,text,fn,attrs={})=>{const b=button(text,fn,attrs);b.prepend(navIcon(name));return b;};
 // Crop icons + have/need and a coin with the Galleons price; the sentence goes to aria-label.
 function priceRow(s,entry,wallet){const costs=Object.entries(entry.cropCost).map(([id,need])=>({id,need,have:s.inventory[id]||0}));const text=[...costs.map(c=>label(c.id)+" "+num(c.have)+"/"+num(c.need)),...(entry.galleons?[num(entry.galleons)+" Galleons"]:[])].join(", ")||"Miễn phí";return el("div",{class:"cost-row",role:"group","aria-label":"Giá: "+text,title:text},costChips(items,costs,entry.galleons,wallet<entry.galleons));}
 const canPay=(s,entry,wallet)=>wallet>=entry.galleons&&Object.entries(entry.cropCost).every(([id,n])=>(s.inventory[id]||0)>=n);
 function card(title,subtitle,id,opts={}){const c=el("article",{class:"card"}),h=el("div",{class:"card-head"});if(id)h.append(visualItemIcon(items,id,{size:52,...opts}));h.append(el("div",{class:"card-head-copy"},[el("strong",{text:title}),el("small",{text:subtitle})]));c.append(h);return c;}
 // «Nhận» hides until it can be pressed (game-panels.css .wait-hide); a grey «Nhận» beside a countdown read as broken.
 function readyButton(text,at,fn){return button(text,fn,{"data-ready-button":at,disabled:at>now(),class:"primary wait-hide"});}
 // Level-500 roadmap §9, with a wallet: a running craft takes a nước phép (a quarter off), a building a Nước suối thần (done now).
 function speedButton(kind,command,readyAt){
  const n=ctx.getSupplies?.()?.[kind]||0;
  if(!getSession().connected||readyAt<=now()||(kind==="spring"&&getState().level<30&&n<1))return [];
  const [label,done]=kind==="boost"?["Nước phép","Đã tưới nước phép: nhanh hơn 1/4."]:["Suối thần","Nước suối thần: công trình xây xong ngay."];
  // One bottle per press; «Suối thần ×130» read as its price (owner 17/11/2026: «khó hiểu ko biết nên làm gì»).
  const [go,effect]=kind==="spring"?["Xong ngay","xây xong ngay"]:["Nhanh","nhanh hơn 1/4"];
  return [button(n<1?"Hết "+label:`${go} · 1 ${label}`,()=>run(null,done,command),{disabled:n<1,"data-speed-button":kind,class:kind==="spring"?"primary":"",title:`Dùng 1 ${label} (còn ${num(n)}): ${effect}`,"aria-label":`${go}, dùng 1 ${label}, còn ${num(n)}`})];
 }
 // Thành tựu, Sổ tay, Lưu bút and Bưu thiếp are tabs of one Hồ sơ panel; their old names still open their tab.
 const PROFILE_TABS=[["achievements","Thành tựu"],["almanac","Sổ tay"],["guestbook","Lưu bút"],["postcard","Bưu thiếp"]],TAB_ICONS={achievements:"trophy",almanac:"book",guestbook:"quill",postcard:"scenery"};
 function show(name,opts=null){
  if(PROFILE_TABS.some(([id])=>id===name)){if(profileTab!==name)postcardNode=null;profileTab=name;name="profile";}
  if(BUILD_TABS.some(([id])=>id===name)){buildTab=name;name="build";}
  if(name==="affinity")name="creatures"; // the bond list is part of «Sinh vật» now
  if(name==="craft"&&opts&&typeof opts==="object"&&opts.filter)recipeFilter=opts.filter;
  for(const d of document.querySelectorAll("dialog.decor-placement,dialog.store-overlay")){try{d.close();}catch{}d.remove();}
  if(!active)previousFocus=document.activeElement;
  active=name;panel.dataset.view=name;confirmUproot=false;
  if(name==="roadmap"){const lv=getState().level||1;roadStart=Math.floor(((lv>=E.TAN_SUC_LEVEL?Math.max(lv,E.TAN_SUC_LEVEL+1):lv)-1)/20)*20+1;}
  panel.hidden=false;shade.hidden=false;$("panelTitle").textContent=names[name];render();panel.scrollTop=0;$("closePanel").focus();
 }
 function close(){postcardNode=null;panel.hidden=true;shade.hidden=true;active=null;previousFocus?.focus();}
 function refresh(){if(!active)return;const scroll=panel.scrollTop;render();panel.scrollTop=scroll;}
 function renderChainNav(){
  if(active==="creatures"||active==="craft"){
   const tabs=[["creatures","Sinh vật"],["craft","Chế biến"]];
   const itemsRow=tabs.map(([id,text])=>button(text,()=>{
    if(id==="craft"&&active!=="craft"&&recipeFilter==="feed")recipeFilter="all";
    show(id);
   },{role:"tab",class:"panel-chain-tab","aria-selected":String(active===id)}));
   if(ctx.canArrangeHomes?.())itemsRow.push(button("Sắp chuồng",()=>ctx.openCreatureHomes?.(),{class:"panel-chain-tab is-action"}));
   return el("nav",{class:"panel-chain-nav",role:"tablist","aria-label":"Chuỗi chăm sóc sinh vật"},itemsRow);
  }
  if(active==="plots"||active==="build"){
   const s=getState();
   const open=DB.expansions.filter(e=>!s.built.includes(e.id)&&e.level<=s.level).length;
   const cur=active==="plots"?"plots":buildTab;
   const tabs=[["plots","Thửa đất"],["build","Xây"],["layout","Bố trí"],["collection","Trang trí"]];
   const itemsRow=tabs.map(([id,text])=>{
    const b=button(text,()=>{if(cur===id)return;show(id);},{role:"tab",id:id==="plots"?"gardenTab-plots":"buildTab-"+id,class:"panel-chain-tab","aria-selected":String(cur===id)});
    if(id==="build"&&open)b.append(el("b",{class:"panel-chain-badge",text:String(open)}));
    return b;
   });
   return el("nav",{class:"panel-chain-nav",role:"tablist","aria-label":"Chuỗi khu vườn & xây dựng"},itemsRow);
  }
  return null;
 }
 function render(){body.replaceChildren();const nav=renderChainNav();if(nav)body.append(nav);views[active]?.();tickTimers();}
 $("closePanel").onclick=close;shade.onclick=close;document.addEventListener("keydown",e=>{if(!active)return;if(e.key==="Escape"){e.preventDefault();close();}else if(e.key==="Tab"){const focus=[...panel.querySelectorAll("button:not(:disabled),select,input,a[href],summary")].filter(e=>!e.hidden&&e.getClientRects().length&&![...panel.querySelectorAll("details:not([open])")].some(d=>d.contains(e)&&e!==d.querySelector("summary")));if(!focus.length)return;const first=focus[0],last=focus.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});

 function spatialStagesVisual(s){
  const current=ctx.getGardenStage?.()??gardenStage(s);
  const section=el("section",{class:"journey-stages-section"});
  const stageGrid=el("div",{class:"journey-stages-grid"});
  for(const stage of GARDEN_STAGES){
   const unlocked=s.level>=stage.level;
   const isCurrent=stage.id===current.id;
   const stCard=el("article",{class:`journey-stage-card gp-tile${isCurrent?" is-current":unlocked?" is-unlocked":" is-locked"}`,title:stage.description},[
    el("div",{class:"gp-tile-art"},[stageVisualIcon(stage.id,items,48),unlocked?null:lockBadge(stage.level)]),
    el("small",{class:"journey-stage-badge",text:`Chương ${stage.id}`}),
    el("strong",{class:"gp-tile-name",text:stage.name}),
    isCurrent?el("span",{class:"gp-state is-on",text:"Đang ở đây"}):null,
   ]);
   stageGrid.append(stCard);
  }
  section.append(stageGrid);
  return section;
 }

 const BUILD_TABS=[["build","Xây"],["layout","Bố trí"],["collection","Trang trí"]];
 const views={
  roadmap(){
   const s=getState(),info=E.levelInfo(s),current=ctx.getGardenStage?.()??gardenStage(s);
   const unlockedCrops=DB.crops.filter(c=>c.level<=s.level).length;
   const unlockedAnimals=DB.animals.filter(a=>a.level<=s.level).length;
   const pct=s.level>=E.MAX_LEVEL?100:Math.min(100,Math.round((info.xpInLevel/Math.max(1,info.xpToNext))*100));

   const hero=el("section",{class:"journey-hero-card"},[
    el("div",{class:"journey-hero-main"},[
     el("span",{class:"gp-level-badge is-big"+(s.level>E.TAN_SUC_LEVEL?" is-tan-suc":""),"aria-label":E.levelLabel(s.level)},[s.level>E.TAN_SUC_LEVEL?el("b",{},tanSucMark(s.level-E.TAN_SUC_LEVEL)):el("b",{text:String(s.level)})]),
     el("div",{class:"journey-hero-copy"},[
      el("small",{class:"journey-kicker",text:`CHƯƠNG ${current.id}/${GARDEN_STAGES.length}`}),
      el("h3",{text:s.level>=100?"Đại khu vườn":current.name}),
      el("p",{text:s.level>=E.MAX_LEVEL?`${num(s.xp)} XP · Hoàn tất`:`${num(info.xpInLevel)} / ${num(info.xpToNext)} XP`}),
      el("div",{class:"journey-xp-bar"},[el("span",{style:`width:${pct}%`})]),
     ]),
    ]),
    el("div",{class:"journey-hero-stats"},[
     ...[["plot",`${s.plots.length}/${E.plotLimit(s)}`,"Thửa đất"],["seed",`${unlockedCrops}/${DB.crops.length}`,"Giống cây"],["pen",`${unlockedAnimals}/${DB.animals.length}`,"Sinh vật"]].map(([px,n,t])=>el("div",{class:"journey-stat-pill",title:t,"aria-label":t+" "+n},[pixelIcon(px,1),el("b",{text:n})])),
     iconButton("chest","Bộ sưu tập",()=>show("collection")),
    ]),
   ]);
   body.append(hero,spatialStagesVisual(s));

   const filterWrap=el("div",{class:"journey-controls-bar"});
   const rangeBar=el("div",{class:"journey-range-tabs",role:"group","aria-label":"Chặng cấp độ"});
   // Levels above 100 stay hidden until the garden reaches 100; then one tab holds the current twenty of bậc Tận Sức.
   const T=E.TAN_SUC_LEVEL,visibleMax=s.level>=T?E.MAX_LEVEL:T,tanSucStart=Math.floor((Math.max(s.level,T+1)-1)/20)*20+1;
   const marks=E.roadmapMarks(s.level); // Season 2 §7: past 500, the 100-level marks instead of a 20-level tab
   for(const start of [1,21,41,61,81,...(s.level>=T?[tanSucStart]:[])]){
    const tan=start>T,from=tan&&marks?marks[0]:start,end=tan&&marks?marks.at(-1):Math.min(start+19,visibleMax);
    const hasCurrent=s.level>=from&&s.level<=end;
    const rangeButton=(button(tan?`${from-T}–${end-T}`:`${start}–${end}`,()=>{roadStart=start;refresh();},{"aria-pressed":String(roadStart===start||tan&&roadStart>T),"aria-label":tan?`Bậc Tận Sức ${from-T}–${end-T}`:`Cấp ${start}–${end}`,class:"journey-tab-btn"+(hasCurrent?" has-current":"")}));
    if(tan)rangeButton.prepend(pixelIcon("tansuc",1));
    rangeBar.append(rangeButton);
   }
   const catBar=el("div",{class:"journey-cat-tabs",role:"group","aria-label":"Lọc loại mở khóa"});
   for(const [id,name,px] of [["all","Tất cả","more"],["cat-crop","Cây trồng","sow"],["cat-creature","Sinh vật","pen"],["cat-build","Công trình","build"],["cat-craft","Chế biến","craft"],["cat-decor","Cảnh quan","scenery"]]){
    const b=button("",()=>{roadFilter=id;refresh();},{"aria-pressed":String(roadFilter===id),"aria-label":name,title:name,class:"journey-cat-btn gp-tab"});b.append(pixelIcon(px,2),el("span",{text:name}));catBar.append(b);
   }
   filterWrap.append(rangeBar,catBar);
   body.append(filterWrap);

   if(roadStart>T)roadStart=tanSucStart;
   const slice=roadFilter!=="all"?DB.levels.slice(0,visibleMax):marks&&roadStart>T?marks.map(E.levelRow):DB.levels.slice(roadStart-1,Math.min(roadStart+19,visibleMax));
   const list=el("ol",{class:"roadmap journey-milestone-grid"});
   for(const l of slice){
    const infoVis=levelUnlockVisual(l,DB,items,48);
    if(roadFilter!=="all"&&infoVis.categoryClass!==roadFilter)continue;
    const isCurrent=l.level===s.level,isDone=l.level<s.level;
    const stateClass=isCurrent?"current is-current":isDone?"is-unlocked":"is-locked";
    const li=el("li",{class:`journey-card ${stateClass} ${infoVis.categoryClass}`},[
     el("div",{class:"journey-card-art"},[
      infoVis.visual,
      isDone||isCurrent?el("span",{class:"badge journey-level-badge"},l.level>T?tanSucMark(l.level-T):String(l.level)):lockBadge(l.level,l.level>T?l.level-T:0),
     ]),
     el("div",{class:"journey-card-body"},[
      el("div",{class:"journey-card-tags"},[
       infoVis.categoryClass==="cat-tan-suc"?null:el("span",{class:`journey-cat-pill ${infoVis.categoryClass}`,text:infoVis.category}),
       el("small",{class:"journey-xp-tag",text:`${num(l.totalXP)} XP`}),
      ]),
      el("strong",{class:"journey-unlock-title"},l.unlock.split(/★(\d+)/).flatMap((p,i)=>i%2?tanSucMark(p):p?[p]:[])),
      el("small",{class:"journey-unlock-meta",text:infoVis.meta}),
     ]),
    ]);
    list.append(li);
   }
   body.append(list);
  },

  crops(){
   const s=getState(),g=grid();
   body.append(paragraph("3 ô/hàng · tối đa 3 loại/thửa"+(getSession().connected?" · 1 hạt + 1 nước/ô":" · gieo miễn phí")));
   for(const c of DB.crops.filter(c=>c.level<=s.level)){
    const locked=c.level>s.level,k=card(c.label,"Cấp "+c.level+" · "+c.rarity+" · "+hours(realHours(c,s.level)),c.id);
    k.classList.toggle("locked",locked);
    k.append(detail(c.use),paragraph("Gieo "+c.plantXP+" + gặt "+c.harvestXP+" XP/ô · Kho "+(s.inventory[c.id]||0)),button(locked?"Mở ở cấp "+c.level:"Chọn",()=>{selectCrop(c.id);close();},{disabled:locked,class:"primary"}));
    g.append(k);
   }
   body.append(g);
  },

  plots(){
   const s=getState(),sel=getSelection(),t=now(),stored=storedSet(ctx.getDecorations?.());
   const visible=s.plots.map((p,i)=>({p,i})).filter(({i})=>!stored.has("plot_"+(i+1)));
   const storedCount=s.plots.length-visible.length;
   let totalPlanted=0,totalReady=0;
   const rows=visible.map(({p,i})=>{
    const slots=p.slots||[];
    let n=0,ready=0,dead=0;
    const kinds=new Set();
    const cells=Array.from({length:9},(_,ci)=>{
     const e=slots[ci];
     if(!e)return "empty";
     n+=1;kinds.add(e.species);
     if(e.wilted||e.dead){dead+=1;return "dead";}
     if(E.growth(e,t).mature){ready+=1;return "ready";}
     return "growing";
    });
    totalPlanted+=n;totalReady+=ready;
    return {p,i,n,ready,dead,kinds:kinds.size,cells};
   });

   const kpis=el("div",{class:"plots-kpi-grid"},[
    el("div",{class:"plots-kpi"},[
     el("small",{text:"Thửa ngoài vườn"}),
     el("strong",{text:`${visible.length}${storedCount?` (+${storedCount} cất)`:""}`}),
    ]),
    el("div",{class:"plots-kpi is-planted"},[
     el("small",{text:"Đang trồng"}),
     el("strong",{text:`${totalPlanted}/${visible.length*9} ô`}),
    ]),
    el("div",{class:`plots-kpi is-ready${totalReady>0?" has-ready":""}`},[
     el("small",{text:"Cây chín"}),
     el("strong",{text:`${totalReady} cây`}),
    ]),
   ]);

   const bar=el("div",{class:"plots-toolbar"},[
    button(totalReady>0?`Gặt tất cả (${totalReady})`:"Gặt tất cả",()=>run(x=>E.harvest(x,null,null,Date.now()),"Đã gặt cây chín.",{action:"harvest"}),{class:`plots-tool-btn${totalReady>0?" primary":""}`,disabled:totalReady<1}),
   ]);

   const g=el("ul",{class:"plot-list"});
   for(const r of rows){
    const canReplant=r.p.patterns.length>0;
    const needReplant=canReplant&&r.n<9;
    const isSel=r.i===sel.selectedPlot;
    const statusText=r.ready>0?`Chín ${r.ready}`:r.dead>0?`Héo ${r.dead}`:r.n>0?`Lớn ${r.n}/9`:"Trống";
    const statusTone=r.ready>0?"is-ready":r.dead>0?"is-dead":r.n>0?"is-growing":"is-empty";
    const subText=r.n===0
     ?(canReplant?"Sẵn mẫu gieo lại":"Chưa có mẫu gieo")
     :`${r.n}/9 ô · ${r.kinds}/3 loại${r.ready>0?` · ${r.ready} chín`:""}`;
    g.append(el("li",{class:`plot-row${r.ready>0?" is-ready":r.n===0?" is-empty":""}${isSel?" is-selected":""}`},[
     el("div",{class:"plot-mini-grid","aria-hidden":"true"},r.cells.map(st=>el("i",{class:`is-${st}`}))),
     el("div",{class:"plot-row-copy"},[
      el("div",{class:"plot-row-head"},[
       el("strong",{text:"Thửa "+(r.i+1)}),
       el("span",{class:`plot-status-pill ${statusTone}`,text:statusText}),
       ...(isSel?[el("span",{class:"plot-sel-pill",text:"Đang chọn"})]:[]),
      ]),
      el("small",{text:subText}),
     ]),
     button("Đến",()=>{focusPlot(r.i);close();},{class:"plot-go-btn","aria-label":"Đến thửa "+(r.i+1)}),
     button(canReplant?"Gieo lại":"Chưa mẫu",()=>run(x=>E.replant(x,r.i,Date.now()),"Đã gieo lại hàng còn trống.",{action:"replant",plotIndex:r.i}),{class:`plot-act-btn${needReplant?" primary":""}`,disabled:!canReplant,title:!canReplant?"Chưa có hàng đã gieo để gieo lại":"Gieo lại"}),
    ]));
   }

   const selected=s.plots[sel.selectedPlot],filled=sel.cells.some(i=>selected?.slots?.[i]);
   const uproot=el("section",{class:"plots-uproot-card"},[
    el("div",{class:"plots-uproot-copy"},[
     el("strong",{text:`Dọn hàng · Thửa ${sel.selectedPlot+1}`}),
     el("small",{text:"Không hoàn hạt/XP · giữ thời điểm chín cũ."}),
    ]),
    button(!filled?"Hàng trống":confirmUproot?`Xác nhận nhổ (${sel.cells.length} ô)`:"Nhổ hàng",()=>{if(!confirmUproot){confirmUproot=true;refresh();return;}run(x=>E.uproot(x,sel.selectedPlot,sel.cells,Date.now()),"Đã nhổ hàng. Đất chờ tới thời điểm chín cũ.",{action:"uproot",plotIndex:sel.selectedPlot,cells:sel.cells});confirmUproot=false;},{disabled:!filled,class:"plots-uproot-btn"+(confirmUproot?" is-armed":""),title:!filled?"Hàng đang chọn chưa có cây":"Nhổ hàng đang chọn"}),
   ]);

   body.append(kpis,bar,g,uproot);
  },

  // Owner 25/12/2026 «gom chức năng, bỏ trùng lặp»: one herd list. Four herd-wide buttons in a fixed place, then one tile a
  // creature (portrait, name, bond, meal) that opens «Chăm bé», where everything about that one creature is.
  creatures(){
   const s=getState(),facings=ctx.getCreatureFacings?.()??{};
   if(s.level<DB.animals[0].level){body.append(paragraph("Mở ở cấp 10 · xây Chuồng 1","empty"));return;}
   const penOwned=s.creatures.filter(c=>!E.POND_SPECIES?.has(c.species)&&!E.GROVE_SPECIES?.has(c.species)).length;
   const pondOwned=s.creatures.filter(c=>E.POND_SPECIES?.has(c.species)).length;
   const pondCap=E.pondCapacity?E.pondCapacity(s.built):0,t=now();
   const bonds=evaluateCreatureAffinity(s),stock=a=>s.inventory[a.feed]||0;
   const meals=s.creatures.filter(c=>c.meal),hungry=s.creatures.filter(c=>!c.meal&&stock(E.CREATURE[c.species])>=E.CREATURE[c.species].mealPortions).length;
   const pets=bonds.entries.reduce((n,e)=>n+(e.petsLeftToday||0),0);
   const act=(art,text,n,fn,attrs={})=>{const b=button("",fn,{class:"herd-act",disabled:!n,"aria-label":text+(n?" · "+n:""),...attrs});b.append(pixelIcon(art,2),el("span",{text}),...(n?[el("b",{text:num(n)})]:[]));return b;};
   body.append(el("p",{class:"herd-count",text:`Chuồng ${penOwned}/${E.housingCapacity(s)}${pondCap?` · Hồ ${pondOwned}/${pondCap}`:""} · Gắn kết ${num(bonds.totalAffinityLevels)}`}),
    el("div",{class:"herd-acts",role:"group","aria-label":"Cả đàn"},[
     act("check","Nhận bữa",meals.filter(c=>c.meal.readyAt<=t).length,()=>run(x=>E.claimAnimals(x,null,Date.now()),"Đã nhận các bữa hoàn tất.",{action:"claimAnimals"}),meals.length?{"data-ready-button":Math.min(...meals.map(c=>c.meal.readyAt))}:{}),
     act("feed","Cho ăn",hungry,()=>run(x=>E.feed(x,null,Date.now()),"Đã cho các con đủ khẩu phần ăn.",{action:"feed"})),
     act("heart","Vuốt ve",pets,async()=>{await ctx.onPetHerd?.();refresh();}),
     act("chest","Nhận quà",bonds.claimableCount,async()=>{await ctx.onClaimAffinityGift?.("all");refresh();}),
    ]));
   const art=a=>visualItemIcon(items,a.id,{size:40,facing:facings[a.id]});
   body.append(el("div",{class:"herd-grid"},DB.animals.filter(a=>s.creatures.some(c=>c.species===a.id)).map(a=>{
    const c=s.creatures.find(e=>e.species===a.id),bond=bonds.bySpeciesMap.get(a.id),gift=bond?.claimableGifts.length>0;
    const cell=button("",()=>ctx.openCreature?.(a.id),{class:"herd-cell"+(gift?" is-gift":""),"data-species":a.id,"aria-label":`${a.label} · gắn kết cấp ${bond?.level||1}${gift?" · có quà":""}`});
    const heart=el("span",{class:"herd-bond"},[pixelIcon("heart",1),el("b",{text:String(bond?.level||1)})]);
    const meal=c.meal?timer(c.meal.readyAt,""):el("span",{class:"meta is-hungry",text:"Đói"});
    if(c.meal){meal.textContent=c.meal.readyAt<=t?"Sẵn sàng nhận":duration(c.meal.readyAt-t);meal.classList.toggle("ready-text",c.meal.readyAt<=t);}
    cell.append(art(a),el("span",{class:"herd-copy"},[el("strong",{text:a.label}),el("span",{class:"herd-line"},[heart,meal]),
     el("i",{class:"herd-bar"},[el("i",{style:`width:${bond?.isMax?100:Math.min(100,Math.round((bond?.xp||0)/Math.max(1,bond?.nextMinXp||1)*100))}%`})])]),...(gift?[pixelIcon("chest",1)]:[]));
    return cell;
   })));
   const waiting=DB.animals.filter(a=>a.level<=s.level&&!s.creatures.some(c=>c.species===a.id));
   if(!waiting.length)return;
   body.append(el("h3",{class:"herd-title",text:"Đón thêm"}),el("div",{class:"creature-grid"},waiting.map(a=>{
    const isPond=Boolean(E.POND_SPECIES?.has(a.id)),need=a.id==="puffskein"?0:a.mealPortions*3,have=stock(a);
    const blocked=a.needs&&!(s.built||[]).includes(a.needs)?"Cần xây Hồ rong":E.GROVE_SPECIES?.has(a.id)?"":isPond?pondOwned>=pondCap&&"Cần đào ao":penOwned>=E.housingCapacity(s)&&"Chuồng đã đầy";
    return el("article",{class:"creature-cell"},[art(a),el("div",{class:"creature-cell-copy"},[el("strong",{text:a.label}),el("small",{text:blocked||`Thức ăn ${num(have)}/${need}`})]),
     button("Đón về",()=>run(x=>E.adopt(x,a.id,Date.now()),a.label+" đã về vườn.",{action:"adopt",species:a.id}),{disabled:Boolean(blocked)||have<need,class:"primary"})]);
   })));
  },

  // Owner 17/11/2026 «làm lại»: one compact filter row; each recipe or running batch is one flat cell on one grid —
  // art | name / → output | action, ingredient chips under the name.
  craft(){
   const s=getState(),select=el("select",{"aria-label":"Lọc công thức",onchange:e=>{recipeFilter=e.target.value;refresh();}});
   if(recipeFilter.startsWith("in:"))select.append(el("option",{value:recipeFilter,text:"Dùng "+label(recipeFilter.slice(3))}));
   for(const[id,name]of [["all","Tất cả"],["open","Đã mở"],["knit","Giỏ đan (Vớ & Nón)"],["feed","Khẩu phần"],["insects","Côn trùng"],["fish","Cá nhỏ"],...DB.animals.filter(a=>a.level<=s.level).map(a=>[a.feed,a.label])])select.append(el("option",{value:id,text:name}));
   select.value=recipeFilter;
   const qty=el("select",{"aria-label":"Số mẻ",onchange:e=>{batches=Number(e.target.value);refresh();}});
   for(const n of[1,2,3,5,10])qty.append(el("option",{value:n,text:n+" mẻ"}));
   qty.value=batches;
   const t=now(),claim=()=>run(x=>E.claimCraft(x,Date.now()),"Đã nhận thành phẩm.",{action:"claimCraft"});
   body.append(el("div",{class:"craft-bar"},[select,qty,button("Nhận tất cả",claim,{"data-ready-button":Math.min(...s.jobs.map(j=>j.readyAt)),disabled:!s.jobs.some(j=>j.readyAt<=t)})]));
   const list=el("div",{class:"craft-list"});
   const row=(r,count,action,need=[])=>el("article",{class:"craft-row"+(need.length?"":" is-job")},[
    visualItemIcon(items,`recipe_${r.id}`,{size:48}),
    el("div",{class:"craft-copy"},[el("strong",{text:r.label}),el("span",{class:"craft-out"},["→ ",el("b",{text:"×"+num(count)})," "+itemDisplayName(r.output,label(r.output))])]),
    el("div",{class:"craft-act"},action),
    need.length?el("div",{class:"craft-need"},need):null,
   ]);
   for(const j of s.jobs){
    const r=DB.recipes.find(r=>r.id===j.recipeId);
    // tickTimers flips the countdown to ready and enables Nhận; CSS shows one or the other.
    list.append(row(r,j.count*(j.batches||1),[timer(j.readyAt),readyButton("Nhận",j.readyAt,claim),...speedButton("boost",{action:"boost",jobId:j.id},j.readyAt)]));
   }
   for(const r of DB.recipes.filter(r=>r.level<=s.level).filter(r=>recipeFilter==="all"||recipeFilter==="open"||(recipeFilter==="knit"&&r.station==="Giỏ đan của Hermione")||recipeFilter==="feed"&&DB.animals.some(a=>a.feed===r.output)||r.output===recipeFilter||recipeFilter.startsWith("in:")&&Object.hasOwn(r.inputs,recipeFilter.slice(3)))){
    const isKnit=r.station==="Giỏ đan của Hermione";
    const n=r.hours?(isKnit?Math.min(5,batches):1):batches,costs=Object.entries(r.inputs).map(([id,q])=>({id,need:q*n,have:s.inventory[id]||0})),missing=costs.some(c=>c.have<c.need),busy=r.hours&&s.jobs.some(j=>j.station===r.station);
    const need=[...costChips(items,costs,0,false,24),...(r.hours?[el("span",{class:"craft-dur"},[pixelIcon("clock",1),el("span",{text:duration(realHours(r,s.level)*n*3600000)})])]:[])];
    const buyCost=craftBuyUnitPrice(r)*n,walletG=ctx.getGalleons?.()??Infinity,shortG=Number.isFinite(walletG)&&walletG<buyCost;
    const buyKey=`${r.id}:${n}`,armed=armedBuyCraftKey===buyKey;
    const buyBtn=button(shortG?`Thiếu G`:armed?`Trả ${num(buyCost)} G?`:`Mua · ${num(buyCost)} G`,()=>{
     if(shortG)return;
     if(!armed){
      if(armedBuyCraftTimer)clearTimeout(armedBuyCraftTimer);
      armedBuyCraftKey=buyKey;
      armedBuyCraftTimer=setTimeout(()=>{armedBuyCraftKey="";if(active==="craft")refresh();},5000);
      refresh();return;
     }
     armedBuyCraftKey="";if(armedBuyCraftTimer){clearTimeout(armedBuyCraftTimer);armedBuyCraftTimer=null;}
     run(null,`Đã mua nhanh ×${num(r.count*n)} ${label(r.output)} (-${num(buyCost)} G).`,{action:"buyCraft",recipeId:r.id,batches:n});
    },{disabled:shortG,class:`craft-buy-btn${armed?" is-armed":""}`,title:shortG?`Cần ${num(buyCost)} G`:`Mua ngay ×${num(r.count*n)} ${label(r.output)} không cần nguyên liệu (${num(buyCost)} G)`});
    list.append(row(r,r.count*n,[button(busy?"Đang làm":isKnit&&n>1?`Đan ×${n}`:"Làm",()=>run(x=>E.craft(x,r.id,n,Date.now()),r.hours?`Đã bắt đầu mẻ ×${n}.`:"Đã chế biến thành phẩm.",{action:"craft",recipeId:r.id,batches:n}),{disabled:missing||busy,class:"primary","aria-label":`Làm ${r.label}: ${costs.map(c=>label(c.id)+" "+num(c.have)+"/"+num(c.need)).join(", ")}`}),buyBtn],need));
   }
   body.append(list);
  },

  build(){
   // Thửa đất · Xây · Bố trí · Trang trí share the persistent chain nav above; keep compact capacity line here.
   const s=getState(),wallet=ctx.getGalleons?.()??Infinity;
   const todo=DB.expansions.filter(e=>!s.built.includes(e.id)&&(e.level<=s.level||e===DB.expansions.find(x=>x.kind===e.kind&&x.level>s.level&&!s.built.includes(x.id))));
   body.append(el("div",{class:"creature-bar build-cap-bar"},[el("span",{class:"creature-count",text:s.plots.length+"/"+E.plotLimit(s)+" thửa · "+E.housingCapacity(s)+"/18 chỗ"})]));
   if(buildTab!=="build")return views[buildTab]();
   // Only what is left to build; built plots and pens live in «Bố trí».
   if(!todo.length){body.append(paragraph("Đã xây hết","empty"));return;}
   const g=el("div",{class:"creature-grid build-grid"});
   for(const e of todo){
    const same=DB.expansions.filter(x=>x.kind===e.kind),at=same.indexOf(e),number=Number(e.id.split("_")[1]),title=e.label||(e.kind==="plot"?"Thửa ":"Chuồng ")+number,job=s.construction.find(j=>j.id===e.id),prev=at<1||s.built.includes(same[at-1].id),locked=s.level<e.level;
    const effect=e.kind==="edge"?edgeStepText(at+1,same.length,e.galleons):e.kind==="plot"?"Thêm 9 ô trồng":"Tổng "+e.capacityAfter+" chỗ nuôi";
    const copy=el("div",{class:"creature-cell-copy"},[el("strong",{text:title})]);
    let acts;
    if(job){copy.append(timer(job.readyAt,"Đang xây · còn "));acts=[readyButton("Nhận",job.readyAt,()=>run(x=>E.claimBuildings(x,Date.now()),"Công trình đã hoàn tất.",{action:"claimBuildings"})),...speedButton("spring",{action:"spring",expansionId:job.id},job.readyAt)];}
    else{
     copy.append(el("small",{text:locked?"Chờ "+levelName(e.level):!prev?"Xây "+(same[at-1].label||(e.kind==="plot"?"Thửa ":"Chuồng ")+same[at-1].id.split("_")[1])+" trước":hours(realHours(e,s.level))+" · "+effect}),priceRow(s,e,wallet));
     acts=[button("Xây",()=>run(x=>E.build(x,e.id,Date.now()),"Đã khởi công "+title+".",{action:"build",expansionId:e.id}),{disabled:locked||!prev||!canPay(s,e,wallet),class:"primary"})];
    }
    g.append(el("article",{class:"creature-cell build-cell"+(locked?" locked":"")},[visualItemIcon(items,e.id,{size:40}),copy,el("div",{class:"build-acts"},acts)]));
   }
   body.append(g);
  },

 inventory(){
   const s=getState(),supplies=ctx.getSupplies?.();
   const cropIds=new Set(DB.crops.map(c=>c.id));
   const seedEntries=supplies?Object.entries(supplies.seeds||{}).filter(([,n])=>n>0):[];
   const cropEntries=Object.entries(s.inventory||{}).filter(([id,q])=>q>0&&cropIds.has(id));
   const craftedEntries=Object.entries(s.inventory||{}).filter(([id,q])=>q>0&&!cropIds.has(id)&&!id.startsWith("produce_"));
   const produceEntries=[
    ...Object.entries(s.inventory||{}).filter(([id,q])=>q>0&&id.startsWith("produce_")),
    ...Object.entries(s.keepsakes||{}).filter(([,q])=>q>0).map(([id,q])=>["keepsake_"+id,q]),
   ];

   const totalSeeds=seedEntries.reduce((acc,[,n])=>acc+Number(n||0),0);

   // Kho is one of the four resources: seeds, crops, rations and creature products. Nước sits beside it.
   const connected=getSession().connected;
   const summary=el("section",{class:"inv-summary-strip"},[
    el("div",{class:"inv-stat-card"},[
     visualItemIcon(items,"water",{size:32,kind:"water"}),
     el("div",{class:"inv-stat-copy"},[
      el("small",{text:"NƯỚC"}),
      el("strong",{text:connected?num(supplies?.water||0):"Miễn phí"}),
      el("span",{class:"inv-stat-sub",title:"Nước phép: giảm 1/4 thời gian của một hàng cây, một bữa ăn hoặc một mẻ chế biến"},connected?[pixelIcon("boost",1),`${num(supplies?.boost||0)} phép`]:[]),
     ]),
    ]),
    el("div",{class:"inv-stat-card"},[
     visualItemIcon(items,"pumpkin",{size:32,kind:"seed"}),
     el("div",{class:"inv-stat-copy"},[
      el("small",{text:"KHO"}),
      el("strong",{text:num(totalSeeds+Object.values(s.inventory||{}).reduce((a,n)=>a+Number(n||0),0))}),
      el("span",{class:"inv-stat-sub",text:"món"}),
     ]),
    ]),
   ]);

   const filterBar=el("div",{class:"inv-filter-bar"});
   const tabs=el("div",{class:"inv-tabs",role:"group","aria-label":"Nhóm vật phẩm trong kho"});
   const tabDefs=[
    ["all","more","Tất cả",seedEntries.length+cropEntries.length+craftedEntries.length+produceEntries.length],
    ["seeds","seed","Hạt giống",seedEntries.length],
    ["crops","harvest","Nông sản",cropEntries.length],
    ["crafted","feed","Khẩu phần",craftedEntries.length],
    ["produce","chest","Sản vật & Kỷ vật",produceEntries.length],
   ];
   for(const [id,icon,name,n] of tabDefs){
    const b=button("",()=>{invFilter=id;refresh();},{"aria-pressed":String(invFilter===id),"aria-label":`${name} (${n})`,title:name,class:"inv-tab-btn"});
    b.append(pixelIcon(icon,1),el("span",{class:"inv-tab-name",text:name}),el("b",{text:String(n)}));
    tabs.append(b);
   }
   // Links to other panels, not filters: icon buttons so none reads as a second selected tab.
   const quickActions=el("div",{class:"inv-quick-actions"},[
    iconButton("craft","Chế biến",()=>show("craft")),
    iconButton("scenery","Trang trí & Kỷ vật",()=>show("collection")),
    ...(ctx.openStore?[iconButton("shop","Tiệm vật tư",()=>{close();ctx.openStore();})]:[]),
   ]);
   summary.append(quickActions);
   filterBar.append(tabs);
   body.append(summary,filterBar);

   // Unlocked recipes that take `id` as an input.
   const usedIn=id=>DB.recipes.filter(r=>r.level<=getState().level&&Object.hasOwn(r.inputs,id));
   function makeInvCard({id,visualId,kind="",title,subtitle,qty,actionText="",onAction=null}){
    const c=el("article",{class:"inv-card inventory-item","data-item-id":id},[
     // The tag sits under the title, not beside «×1.620»: a phone card had no room for both.
     el("div",{class:"inv-card-top"},[
      el("strong",{class:"inv-qty-pill",text:`×${num(qty)}`}),
     ]),
     el("div",{class:"inv-art-wrap"},[
      visualItemIcon(items,visualId||id,{size:54,kind}),
     ]),
     el("strong",{class:"inv-item-title",text:title}),
     el("span",{class:"inv-kind-tag",text:subtitle}),
    ]);
    if(actionText&&onAction){
     c.append(button(actionText,onAction,{class:"inv-card-action"}));
    }
    return c;
   }

   function appendSection(headingText,kickerText,cardsList){
    if(!cardsList.length)return;
    const sec=el("section",{class:"inv-section"});
    sec.append(
     el("div",{class:"inv-section-head"},[
      el("div",{},[el("small",{class:"journey-kicker",text:kickerText}),el("h3",{text:headingText})]),
      el("span",{class:"inv-section-count",text:`${cardsList.length} mục`}),
     ])
    );
    const g=el("div",{class:"inventory-grid inv-visual-grid"});
    for(const item of cardsList)g.append(item);
    sec.append(g);
    body.append(sec);
   }

   const seedCards=[];
   if(supplies){
    for(const [id,n] of seedEntries){
     const crop=DB.crops.find(c=>c.id===id);
     seedCards.push(makeInvCard({
      id:"seed_"+id,
      visualId:id,
      kind:"seed",
      title:"Hạt "+label(id),
      subtitle:crop?`Cấp ${crop.level}`:"Hạt giống",
      qty:n,
      actionText:"Chọn gieo",
      onAction:()=>{selectCrop(id);close();},
     }));
    }
   }

   const cropCards=cropEntries.map(([id,q])=>{
    const crop=DB.crops.find(c=>c.id===id);
    return makeInvCard({
     id,
     visualId:id,
     kind:"harvest",
     title:label(id),
     subtitle:crop?hours(realHours(crop,getState().level)):"Nông sản",
     qty:q,
     actionText:"Gieo thêm",
     onAction:()=>{selectCrop(id);close();},
    });
   });

   const craftedCards=craftedEntries.map(([id,q])=>{
    const creatureId=FEED_CREATURE_MAP[id];
    const creature=creatureId?DB.animals.find(a=>a.id===creatureId):null;
    const isKnit=id==="elf_sock"||id==="elf_hat";
    const sub=isKnit?(id==="elf_hat"?"2 công gia tinh · Offer":"1 công gia tinh · Offer"):id==="insects"||id==="fish"?"Nguyên liệu đạm":creature?creature.label:"Chế phẩm";
    return makeInvCard({
     id,
     visualId:id,
     kind:creatureId?"food":"output",
     title:label(id),
     subtitle:sub,
     qty:q,
     ...(isKnit&&ctx.openElfCare?{actionText:"Dùng cho Gia tinh",onAction:()=>{close();ctx.openElfCare();}}
      :creature?{actionText:"Đến chuồng",onAction:()=>{selectCreature(creature.id);close();}}
      :usedIn(id).length?{actionText:"Chế biến",onAction:()=>{recipeFilter="in:"+id;show("craft");}}
      :id==="goldfish"&&getState().creatures?.length?{actionText:"Cho bé ăn",onAction:()=>{selectCreature(getState().creatures[0].species);close();}}:{}),
    });
   });

   const produceCards=produceEntries.map(([id,q])=>{
    const isKeep=id.startsWith("keepsake_");
    const cId=id.replace(/^(produce_|keepsake_)/,"");
    const creature=DB.animals.find(a=>a.id===cId);
    return makeInvCard({
     id,
     visualId:id,
     kind:isKeep?"keepsake":"produce",
     title:isKeep?`Kỷ vật ${creature?.label||cId}`:label(id),
     subtitle:isKeep?"Kỷ vật":creature?.label||"Sản vật",
     qty:q,
     actionText:"Bộ sưu tập",
     onAction:()=>show("collection"),
    });
   });

   if(invFilter==="all"||invFilter==="seeds")appendSection("Túi hạt giống","VẬT TƯ GIEO TRỒNG",seedCards);
   if(invFilter==="all"||invFilter==="crops")appendSection("Nông sản đã thu hoạch","THÀNH QUẢ MÙA VỤ",cropCards);
   if(invFilter==="all"||invFilter==="crafted")appendSection("Khẩu phần & Nguyên liệu chế biến","BÀN THỨC ĂN",craftedCards);
   if(invFilter==="all"||invFilter==="produce")appendSection("Sản vật sinh vật & Kỷ vật","BỘ SƯU TẬP QUÝ HIẾM",produceCards);

   if(!seedCards.length&&!cropCards.length&&!craftedCards.length&&!produceCards.length){
    body.append(el("div",{class:"inv-empty"},[pixelIcon("chest",3),el("strong",{text:"Kho trống"}),...(ctx.openStore?[button("Ghé Tiệm",()=>{close();ctx.openStore();},{class:"primary"})]:[])]));
   }
  },

  collection(){
   const s=getState(),session=getSession(),wallet=ctx.getGalleons?.()??Infinity;
   // Owner 18/11/2026: bigger pictures, tap one to see it large (both angles for a decoration).
   const decorAngles=(id,opts)=>size=>["default","right"].map(facing=>visualItemIcon(items,id,{...opts,size,badge:"",facing}));
   const tile=(name,id,opts,...rest)=>el("article",{class:"card gp-tile","data-item-id":id},[previewable(el("div",{class:"gp-tile-art"},[visualItemIcon(items,id,{size:88,...opts})]),name,opts?.kind==="decoration"?decorAngles(id,opts):size=>[visualItemIcon(items,id,{...opts,size,badge:""})],opts?.kind==="decoration"?2:1),el("strong",{class:"gp-tile-name",text:name}),...rest]);
   const turnText=facing=>facing==="right"?"Đang nhìn phải":"Đang nhìn trái";
   // «Cất hết» (owner 18/11/2026, level 130): a second tap within 5 s confirms (a sandboxed game has no confirm()).
   const storeAllBtn=ctx.storeAllDecor&&s.level>=CREATURE_HOMES_LEVEL?button(confirmStoreAll?"Bấm lần nữa để cất hết":"Cất hết đồ trang trí",()=>{
    if(!confirmStoreAll){confirmStoreAll=true;refresh();setTimeout(()=>{if(confirmStoreAll){confirmStoreAll=false;refresh();}},5000);return;}
    confirmStoreAll=false;ctx.storeAllDecor();
   },{class:`decor-head-btn${confirmStoreAll?" danger":""}`,"data-store-all-decor":"true",title:"Cất mọi món đang bày vào kho; bày lại từng món sau"}):null;
   const defaultsSec=renderGardenDefaults(ctx,{s,wallet,tile,priceRow,canPay,run,refresh,turnText});
   if(storeAllBtn){
    const head=defaultsSec.querySelector("h3.gp-section-title");
    if(head){const bar=el("div",{class:"decor-section-head"});head.before(bar);bar.append(head,storeAllBtn);}
    else body.append(toolbar(storeAllBtn));
   }
   body.append(defaultsSec);

   const decorState=ctx.getDecorations?.()??session?.decorations??{};
   const allDecors=[...(ctx.decorAssets?.values?.()??[])].filter(a=>a.rotatable||a.id?.startsWith("decor_"));
   // «Sản phẩm đặc biệt» show once owned; the rest stay in their store tab.
   // Festival pieces, like special products, show here once owned.
   const rare=a=>a.collection==="special"||a.collection==="festival"||a.collection==="event";
   const special=allDecors.filter(rare);
   const sections=[["Đồ trang trí",allDecors.filter(a=>!rare(a)),"decoration"],["Sản phẩm đặc biệt & lễ hội",special.filter(a=>decorState?.owned?.includes(a.id)),"special"]];
   for(const [sectionTitle,storeDecors,storeTab] of sections){
    if(!storeDecors.length&&storeTab!=="special")continue;
    body.append(el("h3",{class:"gp-section-title",text:sectionTitle}));
    if(!storeDecors.length){
     body.append(el("p",{class:"meta",text:`Chưa có món nào trong ${special.length} món · xem ở Cửa hàng.`}),...(ctx.openStore?[iconButton("shop","Xem Sản phẩm đặc biệt ở Cửa hàng",()=>{close();ctx.openStore("special");},{text:"Cửa hàng"})]:[]));
     continue;
    }
    const sg=el("div",{class:"cards gp-tiles decor-tiles"});
    for(const item of storeDecors){
     const owned=Boolean(decorState?.owned?.includes(item.id));
     const slotIdx=owned?(decorState.placements?.indexOf(item.id)??-1):-1;
     const slotLabel=slotIdx>=0?(decorState.positions?.[item.id]?"Đang bày trong vườn":DECOR_SLOTS.find(sl=>sl.id===slotIdx)?.label):null;
     const facing=decorFacingFor(decorState,item.id);
     const name=decorLabelFor(item);
     const k=tile(name,item.id,{kind:"decoration",decorAssets:ctx.decorAssets,badge:"2 góc",facing},owned?el("small",{class:"gp-tile-sub",text:slotLabel||"Đang cất"}):null);
     if(!owned)k.classList.add("is-shop");
     const row=el("div",{class:"gp-tile-actions"});
     if(owned&&ctx.openDecorate){
      row.append(
       iconButton("scenery","Đặt "+name,()=>{close();ctx.openDecorate(item);},{text:"Đặt",class:"primary"}),
       iconButton("arrow",(facing==="right"?"Xoay "+name+" về trái":"Xoay "+name+" sang phải")+" · "+turnText(facing),async()=>{
        const nextFacing=facing==="right"?"default":"right";
        await ctx.quickRotateDecor?.(item.id,nextFacing);
        refresh();
       },{class:facing==="right"?"is-flipped":""}),
      );
     }else if(ctx.openStore){
      row.append(iconButton("shop","Mua "+name+" ở Tiệm trang trí",()=>{close();ctx.openStore(storeTab);},{text:"Tiệm"}));
     }
     k.append(row);
     sg.append(k);
    }
    body.append(sg);
   }

   const g=el("div",{class:"cards gp-tiles decor-tiles"}),seals=ctx.getKeepsakes?.();
   for(const a of DB.animals.filter(a=>a.level<=s.level)){
    const q=s.inventory["produce_"+a.id]||0,kept=s.keepsakes[a.id]||0,seal=seals?.species?.[a.id];
    // «Ấn kỷ vật» (owner 18/11/2026): the tier, the next mark and one effect line from the server; ×5 and «Đổi hết» in one action.
    const sealText=seal?(seal.tier?`Bậc ${seal.tier} · ${kept}${seal.next?"/"+seal.next:""} kỷ vật`:`Chưa có Ấn · ${kept}/${seal.next} kỷ vật`):`${kept} kỷ vật`;
    const many=n=>run(null,`Đã đổi ${n} kỷ vật ${a.label}.`,{action:"exchangeKeepsake",species:a.id,count:n}),all=Math.min(200,Math.floor(q/5));
    const k=tile(a.label,"produce_"+a.id,{kind:"produce"},
     el("div",{class:"gp-meter",role:"progressbar","aria-label":`${a.produce} ${q}/5`,"aria-valuemin":"0","aria-valuemax":"5","aria-valuenow":String(Math.min(q,5))},[el("span",{style:`width:${Math.min(100,q*20)}%`})]),
     el("small",{class:"gp-tile-sub",text:`${num(q)} sản vật · ${sealText}`}),
     seal?.effect?el("small",{class:"gp-tile-sub seal-effect",text:seal.effect}):null,
     el("div",{class:"gp-tile-actions"},[iconButton("trophy","Đổi kỷ vật "+a.label,()=>run(x=>E.exchangeKeepsake(x,a.id),"Đã đổi kỷ vật "+a.label+".",{action:"exchangeKeepsake",species:a.id}),{text:"Đổi",class:q>=5?"primary":"",disabled:q<5}),
      seals&&q>=25?el("div",{class:"seal-row"},[button("×5",()=>many(5),{"aria-label":`Đổi 5 kỷ vật ${a.label}`}),
       ...(all>5?[button("Đổi hết",()=>many(all),{"aria-label":`Đổi hết: ${all} kỷ vật ${a.label}`})]:[])]):null].filter(Boolean)));
    if(kept>0)k.append(defaultDecorToggle(ctx,"keepsake:"+a.id,"đài kỷ vật "+a.label,refresh));
    g.append(k);
   }
   if(g.childElementCount){
    const kh=el("h3",{class:"gp-section-title",text:"Kỷ vật sinh vật"});
    if(seals)body.append(el("div",{class:"decor-section-head"},[kh,button("Hướng dẫn",()=>ctx.openGuide?.("seal",ctx.getKeepsakes?.()),{class:"decor-head-btn"})]),g);
    else body.append(kh,g);
   }
  },

  layout(){
   const s=getState();
   const barBtns=[button("Xem toàn vườn",()=>{ctx.camera.overview();close();})];
   if(ctx.openVisualLayout)barBtns.unshift(button("Sắp xếp",()=>{close();ctx.openVisualLayout();},{class:"primary","data-open-visual-layout":"true"}));
   body.append(toolbar(...barBtns));
   // Owner 18/11/2026 «cất bớt đất/chuồng để trang trí» (level 200, server storeBuilding): «Cất» / «Bày lại» on each cell;
   // a stored one also gets «Đặt đồ», straight to the Trang trí tray (owner: «lối tắt … để chọn cất hay đặt»).
   const shelf=getSession().connected&&s.level>=STORE_BUILDING_LEVEL?new Map(storableBuildings(s,ctx.getDecorations?.(),new Set([...E.POND_SPECIES,...E.GROVE_SPECIES]),{penRoom:!document.documentElement.classList.contains("contest-garden")}).map(b=>[b.id,b])):null;
   const storeActs=b=>b?[button(b.stored?"Bày lại":"Cất",()=>run(null,(b.stored?"Đã bày lại ":"Đã cất ")+b.name+".",{action:"storeBuilding",buildingId:b.id,stored:!b.stored}),{disabled:!b.stored&&!!b.why,title:b.why||(b.stored?"Bày lại trên nền cũ":"Cất đi, nền trống để trang trí"),"data-store-building":b.id}),
    ...(b.stored&&ctx.openDecorDock?[button("Đặt đồ",()=>ctx.openDecorDock(),{class:"primary","data-place-on":b.id})]:[])]:[];
   const note=b=>b?.stored?"Đã cất":b?.why||"";
   const cell=(id,name,icon,line,b)=>el("article",{class:"creature-cell build-cell"+(b?.stored?" is-stored":"")},[icon,el("div",{class:"creature-cell-copy"},[el("strong",{text:name}),line]),el("div",{class:"build-acts"},storeActs(b))]);
   const g=el("div",{class:"creature-grid build-grid"});
   for(const kind of ["plot","pen"]){
    const total=kind==="plot"?E.plotLimit(s):6,count=kind==="plot"?s.plots.length:Math.min(6,E.housingCapacity(s)/2),positions=s.layout?.[kind==="plot"?"plots":"pens"]||Array.from({length:total},(_,i)=>i);
    for(let i=0;i<count;i++){
     const id=kind+"_"+(i+1),name=(kind==="plot"?"Thửa ":"Chuồng ")+(i+1),b=shelf?.get(id),sel=el("select",{"aria-label":"Nền của "+name,class:"quantity build-slot",disabled:!!b?.stored});
     for(let j=0;j<total;j++){
      const slot=ctx.layoutSlots?.[kind==="plot"?"plots":"pens"]?.[j],current=ctx.getGardenStage?.()??gardenStage(s),fits=stage=>!slot||stageContains(stage,slot.col-.5,slot.row-.5)&&stageContains(stage,slot.col+slot.width,slot.row+slot.height),available=fits(current),required=GARDEN_STAGES.find(fits)?.level;
      sel.append(el("option",{value:j,disabled:!available,text:"Nền "+(j+1)+(available?"":" · mở khu cấp "+required)}));
     }
     sel.value=positions[i];
     // Picking another ground moves it at once (the old «Chuyển» button was one more tap for the same thing).
     sel.onchange=()=>run(x=>E.moveBuilding(x,kind,i,Number(sel.value)),"Đã chuyển "+name+".",{action:"moveBuilding",kind,index:i,targetSlot:Number(sel.value)});
     g.append(cell(id,name,visualItemIcon(items,id,{size:40}),el("div",{class:"build-line"},[sel,note(b)?el("small",{text:note(b)}):null].filter(Boolean)),b));
    }
   }
   // «Chuồng mở rộng» and the greenhouse stand on fixed ground (no ground to pick).
   for(const b of shelf?.values()??[])if(b.id.startsWith("pen_ext_")||b.id==="greenhouse"){
    const icon=b.id==="greenhouse"?el("div",{class:"visual-slot",style:"width:40px;height:40px"},[el("img",{src:runtimeImageUrl("native-complete-objects/herbology_greenhouse/frame-01.png"),alt:"",style:"width:100%;height:100%;object-fit:contain"})]):visualItemIcon(items,b.id,{size:40});
    g.append(cell(b.id,b.name,icon,el("small",{text:["Nền cố định",note(b)].filter(Boolean).join(" · ")}),b));
   }
   body.append(g);
  },

 tour(){
   if(ctx.memberVisits)body.append(ctx.memberVisits(close));
   body.append(
    renderTourSection({
     activeTourId:ctx.getActiveTourId?.()??null,
     onStartTour:tourId=>{close();ctx.startTour?.(tourId);},
     onStopTour:()=>{close();ctx.stopTour?.();},
     onHelpTour:tourId=>{ctx.helpTour?.(tourId);refresh();},
    })
   );
  },

  events(){
   const s=getState();
   const ev=ctx.getEvent?.()??{id:"event_halloween"};
   const section=renderEventsAndTasksSection({
    E,
    items,
    state:s,
    extra:ctx.getAchievementExtra?.()??{},
    eventMode:ev.id,
    onSelectEvent:eventId=>{ctx.onSelectEvent?.(eventId);refresh();},
    onApplyEventTheme:cfg=>{ctx.onApplyEventTheme?.(cfg);refresh();},
    onClaimEventMilestone:mId=>{ctx.onClaimEventMilestone?.(mId);refresh();},
    onClaimDailyQuest:qId=>{ctx.onClaimDailyQuest?.(qId);refresh();},
    onClaimGrandChest:()=>{ctx.onClaimGrandChest?.();refresh();},
    onRouteQuest:route=>{
     if(route==="craft")show("craft");
     else if(route==="creature")show("creatures");
     else if(route==="tour")show("tour");
     else if(route==="events")refresh();
     else{close();ctx.focusPlot?.(0);}
    },
    onPetCreature:speciesId=>{ctx.onPetCreature?.(speciesId);refresh();},
    onClaimAffinityGift:giftId=>{ctx.onClaimAffinityGift?.(giftId);refresh();},
   });
   if(ctx.openStore){
    const storeBtn=iconButton("shop","Mở Cửa hàng lễ hội",()=>{close();ctx.openStore("festival");},{text:"Cửa hàng lễ hội",class:"primary events-store-btn"});
    const heroCopy=section.querySelector(".v24-event-hero-copy");
    if(heroCopy)heroCopy.append(storeBtn);
    else body.append(storeBtn);
   }
   const xmas=ctx.getXmas?.();
   if(xmas&&ctx.openXmas){
    const tl=Array.isArray(xmas.fest?.timeline)?xmas.fest.timeline:[];
    const activeStep=tl.find(st=>st.state==="active")||tl[0]||null;
    const pills=[];
    if(xmas.fest?.snowman)pills.push(`Người Tuyết bậc ${xmas.fest.snowman.stage}/${xmas.fest.snowman.maxStage}`);
    if(xmas.chapter?.open){const opened=(xmas.chapter.socks||[]).filter(x=>x.opened).length;pills.push(`Vớ ${opened}/10`);}
    if(xmas.fest?.drifts)pills.push(`Đống tuyết ${xmas.fest.drifts.today}/${xmas.fest.drifts.cap}`);
    if(xmas.fest?.crackers)pills.push(`${xmas.fest.crackers.count} pháo`);
    else if(xmas.egg&&!xmas.egg.hatched)pills.push(`Trứng rồng ${xmas.egg.stokes}/${xmas.egg.need}`);
    section.prepend(el("section",{class:"events-xmas-live"},[
     el("div",{class:"events-xmas-copy"},[
      el("div",{class:"events-xmas-head"},[
       el("span",{class:"events-xmas-badge",text:"Đang diễn ra"}),
       ...(activeStep?[el("span",{class:"events-xmas-stage",text:`Chặng ${activeStep.id}/${tl.length} · ${activeStep.dates}`})]:[]),
      ]),
      el("strong",{text:activeStep?`Lò sưởi Giáng sinh · ${activeStep.title}`:"Lò sưởi Giáng sinh"}),
      ...(pills.length?[el("div",{class:"events-xmas-pills"},pills.map(t=>el("span",{class:"events-xmas-pill",text:t})))]:[]),
     ]),
     button("Mở Lò sưởi",()=>ctx.openXmas(),{class:"primary events-xmas-btn"}),
    ]));
   }
   body.append(section);
  },

  profile(){
   const s=getState();
   const customName=ctx.getGardenName?.()||"";
   body.append(el("section",{class:"v24-profile-view"},[
    el("div",{class:"v24-profile-id"},[
     el("span",{class:"gp-level-badge"+(s.level>E.TAN_SUC_LEVEL?" is-tan-suc":""),"aria-label":E.levelLabel(s.level)},[s.level>E.TAN_SUC_LEVEL?el("b",{},tanSucMark(s.level-E.TAN_SUC_LEVEL)):el("b",{text:String(s.level)})]),
     el("div",{},[
      el("strong",{text:$("playerName")?.textContent||"Người làm vườn"}),
      el("small",{text:`${customName?`«${customName}» · `:""}${num(s.xp)} XP`}),
     ]),
    ]),
    toolbar(
     ...(ctx.openRenameGarden?[iconButton("quill","Đặt tên khu vườn",()=>ctx.openRenameGarden())]:[]),
     ...(ctx.openProfile?[iconButton("profile","Sửa hồ sơ",()=>{close();ctx.openProfile();})]:[]),
     iconButton("map","Lộ trình",()=>show("roadmap")),
    ),
    el("div",{class:"profile-keepsakes"},[
     ...(ctx.openHagridLetter?[keepsake("letter","Thư bác Hagrid","Đọc lại thư của bác Hagrid",()=>{close();ctx.openHagridLetter();})]:[]),
     ...(ctx.replayTutorial?[keepsake("replay","Xem lại hướng dẫn","Xem lại hướng dẫn · không nhận thưởng lần nữa",()=>{close();ctx.replayTutorial();})]:[]),
    ]),
   ]));
   const pick=id=>{if(id===profileTab)return;show(id);$("profileTab-"+id)?.focus();};
   const tabs=el("div",{class:"profile-tabs",role:"tablist","aria-label":"Hồ sơ người giữ vườn"});
   for(const [id,text] of PROFILE_TABS){const t=button("",()=>pick(id),{role:"tab",id:"profileTab-"+id,"aria-selected":String(id===profileTab),"aria-controls":"profileTabPanel",tabindex:id===profileTab?"0":"-1",class:"gp-tab"});t.append(pixelIcon(TAB_ICONS[id],2),el("span",{text}));tabs.append(t);}
   tabs.addEventListener("keydown",e=>{const i=PROFILE_TABS.findIndex(([id])=>id===profileTab),n=PROFILE_TABS.length,j={ArrowRight:i+1,ArrowLeft:i-1+n,Home:0,End:n-1}[e.key];if(j===undefined)return;e.preventDefault();pick(PROFILE_TABS[j%n][0]);});
   const pane=el("div",{class:"profile-tab-panel",id:"profileTabPanel",role:"tabpanel","aria-labelledby":"profileTab-"+profileTab});
   pane.append(profileViews[profileTab]());
   body.append(tabs,pane);
  },

  scenery(){
   body.append(renderSceneryPicker(ctx));
  },

  settings(){
   const session=getSession();
   body.append(renderGardenSettings(ctx,{onScenery:()=>show("scenery"),exportSave,exportPlaytest}));
   if(session.qa&&!session.connected){
    const select=el("select",{"aria-label":"Cấp thử nghiệm"});
    for(const n of[1,10,12,18,22,24,30,48,50,66,72,90,94,100])select.append(el("option",{value:n,text:"Cấp "+n}));
    body.append(el("details",{class:"v24-qa-tools"},[
     el("summary",{text:"QA"}),
     paragraph("Tạo phiên thử với mốc cấp và vật tư mở sẵn."),
     toolbar(select,button("Tạo phiên thử",()=>switchSession("lab",Number(select.value)),{class:"primary"}),button("Về vườn thường",()=>switchSession("play"),{disabled:session.session==="play"})),
     el("h3",{text:"Đồng hồ"}),
     session.session==="lab"
      ? el("div",{},[paragraph("Đã tua "+duration(getState().offsetMs||0)+"."),toolbar(...[2,6,24].map(h=>button("Tua "+h+" giờ",()=>run(x=>E.advanceTime(x,h*3600000),"Đã tua "+h+" giờ."))))])
      : paragraph("Mở phiên thử để tua thời gian."),
    ]));
   }
  },

  // «Sổ tay bác Hagrid» (garden-guide.mjs): every lesson, done ones ticked. Owner 21/11/2026: lessons now run to Bìa Rừng,
  // so one segmented row splits them by level (the tab holding the current lesson, else the player's level, opens first)
  // and each lesson is its own flat cell; a tab's number counts its open lessons.
  guide(){
   const g=ctx.getGuide?.();if(!g)return;
   const tabs=[[1,20],[21,100],[101,200],[201,Infinity]];
   const of=([a,b])=>g.lessons.filter(l=>l.level>=a&&l.level<=b);
   const stateOf=l=>g.done.has(l.id)?"done":l.level>g.level?"locked":l.id===g.current?"current":"open";
   let pick=tabs.findIndex(t=>of(t).some(l=>l.id===g.current));
   if(pick<0)pick=Math.max(0,tabs.findLastIndex(([a])=>a<=g.level));
   const seg=el("div",{class:"creature-seg guide-seg",role:"tablist","aria-label":"Chặng cấp"}),list=el("ol",{class:"guide-list"});
   const draw=()=>{
    seg.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-selected",String(i===pick)));
    list.replaceChildren(...of(tabs[pick]).map(lesson=>{
     const state=stateOf(lesson),locked=state==="locked";
     return el("li",{class:"guide-item is-"+state},[
      el("span",{class:"guide-mark","aria-hidden":"true"},[pixelIcon(state==="done"?"check":locked?"lock":"more",1)]),
      el("div",{},[el("strong",{text:"Cấp "+lesson.level+" · "+lesson.title}),el("small",{text:locked?"Mở ở cấp "+lesson.level:lesson.line})]),
     ]);
    }));
   };
   tabs.forEach(([a,b],i)=>{
    const label=b===Infinity?a+"+":a+"–"+b,open=of([a,b]).filter(l=>["open","current"].includes(stateOf(l))).length;
    const tab=button(label,()=>{pick=i;draw();},{role:"tab","aria-label":"Cấp "+label});
    if(open)tab.append(el("b",{text:String(open)}));
    seg.append(tab);
   });
   draw();
   body.append(seg,list);
  }
 };
 const profileViews={
  achievements:()=>renderAchievementsSection({
   state:getState(),
   items,
   extra:ctx.getAchievementExtra?.()??{},
   onSelectTitle:achId=>{ctx.onSelectTitle?.(achId);refresh();},
   onClaimReward:achId=>{ctx.onClaimAchievement?.(achId);refresh();},
  }),
  almanac:()=>renderAlmanacSection({
   DB,
   items,
   state:getState(),
   onSelectCrop:id=>{selectCrop(id);close();},
   onSelectCreature:id=>{selectCreature(id);close();},
   onOpenCraft:feedId=>{recipeFilter=feedId;show("craft");},
  }),
  guestbook:()=>renderGuestbookSection({state:getState(),eventMode:(ctx.getEvent?.()??{id:"event_halloween"}).id,extra:ctx.getAchievementExtra?.()??{}}),
  // Built once per visit to the tab: opening it snapshots the garden, so a refresh must not redo it.
  postcard:()=>{if(!postcardNode){const opts=ctx.getPostcard?.();if(!opts)return paragraph("Vườn đang tải, thử lại sau giây lát.","empty");postcardNode=renderPostcardSection(opts);}return postcardNode;},
 };
 const invalidatePostcard=()=>{postcardNode=null;};
 return {show,refresh,close,invalidatePostcard};
}

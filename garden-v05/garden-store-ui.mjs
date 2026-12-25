import {asSlot,foldCards,shortNum} from "./bag-ui.mjs?v=27.1.26";
import {DECOR_SLOTS,decorFacingFor} from "./decor-runtime.mjs?v=27.1.26";
import {$,el,button,num,visualItemIcon,packTotal} from "./ui-utils.mjs?v=27.1.26";
import {previewable} from "./art-preview.mjs?v=27.1.26";
import {STORE_CATALOG,storeLock,storeVisible} from "./garden-store-catalog.mjs?v=27.1.26";
import {pixelIcon,iconButton,ICONS} from "./pixel-icons.mjs?v=27.1.26";
import {SPECIAL_COLLECTION,BOOK_TITLES,SEASON_LABELS} from "./special-products.mjs?v=27.1.26";
import {BUNDLE_SIZES,bundlePercent,saleLeft,passTimeLeft} from "./premium-products.mjs?v=27.1.26";
import {marketCards} from "./garden-market-ui.mjs?v=27.1.26";

const DECOR_COPY = Object.freeze({
 decor_pumpkin_lantern: "Ánh bí ngô ấm bên lối đi (hỗ trợ 2 góc đặt).",
 decor_broom_rack: "Một góc gọn gàng cho những chuyến bay (hỗ trợ 2 góc đặt).",
 decor_cauldron: "Vạc thuốc tím sôi lục bục trong góc vườn (hỗ trợ 2 góc đặt).",
 decor_mandrake_planter: "Một Nhân sâm nhỏ nhúc nhích trong chậu đất (hỗ trợ 2 góc đặt).",
 decor_floating_candles: "Những ngọn nến bay lung linh trên đế đồng (hỗ trợ 2 góc đặt).",
 decor_vine_arch: "Dây leo và hoa đung đưa ôm lấy cổng vòm (hỗ trợ 2 góc đặt).",
});

const KIND_LABELS = Object.freeze({
 seed: "Gói hạt giống",
 water: "Nước suối rừng",
 food: "Khẩu phần sinh vật",
 boost: "Nước phép",
 decoration: "Trang trí · 2 góc xoay",
});
const KIND_ICONS = Object.freeze({all: "more", seed: "seed", water: "water", food: "feed", boost: "boost", premium: "chest", decoration: "scenery", special: "trophy", festival: "festival", market: "coin", fry: ICONS.pond ? "pond" : "water", sapling: "seed"});
const PASS_PERKS = Object.freeze({
 trade_pass: "Bán nông sản & sản vật mọi cấp tới 1.000.000 G/ngày · bỏ trần 100/loại.",
 sow_charm: "Gieo đồng loạt mọi thửa đất trống · tự chia đều khi chọn nhiều loại cây.",
});
// Level-500 P4: a premium item's unit, and what is in stock against its cap.
const unitOf = item => item.kind === "pass" ? "thẻ" : item.kind === "nest" ? "ổ" : item.supply === "primeMeal" ? "phần" : item.kind === "boost" || item.kind === "spring" || item.kind === "premium" ? "chai" : "gói";
const stockOf = (item, snap) => item.supply ? Number(snap?.garden?.supplies?.[item.supply] ?? 0) : 0;
const passUntilOf = (item, snap) => {
 const raw = Number(item.activeUntil ?? snap?.garden?.premium?.passes?.[item.id] ?? 0);
 return Number.isFinite(raw) && raw > Date.now() ? raw : 0;
};
const coinChip = (n, extra = "") => el("span", {class: "gp-price"}, [pixelIcon("coin", 1), el("b", {text: num(n)}), extra ? el("small", {text: extra}) : null]);

// Owner 21/11/2026: each store decoration may be owned twice, the piece and its copy `<id>~2`.
const MAX_DECOR_COPIES=2;
const decorCopies=(snap,id)=>{const owned=snap?.garden?.decorations?.owned??[];return [id,id+"~2"].filter(x=>owned.includes(x)).length;};
// Contest garden (garden-contest.mjs, <html class="contest-garden">): the purse holds the contest's own gals.
const isContest=()=>document.documentElement.classList.contains("contest-garden");
const CUR=()=>isContest()?"gals":"Galleons";
export function showStore({state,items,wallet,connected,onPurchase,onSell,onDecorate,onRefresh,decorAssets=new Map(),onClose,initialFilter="all",only=null,need=0,returnFocus=document.activeElement}){
 // `only`: one item id — a small buy popup for just that item (a seed tapped at 0), no tabs; it closes once bought.
 // A list of ids (the seeds a «Trồng nhanh» ran short of) shows just those and stays open between buys.
 const onlyIds=only==null?null:[].concat(only);
 document.querySelector(".store-overlay")?.remove();
 let filter=initialFilter,purchasing=false,clock=null;const quantities=new Map(),sellQuantities=new Map(),previewFacing=new Map();
 const overlay=el("div",{class:"store-overlay"}),shade=el("div",{class:"popover-shade"});
 const box=el("section",{class:"popover store-popover"+(only?" is-single":"")+(only&&[].concat(only).length>1?" is-list":""),role:"dialog","aria-modal":"true","aria-labelledby":"storeTitle"});
 const heading=el("div",{class:"popover-heading"}),status=el("div",{class:"wallet-status store-vault-banner"}),tabs=el("div",{class:"panel-toolbar store-tabs",role:"group","aria-label":"Nhóm vật tư"}),notice=el("p",{class:"meta store-notice",role:"status","aria-live":"polite"}),cards=el("div",{class:"cards store-cards-grid"});
 const close=()=>{if(purchasing)return;clearInterval(clock);overlay.remove();(returnFocus?.isConnected?returnFocus:$("shopButton"))?.focus();onClose?.();};
 heading.append(
  el("div",{class:"store-heading-copy"},[
   el("h2",{id:"storeTitle",text:"Cửa hàng"}),
  ]),
  iconButton("close","Đóng cửa hàng",close,{class:"gp-close"})
 );
 shade.onclick=close;

 // Nước suối thần shares the Nước phép tab; «Đặc biệt» are decorations with their own tab.
 // Festival pieces (`season`) have their own shop tab, «Lễ hội».
 const GROUPS=[["all","Tất cả",["all"]],["grow","Giống",["seed","sapling","fry"]],["water","Nước",["water","boost"]],["food","Thức ăn",["food"]],["decor","Trang trí",["decoration","special","festival"]],["premium","Cao cấp",["premium"]],["market","Quầy chợ",["market"]]];
 const subtabs=el("div",{class:"store-subtabs",role:"group","aria-label":"Loại trong nhóm",hidden:true});
 const tabOf=i=>i.season?"festival":i.collection===SPECIAL_COLLECTION?"special":i.kind==="spring"||i.kind==="nest"||i.kind==="pass"?"premium":i.kind;
 const categories=[
  ["all","Tất cả"],
  ["seed","Hạt giống"],
  ["water","Nước tưới"],
  ["food","Thức ăn"],
  ["boost","Nước phép"],
  ["fry","Cá giống"], // garden expansion phase 1: fry for the pond (supplies fryCarp / fryGoldfish)
  ["sapling","Cây non"], // garden expansion phase 3: orchard saplings (supplies saplingApple / saplingPear / saplingPlum)
  ["premium","Cao cấp"],
  ["decoration","Trang trí"],
  ["special","Đặc biệt"],
  ["festival","Lễ hội"],
  // Quầy chợ bác Hagrid: only with the HPVN server wallet, which sends `market`.
  ["market","Quầy chợ"],
 ];

 const catalog=()=>{
  const remote=wallet?.snapshot?.catalog;
  // Contest garden (owner 07/12/2026): only what its gals buy, the store decorations the garden lacks.
  if(isContest())return Array.isArray(remote)?remote:[];
  // Every item shows; one the wallet does not sell yet (level, festival) is a locked card with the reason.
  const sold=new Map(((connected&&Array.isArray(remote)&&remote.length>0)?remote:STORE_CATALOG.filter(i=>!storeLock(i,state.level))).map(i=>[i.id,i]));
  const owned=new Set(wallet?.snapshot?.garden?.decorations?.owned??[]);
  return [...STORE_CATALOG.filter(i=>storeVisible(i,state.level)).map(i=>sold.get(i.id)||(owned.has(i.id)?i:{...i,locked:storeLock(i,state.level)||"Chưa mở bán"})),...[...sold.values()].filter(i=>!STORE_CATALOG.some(c=>c.id===i.id))];
 };

 function ownedStockText(item,snap){
  const sup=snap?.garden?.supplies;
  if(item.kind==="seed"){
   const cId=item.cropId||item.id.replace(/^seed_/,"");
   const count=sup?.seeds?.[cId]??0;
   return `Kho ${num(count)}`;
  }
  if(item.kind==="water")return `Kho ${num(sup?.water??0)}`;
  if(item.kind==="boost")return `Kho ${num(sup?.boost??0)}`;
  if(item.stockCap)return `Kho ${num(stockOf(item,snap))}/${num(item.stockCap)}`;
  if(item.kind==="fry"||item.kind==="sapling")return `Kho ${num(stockOf(item,snap))}`;
  if(item.kind==="spring")return `Kho ${num(sup?.spring??0)}`;
  if(item.kind==="nest")return item.owned?"Đã lót ổ":`Chuồng ${item.pen} · mua 1 lần`;
  if(item.kind==="pass"){
   const until=passUntilOf(item,snap);
   return until?`Còn ${passTimeLeft(until).replace(/^còn /,"")}`:`${item.durationDays||7} ngày · Cấp ${item.level}+`;
  }
  if(item.kind==="food"){
   const invId=item.inventoryId||item.id;
   const count=snap?.garden?.progression?.inventory?.[invId]??state?.inventory?.[invId]??0;
   return `Kho ${num(count)}`;
  }
  if(item.kind==="decoration"){
   const n=decorCopies(snap,item.id);
   return n?`Đã có ${n}/${MAX_DECOR_COPIES}`:`Mua tối đa ${MAX_DECOR_COPIES}`;
  }
  return "";
 }

 const seasonOf=i=>i.season??STORE_CATALOG.find(c=>c.id===i.id)?.season;
 // «Mua cả lễ hội»: every festival piece of that season the member can still buy, one server purchase each (the same
 // checked `buy` as a single card), stopping at the first refusal. Two taps: the first shows the count and total.
 const festivalSet=(season,all,snap)=>all.filter(i=>seasonOf(i)===season&&i.kind==="decoration"&&!i.locked&&i.forSale!==false&&!snap?.garden?.decorations?.owned?.includes(i.id));
 async function buyAll(list){
  if(purchasing)return;
  purchasing=true;let done=0;render();
  try{
   for(const i of list){notice.textContent=`Đang mua ${done+1}/${list.length}: ${i.label}…`;await onPurchase(i.id,1,true);done++;}
   notice.textContent=`Đã mua ${done} món lễ hội. Bấm Đặt để trang trí vườn.`;
  }catch(e){notice.textContent=`Đã mua ${done}/${list.length} món · dừng lại: ${e.message}`;}
  finally{purchasing=false;render();}
 }
 function buyAllButton(season,all,snap,spendable,closePreview=null){
  const list=festivalSet(season,all,snap);
  if(!list.length)return null;
  const total=list.reduce((n,i)=>n+packTotal(i,1),0),short=total-spendable,name=SEASON_LABELS[season]||"lễ hội";
  let armed=false;
  const b=button("",()=>{if(!armed){armed=true;paint();return;}closePreview?.();buyAll(list);},{class:"primary store-buy-all","data-buy-season":season});
  const paint=()=>{
   b.replaceChildren(pixelIcon("coin",1),el("span",{text:short>0?`Mua cả ${name} · thiếu ${num(short)} ${CUR()}`:armed?`Bấm lần nữa: mua ${list.length} món · ${num(total)}`:`Mua cả ${name} · ${list.length} món · ${num(total)}`}));
   b.disabled=short>0||purchasing;b.setAttribute("aria-label",`Mua cả ${name}: ${list.length} món, ${num(total)} ${CUR()}`);
  };
  paint();return b;
 }

 function render(){
  const snap=wallet?.snapshot;
  const allItems=catalog();
  const spendable=Number(snap?.wallet?.spendable??0);
  const walletBal=Number(snap?.wallet?.balance??spendable);
  const bankBal=Number(snap?.wallet?.bankBalance??0);
  const sup=snap?.garden?.supplies;

  status.replaceChildren(...[
   el("div",{class:"gp-wallet",title:snap?`Ví ${num(walletBal)} G · Ngân hàng ${num(bankBal)} G`:"Giá theo cấp hiện tại. Nối ví Gringotts để mua."},[
    pixelIcon("coin",2),
    snap?el("strong",{class:"store-galleons-total",text:num(spendable)}):el("span",{class:"lock-badge is-wide"},[pixelIcon("lock",1),el("b",{text:"Nối ví"})]),
    el("small",{text:snap?(wallet?.isPreview?"Ví xem thử":CUR()):"Xem trước"}),
   ]),
   sup?el("div",{class:"store-supply-pills gp-chips"},[
    el("span",{class:"reward-chip",title:"Nước"},[pixelIcon("water",1),el("b",{text:num(sup.water||0)})]),
    el("span",{class:"reward-chip",title:"Nước phép"},[pixelIcon("boost",1),el("b",{text:num(sup.boost||0)})]),
    el("span",{class:"reward-chip",title:"Giống đã mở"},[pixelIcon("seed",1),el("b",{text:`${allItems.filter(i=>i.kind==="seed"&&!i.locked).length}/${allItems.filter(i=>i.kind==="seed").length}`})]),
   ]):null,
  ].filter(Boolean));

  cards.replaceChildren();
  tabs.replaceChildren();
  // Owner 13/11/2026: the categories gathered into a few groups; a group with several kinds shows them as small chips below.
  const counts=new Map();
  for(const[id]of categories){
   const market=snap?.market,count=id==="market"?Object.keys(market?.quality?.prices??market?.prices??{}).filter(c=>(snap.garden.progression.inventory?.[c]??0)>0).length:id==="all"?allItems.length:allItems.filter(i=>tabOf(i)===id).length;
   if(id==="market"?!market:id!=="all"&&count===0)continue;
   counts.set(id,count);
  }
  const names=new Map(categories);
  subtabs.replaceChildren();
  for(const[gid,gname,kinds]of GROUPS){
   const present=kinds.filter(k=>counts.has(k));
   if(!present.length)continue;
   const count=present.reduce((n,k)=>n+counts.get(k),0),open=kinds.includes(filter);
   const tab=button("",()=>{if(!kinds.includes(filter)){filter=present[0];cards.scrollTop=0;}render();tabs.querySelector("[aria-pressed=\"true\"]")?.focus();},{"data-kind":present.length===1?present[0]:gid,"aria-pressed":String(open),"aria-label":`${gname} (${count})`,title:gname,class:"store-tab-btn gp-tab"});
   tab.append(pixelIcon(KIND_ICONS[present[0]],2),el("span",{text:gname}),el("b",{class:"gp-tab-count",text:String(count)}));
   tabs.append(tab);
   if(open&&present.length>1)for(const k of present){
    const chip=button("",()=>{filter=k;cards.scrollTop=0;render();subtabs.querySelector("[aria-pressed=\"true\"]")?.focus();},{"data-kind":k,"aria-pressed":String(k===filter),class:"store-subtab"});
    chip.append(el("span",{text:names.get(k)}),el("b",{text:String(counts.get(k))}));
    subtabs.append(chip);
   }
  }
  subtabs.hidden=!subtabs.childElementCount;

  if(filter==="market"&&snap?.market){
   cards.append(...marketCards({market:snap.market,inventory:snap.garden.progression.inventory,items,quantities:sellQuantities,busy:purchasing,level:state.level,onOpenVipStore:()=>{filter="premium";render();tabs.querySelector('[data-kind="premium"]')?.scrollIntoView({block:"nearest",inline:"center"});},onSell:async(goods,total,what)=>{
    purchasing=true;notice.textContent="Đang xác nhận giao dịch…";render();
    try{await onSell(goods,total);notice.textContent=`Đã bán ${what}, nhận ${num(total)} Galleons.`;sellQuantities.clear();}
    catch(e){notice.textContent=e.message;}
    finally{purchasing=false;render();}
   }}));
   foldCards(cards,"market");
   return;
  }
  // Owner 13/11/2026: decorations already owned go below the ones still to buy, under «Đã có».
  const ownedDecor=new Set(snap?.garden?.decorations?.owned??[]),isOwned=i=>i.kind==="decoration"&&ownedDecor.has(i.id);
  const shown=allItems.filter(i=>onlyIds?onlyIds.includes(i.id):filter==="all"||tabOf(i)===filter).sort((a,b)=>isOwned(a)-isOwned(b));
  const firstOwned=shown.find(isOwned),ownedCount=shown.filter(isOwned).length;
  for(const item of shown){
   if(item===firstOwned&&ownedCount<shown.length)cards.append(el("p",{class:"store-owned-divider",text:`Đã có · ${ownedCount}`}));
   const isDecor=item.kind==="decoration";
   const isPass=item.kind==="pass";
   const passUntil=isPass?passUntilOf(item,snap):0;
   const passActive=passUntil>Date.now();
   const decorState=snap?.garden?.decorations;
   // Owner 21/11/2026: a decoration may be bought twice; the second is the copy `<id>~2` (server applyPurchase).
   const copies=isDecor?decorCopies(snap,item.id):0,owned=copies>0,canMore=owned&&copies<MAX_DECOR_COPIES;
   // «Đặt» opens the copy when the first piece already stands and the copy is still stored.
   const copyId=item.id+"~2",placeCopy=copies>1&&decorState.placements?.includes(item.id)&&!decorState.placements.includes(copyId);
   const slot=owned?(decorState.placements?.indexOf(item.id)??-1):-1;
   const facing=owned?decorFacingFor(decorState,item.id):"default";
   const location=slot>=0?(decorState.positions?.[item.id]?"Đang bày trong vườn":DECOR_SLOTS.find(s=>s.id===slot)?.label):null;

   const card=el("article",{class:`card store-card gp-tile kind-${item.kind}${isDecor?" decor-card":""}${passActive?" is-pass-active":""}${item.locked?" is-locked":""}`,"data-store-item":item.id});
   const packBadge=isDecor?"2 góc":isPass?`${item.durationDays||7} ngày`:`×${item.quantity}`;
   // Decorations preview either angle in the card (both are drawn views, never a mirror).
   const shownFacing=previewFacing.get(item.id)||facing;
   const artId=item.kind==="food"?item.id:item.icon||item.id;
   const artVisual=visualItemIcon(items,artId,{size:isDecor?84:56,kind:item.kind,decorAssets,badge:packBadge,facing:shownFacing});

   // Tap the picture to see it large (owner 18/11/2026); a decoration shows both angles.
   // Owner 18/11/2026 «cho thêm nút mua luôn ở đây và 1 nút mua cả lễ hội»: the preview carries the card's own buy button
   // (same label, same guard, same handler) and, for a festival piece, «Mua cả …».
   const previewActions=close=>{
    const out=[];
    if(action===buy){const b=button("",()=>{close();buy.click();},{class:"primary",disabled:buy.disabled,"aria-label":buy.getAttribute("aria-label")});b.append(...[...buy.childNodes].map(n=>n.cloneNode(true)));out.push(b);}
    const all=seasonOf(item)&&snap?buyAllButton(seasonOf(item),allItems,snap,spendable,close):null;
    if(all)out.push(all);
    return out;
   };
   const head=previewable(el("div",{class:"gp-tile-art"},[artVisual]),item.label,size=>(isDecor?["default","right"]:[shownFacing]).map(facing=>visualItemIcon(items,artId,{size,kind:item.kind,decorAssets,facing})),isDecor?2:1,previewActions);
   const angleBtn=isDecor?iconButton("replay",`Xem góc ${shownFacing==="right"?"trái":"phải"} của ${item.label}`,()=>{previewFacing.set(item.id,shownFacing==="right"?"default":"right");render();},{class:"gp-step store-angle-btn","data-store-angle":item.id}):null;
   // An item the HPVN server lists without selling (`forSale: false`: switched off in the ACP or waiting for its price).
   const pendingPrice=item.forSale===false;
   const remaining=item.dailyRemaining??item.dailyLimit;
   const tiered=Boolean(item.overflowMultiplier);
   // Premium items: no purchase cap, the stock cap bounds a bundle (×30 at most).
   const room=item.stockCap?Math.max(0,item.stockCap-stockOf(item,snap)):null;
   const max=item.bundles?Math.max(1,Math.min(30,room??30)):Math.max(1,tiered?item.dailyLimit:Math.min(remaining||1,item.dailyLimit));
   let count=Math.min(max,quantities.get(item.id)||1);
   const totalCost=()=>packTotal(item,count);
   const unit=unitOf(item);
   const canBuy=()=>snap&&!pendingPrice&&!purchasing&&!passActive&&(isDecor?copies<MAX_DECOR_COPIES:!item.owned)&&room!==0&&(tiered||item.bundles||isDecor||isPass||remaining!==0)&&spendable>=totalCost();
   const buyLabel=()=>owned?"Đặt "+item.label:`Mua ${count} ${unit} ${item.label} · ${num(totalCost())} ${CUR()}`;

   const purchase=async()=>{
     if(purchasing)return;
     purchasing=true;notice.textContent="Đang xác nhận giao dịch…";
     const n=count;render();
     try{
      await onPurchase(item.id,n);
      notice.textContent=isDecor?"Đã có "+item.label+". Bấm Đặt để trang trí vườn.":isPass?`Đã kích hoạt ${item.label} trong ${item.durationDays||7} ngày!`:"Đã mua "+n+" "+unit+" "+item.label+".";
      if(onlyIds?.length===1&&!isDecor){purchasing=false;close();return;}
     }catch(e){
      notice.textContent=e.message;
      // The price moved (a sale ended or began, the ACP changed it): show the server's price now, never the old one.
      if(e.reason==="price-changed"&&onRefresh){try{await onRefresh();const now=wallet?.snapshot?.catalog?.find(i=>i.id===item.id);notice.textContent=now?`Giá vừa đổi: ${n} ${unit} ${item.label} giờ là ${num(packTotal(now,n))} Galleons. Bấm mua lại nếu đồng ý.`:e.message;}catch{}}
     }finally{
      purchasing=false;render();
     }
    };
   const buy=button("",()=>{
     if(purchasing)return;
     if(owned){close();onDecorate?.(placeCopy?{...item,id:copyId,label:item.label+" · bản 2"}:item);return;}
     purchase();
    },{class:owned?"primary store-owned-action":"primary store-buy-btn"});
   const more=canMore&&snap&&!pendingPrice&&!item.locked?button("",purchase,{class:"store-buy-btn store-more-btn"}):null;
   const paintBuy=()=>{
    const short=snap&&!owned?Math.max(0,totalCost()-spendable):0;
    buy.replaceChildren(...(owned?[pixelIcon("scenery",2),el("span",{text:"Đặt"})]:[pixelIcon("coin",1),el("span",{text:short?`Thiếu ${num(short)} ${CUR()}`:num(totalCost())})]));
    buy.setAttribute("aria-label",buyLabel());buy.title=short?`Thiếu ${num(short)} ${CUR()}`:buyLabel();
    buy.disabled=owned?false:!canBuy();
    if(more){
     const lack=Math.max(0,totalCost()-spendable),label=`Mua thêm 1 ${item.label} · ${num(totalCost())} ${CUR()}`;
     more.replaceChildren(pixelIcon("coin",1),el("span",{text:lack?`Thiếu ${num(lack)}`:"Mua thêm"}));
     more.setAttribute("aria-label",label);more.title=lack?`Thiếu ${num(lack)} ${CUR()}`:label;more.disabled=!canBuy();
    }
   };

   const qtyValue=el("output",{class:"gp-qty-value","aria-live":"polite"});
   const paintQty=()=>{qtyValue.replaceChildren(el("b",{text:num(count)}),el("small",{text:`×${item.quantity}`}));qtyValue.title=`${count} ${unit} · ${count*item.quantity} phần`;minus.disabled=!snap||purchasing||count<=1;plus.disabled=!snap||purchasing||count>=max;};
   const step=d=>pick(Math.min(max,Math.max(1,count+d)));
   // Gói ×5/×10/×30 (−10/20/30%), only those the stock cap still allows.
   // «Tối đa» (owner 17/11/2026): the rest of today's normal-price packs (bundles: the most allowed) the Galleons cover.
   const bundleRow=(item.bundles||!isDecor&&item.kind!=="nest"&&!isPass)&&snap&&!item.locked&&!pendingPrice&&room!==0&&max>1?el("div",{class:"store-bundles gp-chips",role:"group","aria-label":"Gói mua nhiều "+item.label}):null;
   const most=()=>{let n=tiered?Math.min(max,remaining):max;while(n>1&&packTotal(item,n)>spendable)n--;return n;};
   const pick=n=>{count=n;quantities.set(item.id,n);paintQty();paintBuy();paintBundles();};
   const paintBundles=()=>{if(!bundleRow)return;const top=most();bundleRow.replaceChildren(...(item.bundles?BUNDLE_SIZES.filter(n=>n>1&&n<=max):[]).map(n=>button(`×${n} −${bundlePercent(n)}%`,()=>pick(n),{class:"store-bundle-chip gp-chip","aria-pressed":String(count===n),"aria-label":`Gói ${n} ${unit}, giảm ${bundlePercent(n)}%`})),
    ...(top>1?[button(`Tối đa ×${num(top)}`,()=>pick(top),{class:"store-bundle-chip gp-chip","aria-pressed":String(count===top),"aria-label":`Mua tối đa ${num(top)} ${unit} ${item.label}`})]:[]));};
   const minus=iconButton("minus","Bớt 1 "+unit+" "+item.label,()=>step(-1),{class:"gp-step"});
   const plus=iconButton("plus","Thêm 1 "+unit+" "+item.label,()=>step(1),{class:"gp-step"});
   paintQty();paintBuy();paintBundles();

   const angleTag=facing==="right"?"Góc nhìn qua phải":"Góc hiện tại";
   const quota=item.stockCap?`Dùng ${item.usesPerDay}/ngày`:isPass?(passActive?"Không cộng dồn":`Hiệu lực ${item.durationDays||7} ngày`):item.kind==="nest"?"Vĩnh viễn":isDecor?(owned?(location?`${location} · ${angleTag}`:"Đang cất"):""):tiered?(snap&&remaining===0?`Quá ${num(item.dailyLimit)} ${unit} · giá ×${item.overflowMultiplier}`:`Còn ${num(snap?remaining:item.dailyLimit)}/${num(item.dailyLimit)} giá thường`):(snap?`Còn ${remaining}/${item.dailyLimit} hôm nay`:`${item.dailyLimit} ${unit}/ngày`);
   const descText=isDecor?(DECOR_COPY[item.id]||item.description):item.description;
   const special=item.collection===SPECIAL_COLLECTION;
   card.title=descText;
   const unitPrice=item.sale?packTotal(item,1):item.price;
   const price=isDecor?(owned&&!canMore?null:coinChip(unitPrice,pendingPrice?"đề xuất":"")):coinChip(unitPrice,"/"+unit);
   if(item.sale&&price)price.prepend(el("s",{class:"gp-price-was",text:num(item.price)}));
   // A real sale with its real end (roadmap §10.3); the store clock below keeps the minutes true.
   const saleBadge=item.sale?el("span",{class:"store-sale-badge","data-ends":String(item.sale.endsAt),title:item.sale.title,text:`−${item.sale.percent}% ${item.sale.title} · ${saleLeft(item.sale)}`}):null;
   let action;
   if(item.locked)action=el("span",{class:"lock-badge is-wide",role:"img","aria-label":item.locked,title:item.locked},[pixelIcon("lock",1),el("b",{text:item.locked})]);
   else if(!snap)action=el("span",{class:"lock-badge is-wide",role:"img","aria-label":"Cần nối ví Gringotts để mua",title:"Cần nối ví Gringotts để mua"},[pixelIcon("lock",1),el("b",{text:"Nối ví"})]);
   else if(!owned&&pendingPrice)action=el("span",{class:"lock-badge is-wide",role:"img","aria-label":"Giá đang chờ duyệt, chưa bán",title:"Giá đang chờ duyệt, chưa bán"},[pixelIcon("lock",1),el("b",{text:"Chờ duyệt giá"})]);
   else if(item.kind==="nest"&&item.owned)action=el("span",{class:"gp-state",text:"Đã có"});
   else if(isPass&&passActive)action=el("span",{class:"gp-state is-pass-active","data-pass-until":String(passUntil),text:`Đang dùng · ${passTimeLeft(passUntil).replace(/^còn /,"")}`});
   else if(room===0)action=el("span",{class:"gp-state",text:"Kho đầy"});
   else if(!owned&&!tiered&&!item.bundles&&!isPass&&remaining===0)action=el("span",{class:"gp-state",text:"Hết hôm nay"});
   else action=buy;
   const isSubNote=(special||item.season)&&!owned;
   const stockNoteText=isSubNote?(item.season?`Chỉ bán trong ${SEASON_LABELS[item.season]||"mùa lễ hội"}`:`${BOOK_TITLES[item.book]||""} · ch. ${item.chapter}`):ownedStockText(item,snap);
   const perkNote=isPass&&PASS_PERKS[item.id]?el("p",{class:"store-pass-perk",text:PASS_PERKS[item.id]}):null;
   card.append(head,...(angleBtn?[angleBtn]:[]),...(saleBadge?[saleBadge]:[]),
    el("strong",{class:"gp-tile-name",text:item.label}),
    el("small",{class:`gp-tile-sub store-stock-note${!isSubNote&&!isDecor&&stockNoteText?" is-stock-pill":""}${passActive?" is-pass-pill":""}`,text:stockNoteText}),
    ...(perkNote?[perkNote]:[]),
    el("div",{class:"store-meta-row"},[price,el("small",{class:owned?"meta decor-owned":"meta",text:quota})]),
    ...(bundleRow?[bundleRow]:[]),
    el("div",{class:"store-action-row gp-tile-actions"},isDecor||item.kind==="nest"||isPass||!snap||item.locked?(more&&action===buy?[action,more]:[action]):[el("div",{class:"gp-stepper",role:"group","aria-label":"Số "+unit+" "+item.label},[minus,qtyValue,plus]),action]));
   const state=owned||item.kind==="nest"&&item.owned?"is-ok":item.locked||room===0?"is-off":"";
   cards.append(asSlot(card,visualItemIcon(items,artId,{size:52,kind:item.kind,decorAssets,facing:shownFacing}),owned?"Đã có":pendingPrice?"":shortNum(unitPrice),state));
  }
  if(!only)foldCards(cards,"store");
  if(!cards.childElementCount){
   cards.append(el("p",{class:"empty",text:"Chưa có vật tư thuộc nhóm này ở cấp hiện tại."}));
  }
  if(filter==="festival"&&snap&&!onlyIds){
   const row=[...new Set(allItems.map(seasonOf).filter(Boolean))].map(season=>buyAllButton(season,allItems,snap,spendable)).filter(Boolean);
   if(row.length)cards.prepend(el("div",{class:"store-buy-all-row"},row));
  }
 }
 cards.setAttribute("aria-label","Danh mục cửa hàng");
 if(only)heading.querySelector("h2").textContent=onlyIds.length>1?"Hạt cần mua":catalog().find(i=>i.id===onlyIds[0])?.label??"Cửa hàng";
 // `need` (units short, e.g. a meal's missing portions): the popup opens with enough packs to cover it.
 if(onlyIds?.length===1&&need>0)quantities.set(onlyIds[0],Math.ceil(need/(catalog().find(i=>i.id===onlyIds[0])?.quantity||1)));
 box.append(heading,status,...(only?[]:[tabs,subtabs]),notice,cards);
 overlay.append(shade,box);
 $("gameShell").append(overlay);
 render();
 // Phone tabs scroll sideways: bring a far tab («Lễ hội», «Đặc biệt») into view on open.
 tabs.querySelector("[aria-pressed=\"true\"]")?.scrollIntoView({block:"nearest",inline:"center"});
 // A sale that ends while the store is open: reload the catalog so price and button show the price the server takes.
 let refreshing=false;const refreshPrices=()=>{if(refreshing||purchasing||!onRefresh)return;refreshing=true;onRefresh().then(()=>{if(overlay.isConnected)render();},()=>{}).finally(()=>{refreshing=false;});};
 const tick=()=>{for(const badge of box.querySelectorAll("[data-ends]")){const ends=Number(badge.dataset.ends);if(ends<=Date.now()){badge.textContent="Đợt sale đã hết";badge.classList.add("is-over");refreshPrices();}else badge.textContent=badge.textContent.replace(/ · .*$/,` · ${saleLeft({endsAt:ends})}`);}for(const passEl of box.querySelectorAll("[data-pass-until]")){const until=Number(passEl.dataset.passUntil);if(until<=Date.now()){refreshPrices();}else passEl.textContent=`Đang dùng · ${passTimeLeft(until).replace(/^còn /,"")}`;}};
 tick();clock=setInterval(tick,30000);
 heading.querySelector("button").focus();
 overlay.addEventListener("keydown",e=>{
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();}
  if(e.key==="Tab"){
   const f=[...box.querySelectorAll("button:not(:disabled)")],first=f[0],last=f.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });
}

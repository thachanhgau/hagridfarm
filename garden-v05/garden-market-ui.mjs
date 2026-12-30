import {el,button,num,visualItemIcon} from "./ui-utils.mjs?v=27.1.33";
import {pixelIcon,iconButton} from "./pixel-icons.mjs?v=27.1.33";
import {CROP,CREATURE} from "./balance-data.mjs?v=27.1.33";
import {asSlot,shortNum} from "./bag-ui.mjs?v=27.1.33";

// Quầy chợ bác Hagrid (owner 26/10/2026; rules on the HPVN server, functions/games/garden-market-core.js):
// from level 25 Gringotts buys what the garden grows, `week.cap` Galleons a VN week (owner 30/12/2026). The first `week.good`
// crops and fruit and the first `week.produce` creature produce pay this member's price (`quality.prices`: ×2/×3/×4 by mastery
// tier, ×2 while the creature is happy), everything after them `rest` (1 G unless listed), with no limit on pieces. Pond fish
// (`dayIds`) keep `perCropDaily` of a kind a day at one price. The server sends every number; this only draws the cards.
const TIER=["","Tập sự","Thạo nghề","Bậc thầy"];
const labelOf=id=>id.startsWith("produce_")?CREATURE[id.slice(8)]?.produce||id:CROP[id]?.label||id;
export function marketCards({market,inventory,items,quantities,busy,onSell}){
 if(!market.open)return [el("p",{class:"empty",text:`Quầy chợ bác Hagrid mở từ cấp ${market.unlockLevel}. Lên cấp rồi mang nông sản tới bán lấy Galleons.`})];
 const q=market.quality,week=market.week,left=pool=>Math.max(0,week[pool].cap-week[pool].used),room=Math.max(0,week.cap-week.earned);
 const headerRows=[el("p",{class:"meta market-day",role:"status"},[
  el("span",{text:`Tuần này ${num(week.earned)}/${num(week.cap)} G`}),el("span",{text:`Giá ngon còn ${num(left("good"))} nông sản, ${num(left("produce"))} sản vật`})])];
 // What each good pays now: its own price while its pool has good pieces left, then the rest price.
 const goods=Object.keys(q.prices).filter(id=>(inventory?.[id]??0)>0).map(id=>{
  const day=market.dayIds.includes(id),good=day?Infinity:left(id.startsWith("produce_")?"produce":"good"),price=q.prices[id],rest=Math.min(price,market.rest[id]??1);
  return {id,day,good,price,rest,now:good>0?price:rest};
 }).sort((a,b)=>b.now-a.now);
 if(!goods.length)return [...headerRows,el("p",{class:"empty",text:"Kho chưa có gì để bán."})];
 return [...headerRows,...goods.map(({id,day,good,price,rest,now})=>{
  const label=labelOf(id),have=inventory[id];
  const dayLeft=day?Math.max(0,market.perCropDaily-(market.sold?.[id]||0)):Infinity;
  const grade=now!==price?"":id.startsWith("produce_")?(q.happy.includes(id.slice(8))?"Bé vui ×2":""):q.tiers[id]?`${TIER[q.tiers[id]]} ×${price/market.prices[id]}`:"";
  const worth=n=>Math.min(n,good)*price+Math.max(0,n-good)*rest;
  const affordable=good*price>=room?Math.floor(room/price):good+Math.floor((room-good*price)/rest);
  const max=Math.min(have,dayLeft,affordable);
  let count=Math.max(Math.min(max,1),Math.min(max,quantities.get(id)||1));
  // Owner 13/11/2026: the amount can be typed; the field keeps what is typed until it loses focus, then shows the clamped count.
  const input=el("input",{type:"number",inputmode:"numeric",pattern:"[0-9]*",min:"1",max:String(Math.max(1,max)),class:"market-qty-input","aria-label":"Số "+label+" muốn bán"});
  input.addEventListener("input",()=>{const n=parseInt(input.value,10);if(Number.isFinite(n))set(n,false);});
  input.addEventListener("change",()=>set(parseInt(input.value,10)||1));
  input.addEventListener("focus",()=>input.select());
  const sell=button("",()=>{if(!busy&&count>0)onSell({[id]:count},worth(count),`${count} ${label}`);},{class:"primary store-buy-btn","data-market-sell":id});
  const minus=iconButton("minus","Bớt 1 "+label,()=>set(count-1),{class:"gp-step"});
  const plus=iconButton("plus","Thêm 1 "+label,()=>set(count+1),{class:"gp-step"});
  const all=button("Tối đa",()=>set(max),{class:"store-bundle-chip gp-chip","aria-label":`Bán tối đa ${max} ${label}`});
  const stock=el("small");
  function paint(write=true){
   const text=`Bán ${count} ${label} · ${num(worth(count))} Galleons`;
   stock.textContent=[`Kho ${num(have)}`,count>good&&good>0?`${num(good)} cái giá ${num(price)} G, ${num(count-good)} cái giá ${num(rest)} G`:grade,day&&max>0?`còn ${dayLeft}/${market.perCropDaily} hôm nay`:""].filter(Boolean).join(" · ");
   if(write)input.value=String(count);input.disabled=busy||max<1;
   sell.replaceChildren(pixelIcon("coin",1),el("span",{text:"+"+num(worth(count))}));
   sell.setAttribute("aria-label",text);sell.title=text;
   sell.disabled=busy||count<1;minus.disabled=busy||count<=1;plus.disabled=busy||count>=max;all.disabled=busy||count>=max;
  }
  function set(n,write=true){count=Math.min(max,Math.max(Math.min(max,1),n));quantities.set(id,count);paint(write);}
  paint();
  const note=dayLeft===0?"Hết lượt hôm nay":"Quầy hết tiền tuần này";
  // One row per good (owner 13/11/2026): art · name, price, stock · then the amount and the sell button.
  return asSlot(el("article",{class:`market-row${max<1?" is-locked":""}`,"data-market-crop":id},[
   el("div",{class:"market-art"},[visualItemIcon(items,id,{size:40,kind:id.startsWith("produce_")?"produce":"harvest",badge:`×${num(have)}`})]),
   el("div",{class:"market-copy"},[
    el("strong",{text:label}),
    el("span",{class:"gp-price"},[pixelIcon("coin",1),el("b",{text:num(now)}),el("small",{text:"/cái"})]),
    stock,
   ]),
   max<1?el("span",{class:"gp-state",text:note}):el("div",{class:"market-actions"},[el("div",{class:"gp-stepper",role:"group","aria-label":"Số "+label+" muốn bán"},[minus,input,plus]),all,sell]),
  ]),visualItemIcon(items,id,{size:44,kind:id.startsWith("produce_")?"produce":"harvest"}),shortNum(now),max<1?"is-off":"");
 })];
}

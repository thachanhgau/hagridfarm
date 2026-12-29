import {el,button,num,visualItemIcon} from "./ui-utils.mjs?v=27.1.33";
import {pixelIcon,iconButton} from "./pixel-icons.mjs?v=27.1.33";
import {CROP,CREATURE} from "./balance-data.mjs?v=27.1.33";
import {asSlot,shortNum} from "./bag-ui.mjs?v=27.1.33";

// Quầy chợ bác Hagrid (owner 26/10/2026; rules on the HPVN server, functions/games/garden-market-core.js):
// from level 25 Gringotts buys harvested crops, at most `perCropDaily` of a crop and `dailyCap` Galleons a
// VN day. The server sends prices and today's counts in `snapshot.market`; this only draws the cards.
// Hàng giá cao (owner 06/11/2026): `market.quality` holds this member's price of each crop (×2/×4/×8 by mastery
// tier) and creature produce (×2 while happy); those in `premiumIds` share their own cap `quality.cap`.
const TIER=["","Tập sự","Thạo nghề","Bậc thầy"];
const labelOf=id=>id.startsWith("produce_")?CREATURE[id.slice(8)]?.produce||id:CROP[id]?.label||id;
export function marketCards({market,inventory,items,quantities,busy,onSell}){
 if(!market.open)return [el("p",{class:"empty",text:`Quầy chợ bác Hagrid mở từ cấp ${market.unlockLevel}. Lên cấp rồi mang nông sản tới bán lấy Galleons.`})];
 const q=market.quality||{prices:market.prices,premiumIds:[],cap:0,earned:0,tiers:{},happy:[]};
 const premium=new Set(q.premiumIds);
 const normalLeft=Math.max(0,market.dailyCap-market.earned),premiumLeft=Math.max(0,q.cap-q.earned);
 const headerRows=[el("p",{class:"meta market-day",role:"status",text:`Thường ${num(market.earned)}/${num(market.dailyCap)} G · Giá cao ${num(q.earned)}/${num(q.cap)} G`})];
 const goods=Object.keys(q.prices).filter(id=>(inventory?.[id]??0)>0);
 if(!goods.length)return [...headerRows,el("p",{class:"empty",text:"Kho chưa có gì để bán."})];
 return [...headerRows,...goods.map(id=>{
  const price=q.prices[id],label=labelOf(id),have=inventory[id];
  const left=Math.max(0,market.perCropDaily-(market.sold?.[id]||0));
  const capLeft=premium.has(id)?premiumLeft:normalLeft;
  const grade=id.startsWith("produce_")?(q.happy.includes(id.slice(8))?"Bé vui ×2":""):q.tiers[id]?`${TIER[q.tiers[id]]} ×${price/market.prices[id]}`:"";
  const max=Math.min(have,left,Math.floor(capLeft/price));
  let count=Math.max(Math.min(max,1),Math.min(max,quantities.get(id)||1));
  // Owner 13/11/2026: the amount can be typed; the field keeps what is typed until it loses focus, then shows the clamped count.
  const input=el("input",{type:"number",inputmode:"numeric",pattern:"[0-9]*",min:"1",max:String(Math.max(1,max)),class:"market-qty-input","aria-label":"Số "+label+" muốn bán"});
  input.addEventListener("input",()=>{const n=parseInt(input.value,10);if(Number.isFinite(n))set(n,false);});
  input.addEventListener("change",()=>set(parseInt(input.value,10)||1));
  input.addEventListener("focus",()=>input.select());
  const sell=button("",()=>{if(!busy&&count>0)onSell({[id]:count},count*price,`${count} ${label}`);},{class:"primary store-buy-btn","data-market-sell":id});
  const minus=iconButton("minus","Bớt 1 "+label,()=>set(count-1),{class:"gp-step"});
  const plus=iconButton("plus","Thêm 1 "+label,()=>set(count+1),{class:"gp-step"});
  const all=button("Tối đa",()=>set(max),{class:"store-bundle-chip gp-chip","aria-label":`Bán tối đa ${max} ${label}`});
  function paint(write=true){
   const text=`Bán ${count} ${label} · ${num(count*price)} Galleons`;
   if(write)input.value=String(count);input.disabled=busy||max<1;
   sell.replaceChildren(pixelIcon("coin",1),el("span",{text:"+"+num(count*price)}));
   sell.setAttribute("aria-label",text);sell.title=text;
   sell.disabled=busy||count<1;minus.disabled=busy||count<=1;plus.disabled=busy||count>=max;all.disabled=busy||count>=max;
  }
  function set(n,write=true){count=Math.min(max,Math.max(Math.min(max,1),n));quantities.set(id,count);paint(write);}
  paint();
  const note=(left===0?"Hết lượt hôm nay":capLeft<price?(premium.has(id)?"Hết hạn mức hàng giá cao":"Quầy hết tiền hôm nay"):`còn ${left}/${market.perCropDaily}`);
  // One row per good (owner 13/11/2026): art · name, price, stock · then the amount and the sell button.
  return asSlot(el("article",{class:`market-row${max<1?" is-locked":""}`,"data-market-crop":id},[
   el("div",{class:"market-art"},[visualItemIcon(items,id,{size:40,kind:id.startsWith("produce_")?"produce":"harvest",badge:`×${num(have)}`})]),
   el("div",{class:"market-copy"},[
    el("strong",{text:label}),
    el("span",{class:"gp-price"},[pixelIcon("coin",1),el("b",{text:num(price)}),el("small",{text:"/cái"})]),
    el("small",{text:`Kho ${num(have)}${grade?" · "+grade:""}${premium.has(id)?" · giá cao":""}${max<1?"":" · "+note}`}),
   ]),
   max<1?el("span",{class:"gp-state",text:note}):el("div",{class:"market-actions"},[el("div",{class:"gp-stepper",role:"group","aria-label":"Số "+label+" muốn bán"},[minus,input,plus]),all,sell]),
  ]),visualItemIcon(items,id,{size:44,kind:id.startsWith("produce_")?"produce":"harvest"}),shortNum(price),max<1?"is-off":premium.has(id)?"is-gift":"");
 })];
}

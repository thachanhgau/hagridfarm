import {el,button,num,visualItemIcon} from "./ui-utils.mjs?v=27.1.10";
import {pixelIcon,iconButton} from "./pixel-icons.mjs?v=27.1.10";
import {CROP,CREATURE} from "./balance-data.mjs?v=27.1.10";
import {passTimeLeft} from "./premium-products.mjs?v=27.1.10";

// Quầy chợ bác Hagrid (owner 26/10/2026; rules on the HPVN server, functions/games/garden-market-core.js):
// from level 25 Gringotts buys harvested crops, at most `perCropDaily` of a crop and `dailyCap` Galleons a
// VN day. The server sends prices and today's counts in `snapshot.market`; this only draws the cards.
// Xả kho (owner 28/10/2026): while `market.clearance` holds, one button sells the whole crop barn once, past
// both limits; it asks for a second tap because it cannot be undone.
// Hàng giá cao (owner 06/11/2026): `market.quality` holds this member's price of each crop (×2/×4/×8 by mastery
// tier) and creature produce (×2 while happy); those in `premiumIds` share their own cap `quality.cap`.
// Thẻ buôn bán cao cấp (owner 28/11/2026, level 250+, 7 days): `market.tradePass.active` lifts the per-crop 100
// cap and raises the combined daily cap across every crop and produce grade to 1,000,000 G/day.
const TIER=["","Tập sự","Thạo nghề","Bậc thầy"];
const labelOf=id=>id.startsWith("produce_")?CREATURE[id.slice(8)]?.produce||id:CROP[id]?.label||id;
export function marketCards({market,inventory,items,quantities,busy,onSell,level=0,onOpenVipStore=null}){
 if(!market.open)return [el("p",{class:"empty",text:`Quầy chợ bác Hagrid mở từ cấp ${market.unlockLevel}. Lên cấp rồi mang nông sản tới bán lấy Galleons.`})];
 const q=market.quality||{prices:market.prices,premiumIds:[],cap:0,earned:0,tiers:{},happy:[]};
 const premium=new Set(q.premiumIds);
 const tp=market.tradePass?.active&&(!market.tradePass.until||market.tradePass.until>Date.now())?market.tradePass:null;
 const tradeCap=Number(tp?.cap||1000000);
 const tradeEarned=Number(tp?.earned??(market.earned+q.earned));
 const tradeLeft=Math.max(0,tradeCap-tradeEarned);
 const normalLeft=Math.max(0,market.dailyCap-market.earned),premiumLeft=Math.max(0,q.cap-q.earned);
 const headerRows=[];
 if(tp){
  const pct=Math.min(100,Math.round(tradeEarned/Math.max(1,tradeCap)*100));
  const timeText=tp.until?passTimeLeft(tp.until):"7 ngày";
  headerRows.push(el("div",{class:"market-vip-banner",role:"status"},[
   el("div",{class:"market-vip-art"},[visualItemIcon(items,"trade_pass",{size:42,kind:"pass"})]),
   el("div",{class:"market-vip-copy"},[
    el("div",{class:"market-vip-head"},[
     el("strong",{text:"Thẻ buôn bán cao cấp"}),
     el("span",{class:"market-vip-timer",text:timeText}),
    ]),
    el("div",{class:"market-vip-bar","aria-hidden":"true"},[el("i",{style:`width:${pct}%`})]),
    el("small",{text:`Đã bán ${num(tradeEarned)} / ${num(tradeCap)} G hôm nay (mọi cấp) · bỏ giới hạn ${market.perCropDaily} món/loại`}),
   ]),
  ]));
 }else{
  headerRows.push(el("p",{class:"meta market-day",role:"status",text:`Hôm nay quầy đã trả ${num(market.earned)}/${num(market.dailyCap)} G hàng thường · ${num(q.earned)}/${num(q.cap)} G hàng giá cao · mỗi loại tối đa ${market.perCropDaily}.`}));
  if(level>=250&&onOpenVipStore){
   headerRows.push(el("div",{class:"market-vip-upsell"},[
    el("div",{class:"market-vip-upsell-copy"},[
     visualItemIcon(items,"trade_pass",{size:30,kind:"pass"}),
     el("span",{text:"Thẻ buôn bán cao cấp (7 ngày) · nâng trần bán mọi cấp lên 1.000.000 G/ngày"}),
    ]),
    button("Xem thẻ",onOpenVipStore,{class:"store-bundle-chip gp-chip"}),
   ]));
  }
 }
 const crops=Object.keys(market.prices).filter(id=>(inventory?.[id]??0)>0);
 const goods=Object.keys(q.prices).filter(id=>(inventory?.[id]??0)>0);
 if(!goods.length)return [...headerRows,el("p",{class:"empty",text:"Kho chưa có nông sản hay sản vật để bán. Gặt, thu sản vật rồi quay lại nhé."})];
 return [...headerRows,...clearanceRow({market,inventory,crops,busy,onSell}),...goods.map(id=>{
  const price=q.prices[id],label=labelOf(id),have=inventory[id];
  const left=tp?have:Math.max(0,market.perCropDaily-(market.sold?.[id]||0));
  const capLeft=tp?tradeLeft:(premium.has(id)?premiumLeft:normalLeft);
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
  const note=tp?(capLeft<price?"Đạt trần 1.000.000 G hôm nay":"Không giới hạn/loại"):(left===0?"Hết lượt hôm nay":capLeft<price?(premium.has(id)?"Hết hạn mức hàng giá cao":"Quầy hết tiền hôm nay"):`Còn ${left}/${market.perCropDaily} hôm nay`);
  // One row per good (owner 13/11/2026): art · name, price, stock · then the amount and the sell button.
  return el("article",{class:`market-row${max<1?" is-locked":""}`,"data-market-crop":id},[
   el("div",{class:"market-art"},[visualItemIcon(items,id,{size:40,kind:id.startsWith("produce_")?"produce":"harvest",badge:`×${num(have)}`})]),
   el("div",{class:"market-copy"},[
    el("strong",{text:label}),
    el("span",{class:"gp-price"},[pixelIcon("coin",1),el("b",{text:num(price)}),el("small",{text:"/cái"})]),
    el("small",{text:`Kho ${num(have)}${grade?" · "+grade:""}${premium.has(id)?" · hàng giá cao":""}${max<1?"":" · "+note}`}),
   ]),
   max<1?el("span",{class:"gp-state",text:note}):el("div",{class:"market-actions"},[el("div",{class:"gp-stepper",role:"group","aria-label":"Số "+label+" muốn bán"},[minus,input,plus]),all,sell]),
  ]);
 })];
}

function clearanceRow({market,inventory,crops,busy,onSell}){
 if(!market.clearance)return [];
 const pieces=crops.reduce((n,id)=>n+inventory[id],0),total=crops.reduce((n,id)=>n+inventory[id]*market.prices[id],0);
 let armed=false,timer;
 const tiers=crops.map(id=>(market.quality?.prices?.[id]||market.prices[id])/market.prices[id]).filter(n=>n>1);
 const warning=tiers.length?` · giá thường · mất ×${Math.max(...tiers)} hàng giá cao`:"";
 function disarm(){clearTimeout(timer);armed=false;paint();}
 const go=button("",()=>{if(busy)return;if(!armed){armed=true;timer=setTimeout(disarm,4000);paint();return;}disarm();onSell(null,total,`cả kho (${num(pieces)} nông sản)`);},{class:"primary store-buy-btn","data-market-clear":""});
 function paint(){go.replaceChildren(pixelIcon("coin",1),el("span",{text:armed?`Bấm lần nữa · +${num(total)}`:`Bán hết · +${num(total)}`}));go.disabled=busy;go.setAttribute("aria-label",`Xả kho: bán hết ${num(pieces)} nông sản lấy ${num(total)} Galleons, một lần duy nhất`);}
 go.addEventListener("blur",disarm);
 paint();
 return [el("div",{class:"market-clear"},[el("span",{class:"meta",text:`Xả kho 1 lần · ${num(pieces)} nông sản · không tính hạn mức${warning}`}),go])];
}

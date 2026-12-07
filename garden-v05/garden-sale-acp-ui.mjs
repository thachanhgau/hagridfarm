// ACP of Khu Vườn Hagrid, inside the game, for HPH (owner 23/10/2026, widened 28/10/2026, HPH instead of KTV Gia Tinh 09/11/2026; the server
// checks the account on every call: manageHagridGardenSales). Tabs: Sale (the four scheduled programs on/off, hand
// sales up to 90% on any item, owner 10/11/2026), Bảng giá (price, on sale, limits of every store item), Quầy chợ (unlock level, caps, buying
// prices), Tặng đồ (store goods into one member's garden) and Đốt vườn (owner 01/11/2026: set a member's garden on
// fire, picture only or burning the crops, for minutes, hours or days; garden-fire-core on the server) and Quyền HPH (owner 09/11/2026: jump a garden up to a level; take every decoration free). An empty box means the code value, shown as its hint.
import {$,el,num,button} from './ui-utils.mjs?v=27.1.10';
import {iconButton} from './pixel-icons.mjs?v=27.1.10';

const SCOPE_LABELS = Object.freeze({all:'Món có sale định kỳ',store:'Cả cửa hàng',crop:'Vật phẩm cây',creature:'Vật phẩm sinh vật, Ổ ấm',festival:'Đồ lễ hội',special:'Sản phẩm đặc biệt',items:'Chọn món'});
const WEEKDAYS = ['CN','T2','T3','T4','T5','T6','T7'];
const TABS = [['sale','Sale'],['store','Bảng giá'],['market','Quầy chợ'],['gift','Tặng đồ'],['fire','Đốt vườn'],['level','Quyền HPH']];
const FIRE_MODES = [['visual','Chỉ hình'],['real','Cháy thật']];
const FIRE_UNITS = [['m','Phút',1],['h','Giờ',60],['d','Ngày',1440]];
const GROUPS = [['seed','Hạt giống',i=>i.kind==='seed'],['supply','Vật tư',i=>['water','food','boost','spring'].includes(i.kind)],['premium','Cao cấp',i=>['premium','nest','pass'].includes(i.kind)],
 ['decor','Trang trí',i=>i.kind==='decoration'&&!i.collection],['special','Đặc biệt',i=>i.collection==='special'],['festival','Lễ hội',i=>i.collection==='festival']];
const ITEM_FIELDS = [['price','Giá (G)'],['dailyLimit','Mua/ngày'],['stockCap','Trữ tối đa'],['usesPerDay','Dùng/ngày']];
const MARKET_FIELDS = [['level','Mở từ cấp'],['dailyCap','Trần G/ngày'],['perCropDaily','Mỗi loại/ngày'],['premiumCap','Trần hàng giá cao/ngày'],['premiumCapMaster','Trần khi có Bậc thầy']];
const fold = text => String(text||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d');
// Vietnam time typed as DD/MM/YYYY HH:mm (24 h): datetime-local followed the device locale and showed AM/PM.
export const toLocal = ms => {if(!Number.isFinite(ms))return "";const d=new Date(ms+7*3600000),p=n=>String(n).padStart(2,'0');return `${p(d.getUTCDate())}/${p(d.getUTCMonth()+1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;};
export const foldText = fold;
export const fromLocal = value => {const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/.exec(value.trim());if(!m)return NaN;const [,d,mo,y,h,mi]=m,ms=Date.parse(`${y}-${mo.padStart(2,'0')}-${d.padStart(2,'0')}T${h.padStart(2,'0')}:${mi}:00+07:00`);return toLocal(ms)===`${d.padStart(2,'0')}/${mo.padStart(2,'0')}/${y} ${h.padStart(2,'0')}:${mi}`?ms:NaN;};
const when = ms => {const d=new Date(ms+7*3600000);return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth()+1} ${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`;};

export function createSaleAcp({call,notify}){
 let view=null,draft=null,saving=false,tab='sale',group='seed',search='',pickSearch='',gift={username:'',itemId:'',quantity:1,query:''},fire={username:'',mode:'visual',amount:1,unit:'h'},jump={username:'',level:''};
 const body=el('div',{class:'acp-body'}),status=el('p',{class:'meta',role:'status','aria-live':'polite'});
 const dialog=el('dialog',{id:'saleAcp',class:'owl-letter acp-letter','aria-labelledby':'saleAcpTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'saleAcpTitle',text:'ACP bác Hagrid'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  status,body,
 ]);
 ($('gameShell')||document.body).append(dialog);

 const fresh=()=>{const now=view.serverNow;return {id:`sale-${Date.now().toString(36)}`,title:'Sale bác Hagrid',scope:'all',percent:20,itemIds:[],startsAt:now,endsAt:now+2*3600000};};
 const field=(label,input)=>el('label',{class:'acp-field'},[el('small',{text:label}),input]);
 // A chip row is not wrapped in <label>: a label activates its first button (tapping the caption picked an item).
 const chipField=(label,group)=>el('div',{class:'acp-field'},[el('small',{text:label}),group]);
 // Empty = the code value (its hint); a typed value equal to it is not stored either.
 const numField=(label,base,value,set)=>field(label,el('input',{type:'number',min:'1',step:'1',inputmode:'numeric',placeholder:String(base),value:value??'',oninput:e=>set(e.target.value===''?undefined:Math.round(Number(e.target.value)))}));
 const chips=(label,list,current,pick,extraClass='')=>el('div',{class:`gp-chips acp-chips${extraClass?` ${extraClass}`:''}`,role:'group','aria-label':label},list.map(([id,name])=>button(name,()=>pick(id),{class:'gp-chip','aria-pressed':String(id===current)})));
 const toggleCard=(title,sub,checked,onChange,tone='')=>el('label',{class:`acp-toggle acp-toggle-card${tone?` is-${tone}`:''}`},[
  el('span',{class:'acp-toggle-copy'},[el('strong',{text:title}),...(sub?[el('small',{text:sub})]:[])]),
  el('span',{class:'acp-switch-wrap'},[
   el('input',{type:'checkbox',class:'acp-switch-input',...(checked?{checked:''}:{}),onchange:e=>onChange(e.target.checked)}),
   el('span',{class:'acp-switch-track','aria-hidden':'true'}),
  ]),
 ]);
 const secHead=(title,badgeText='')=>el('div',{class:'acp-sec-head'},[
  el('span',{text:title}),
  ...(badgeText?[el('b',{class:'acp-sec-badge',text:badgeText})]:[]),
 ]);
 function itemRow(item){
  const row=draft.items[item.id]||{};
  const set=(key,value)=>{const next={...draft.items[item.id]};if(value===undefined||value===item[key])delete next[key];else next[key]=value;if(Object.keys(next).length)draft.items[item.id]=next;else delete draft.items[item.id];};
  return el('fieldset',{class:'acp-sale acp-compact'},[
   el('div',{class:'acp-item-head'},[
    el('strong',{class:'acp-item',text:item.label}),
    el('span',{class:'acp-item-lvl',text:`Cấp ${item.level}`}),
   ]),
   ...ITEM_FIELDS.filter(([key])=>item[key]!==undefined).map(([key,label])=>numField(label,item[key],row[key],value=>set(key,value))),
   el('div',{class:'acp-item-foot'},[
    toggleCard('Đang bán trong cửa hàng','Tắt để ẩn khỏi tiệm',row.forSale??item.forSale,v=>set('forSale',v),'compact'),
    ...(draft.items[item.id]?[iconButton('close',`Về mặc định ${item.label}`,()=>{delete draft.items[item.id];render();},{text:'Mặc định',class:'acp-reset-btn'})]:[]),
   ]),
  ]);
 }
 function storeTab(){
  const pick=GROUPS.find(([id])=>id===group)[2],q=fold(search);
  const list=(view.store||[]).filter(item=>q?fold(item.label).includes(q):pick(item));
  const box=el('input',{type:'search',placeholder:'Tìm món…',value:search,oninput:e=>{search=e.target.value;const at=e.target.selectionStart;render();const again=body.querySelector('input[type=search]');again?.focus();again?.setSelectionRange(at,at);}});
  return [field('Tìm trong mọi nhóm',box),...(q?[]:[chips('Nhóm',GROUPS,group,id=>{group=id;render();})]),
   el('p',{class:'sheet-label',text:`${list.length} món · đã chỉnh ${Object.keys(draft.items).length} món`}),...list.map(itemRow)];
 }
 function marketTab(){
  if(!view.market?.defaults||!view.market?.prices||!Array.isArray(view.market?.crops))return [el('p',{class:'meta',text:'Chưa có dữ liệu Quầy chợ.'})];
  const m=view.market,set=(key,value)=>{if(value===undefined||value===m.defaults[key])delete draft.market[key];else draft.market[key]=value;};
  const price=(key,id,value)=>{const base=m[key]?.[id],rows=draft.market[key]||(draft.market[key]={});if(value===undefined||value===base)delete rows[id];else rows[id]=value;};
  return [el('fieldset',{class:'acp-sale acp-compact'},MARKET_FIELDS.map(([key,label])=>numField(label,m.defaults[key],draft.market[key],value=>set(key,value)))),
   el('p',{class:'sheet-label',text:'Giá thu mua mỗi nông sản (G)'}),
   el('fieldset',{class:'acp-sale acp-compact'},m.crops.map(crop=>numField(crop.label,m.prices[crop.id],draft.market.prices[crop.id],value=>price('prices',crop.id,value)))),
   ...(Array.isArray(m.produce)&&m.producePrices?[el('p',{class:'sheet-label',text:'Sản vật sinh vật · hàng giá cao (G, ×2 khi vui)'}),
    el('fieldset',{class:'acp-sale acp-compact'},m.produce.map(row=>numField(row.label,m.producePrices[row.id],draft.market.producePrices?.[row.id],value=>price('producePrices',row.id,value))))]:[])];
 }
 function giftTab(){
  const q=fold(gift.query),item=(view.store||[]).find(entry=>entry.id===gift.itemId);
  const matches=q?(view.store||[]).filter(entry=>fold(entry.label).includes(q)).slice(0,12):[];
  const send=async()=>{
   if(!gift.username.trim()||!item||!(gift.quantity>=1)){status.textContent='Nhập tên thành viên, chọn món và số lượng.';return;}
   saving=true;render();
   try{const reply=await call({mode:'gift',username:gift.username.trim(),itemId:item.id,quantity:gift.quantity});status.textContent=`Đã tặng ${num(reply.gift.quantity)} × ${reply.gift.label} cho ${reply.gift.toUsername}.`;notify?.(status.textContent);}
   catch(e){status.textContent=e.message;}
   finally{saving=false;render();}
  };
  return [el('fieldset',{class:'acp-sale'},[
    field('Tên thành viên',el('input',{type:'text',maxlength:'40',autocomplete:'off',value:gift.username,oninput:e=>{gift.username=e.target.value;}})),
    field('Số lượng (gói)',el('input',{type:'number',min:'1',step:'1',inputmode:'numeric',value:String(gift.quantity),oninput:e=>{gift.quantity=Math.round(Number(e.target.value));}})),
    field('Tìm món',el('input',{type:'search',placeholder:'Gõ tên món…',value:gift.query,onchange:e=>{gift.query=e.target.value;render();}})),
    ...(matches.length?[chipField('Chạm để chọn',chips('Món',matches.map(entry=>[entry.id,entry.label]),gift.itemId,id=>{gift.itemId=id;render();}))]:[]),
   ]),
   el('p',{class:'meta',text:item?`Tặng: ${item.label} · gói ${num(item.quantity||1)}`:'Chưa chọn món.'}),
   el('div',{class:'acp-actions'},[iconButton('check','Gửi quà cho thành viên',send,{text:saving?'Đang tặng…':'Tặng',class:'primary',disabled:saving||!item})])];
 }
 function fireTab(){
  const minutes=Math.round(fire.amount)*FIRE_UNITS.find(([id])=>id===fire.unit)[2];
  const send=async off=>{
   if(!fire.username.trim()){status.textContent='Nhập tên thành viên.';return;}
   if(!off&&!(minutes>=1&&minutes<=43200)){status.textContent='Thời gian từ 1 phút tới 30 ngày.';return;}
   // A sandboxed game has no confirm(): «Cháy thật» takes a second tap within 5 s.
   if(!off&&fire.mode==='real'&&!fire.armed){fire.armed=true;status.textContent=`Cháy thật xoá mọi cây đang trồng của ${fire.username.trim()}, không hoàn lại.`;render();setTimeout(()=>{fire.armed=false;render();},5000);return;}
   fire.armed=false;saving=true;render();
   try{const reply=await call({mode:'fire',username:fire.username.trim(),fire:off?'off':fire.mode,...(off?{}:{minutes})});const r=reply.fire;
    status.textContent=off?`Đã dập lửa vườn ${r.toUsername}.`:`Vườn ${r.toUsername} đang cháy tới ${toLocal(r.until)}${r.burned?` · ${num(r.burned)} cây đã cháy`:''}.`;notify?.(status.textContent);}
   catch(e){status.textContent=e.message;}
   finally{saving=false;render();}
  };
  return [el('fieldset',{class:'acp-sale'},[
    field('Tên thành viên',el('input',{type:'text',maxlength:'40',autocomplete:'off',value:fire.username,oninput:e=>{fire.username=e.target.value;}})),
    chipField('Kiểu',chips('Kiểu đốt',FIRE_MODES,fire.mode,id=>{fire.mode=id;render();})),
    field('Thời gian',el('input',{type:'number',min:'1',step:'1',inputmode:'numeric',value:String(fire.amount),oninput:e=>{fire.amount=Number(e.target.value);}})),
    chipField('Đơn vị',chips('Đơn vị',FIRE_UNITS.map(([id,name])=>[id,name]),fire.unit,id=>{fire.unit=id;render();})),
   ]),
   el('div',{class:'acp-actions'},[
    iconButton('close','Dập lửa vườn này',()=>send(true),{text:'Dập lửa',disabled:saving}),
    iconButton('check','Đốt vườn',()=>send(false),{text:saving?'Đang đốt…':fire.armed?'Chạm lần nữa: đốt thật':'Đốt',class:'primary acp-fire',disabled:saving}),
   ])];
 }
 function levelTab(){
  const send=async()=>{
   const level=Math.round(Number(jump.level));
   if(!(level>=1&&level<=10000)){status.textContent='Chọn cấp từ 1 tới 10.000.';return;} // Season 2 §7 (server garden-sale-admin MAX_LEVEL)
   saving=true;render();
   try{const r=(await call({mode:'level',level,...(jump.username.trim()?{username:jump.username.trim()}:{})})).jump;
    status.textContent=`Vườn ${r.toUsername}: cấp ${num(r.from)} → ${num(r.level)}.`;notify?.(status.textContent);
    if(r.self)setTimeout(()=>location.reload(),900); // own garden: its revision moved, reload the game
   }
   catch(e){status.textContent=e.message;}
   finally{saving=false;render();}
  };
  const takeDecor=async()=>{
   saving=true;render();
   try{const r=(await call({mode:'decor'})).decor;
    status.textContent=r.added?`Đã nhận ${num(r.added)} đồ trang trí (đủ ${num(r.total)} món).`:`Vườn đã có đủ ${num(r.total)} đồ trang trí.`;notify?.(status.textContent);
    if(r.added)setTimeout(()=>location.reload(),900);
   }
   catch(e){status.textContent=e.message;}
   finally{saving=false;render();}
  };
  // «Mở hết» (owner 16/11/2026): every land and building the HPH's level allows, finished at once (server garden-sale-admin openAll).
  const openAll=async()=>{
   saving=true;render();
   try{const r=(await call({mode:'open'})).open;
    status.textContent=r.added?`Đã mở ${num(r.added)} đất và công trình.`:'Vườn đã mở hết đất và công trình của cấp này.';notify?.(status.textContent);
    if(r.added)setTimeout(()=>location.reload(),900);
   }
   catch(e){status.textContent=e.message;}
   finally{saving=false;render();}
  };
  // «Mở hết sinh vật» (owner 16/11/2026): every species adopted, grown, top bond, all tricks (server allCreatures).
  const allCreatures=async()=>{
   saving=true;render();
   try{const r=(await call({mode:'creatures'})).creatures;const done=r.adopted||r.grown;
    status.textContent=done?`Đã nhận ${num(r.adopted)} sinh vật, ${num(r.total)} con trưởng thành, đủ kỹ năng.`:'Vườn đã đủ sinh vật và kỹ năng của cấp này.';notify?.(status.textContent);
    setTimeout(()=>location.reload(),900);
   }
   catch(e){status.textContent=e.message;}
   finally{saving=false;render();}
  };
  return [el('fieldset',{class:'acp-sale'},[
    field('Tên thành viên (trống = vườn của mình)',el('input',{type:'text',maxlength:'40',autocomplete:'off',value:jump.username,oninput:e=>{jump.username=e.target.value;}})),
    field('Nhảy tới cấp (1–10.000, chỉ lên)',el('input',{type:'number',min:'1',max:'10000',step:'1',inputmode:'numeric',value:jump.level,oninput:e=>{jump.level=e.target.value;}})),
   ]),
   el('div',{class:'acp-actions'},[
    iconButton('plus','Nhận mọi đồ trang trí vào vườn mình',takeDecor,{text:'Nhận mọi đồ trang trí',disabled:saving}),
    iconButton('plus','Mở hết đất và công trình của vườn mình',openAll,{text:'Mở hết đất & công trình',disabled:saving}),
    iconButton('plus','Nhận mọi sinh vật, trưởng thành, đủ kỹ năng',allCreatures,{text:'Mở hết sinh vật',disabled:saving}),
    iconButton('check','Nhảy cấp',send,{text:saving?'Đang làm…':'Nhảy cấp',class:'primary',disabled:saving}),
   ])];
 }
 function saleRow(sale,index){
  const set=(key,value)=>{draft.sales[index]={...draft.sales[index],[key]:value};};
  const title=el('input',{type:'text',maxlength:'40',value:sale.title,oninput:e=>set('title',e.target.value)});
  // Chips, not native <select>: no browser list box or white scrollbar inside the game.
  const scope=el('div',{class:'gp-chips acp-chips',role:'group','aria-label':'Phạm vi'},view.scopes.map(id=>button(SCOPE_LABELS[id]||id,()=>{set('scope',id);render();},{class:'gp-chip','aria-pressed':String(id===sale.scope)})));
  const percent=el('input',{type:'number',min:'1',max:String(view.percentMax),step:'1',value:String(sale.percent),oninput:e=>set('percent',Math.round(Number(e.target.value)))});
  const time=key=>el('input',{type:'text',inputmode:'numeric',placeholder:'DD/MM/YYYY HH:mm',value:toLocal(sale[key]),onchange:e=>{const ms=fromLocal(e.target.value);e.target.setCustomValidity(Number.isFinite(ms)?'':'Nhập theo DD/MM/YYYY HH:mm');set(key,ms);}});
  const starts=time('startsAt'),ends=time('endsAt');
  // Every store item can be picked (owner 10/11/2026): the chosen ones, then up to 24 matches of the search.
  const q=fold(pickSearch),shown=view.items.filter(item=>sale.itemIds.includes(item.id)||(q&&fold(item.label).includes(q))).slice(0,24+sale.itemIds.length);
  const pickBox=sale.scope==='items'?el('input',{type:'search',placeholder:'Gõ tên món để thêm…',value:pickSearch,onchange:e=>{pickSearch=e.target.value;render();}}):null;
  const picks=sale.scope==='items'?el('div',{class:'gp-chips acp-chips',role:'group','aria-label':'Món giảm giá'},shown.map(item=>button(`${item.label} · ${num(item.price)} G`,e=>{const ids=draft.sales[index].itemIds,on=!ids.includes(item.id);set('itemIds',on?[...ids,item.id]:ids.filter(id=>id!==item.id));e.currentTarget.setAttribute('aria-pressed',String(on));},{class:'gp-chip','aria-pressed':String(sale.itemIds.includes(item.id))}))):null;
  return el('fieldset',{class:'acp-sale'},[
   field('Tên đợt',title),chipField('Phạm vi',scope),...(picks?[field('Tìm món',pickBox),chipField('Món (chạm để chọn, chạm lại để bỏ)',picks)]:[]),
   field(`Giảm % (1–${view.percentMax})`,percent),field('Bắt đầu (giờ VN)',starts),field('Kết thúc (giờ VN)',ends),
   iconButton('close',`Xóa đợt ${sale.title}`,()=>{draft.sales.splice(index,1);render();},{text:'Xóa'}),
  ]);
 }
 function render(){
  if(!view){body.replaceChildren(el('p',{class:'meta',text:'Đang tải cấu hình…'}));return;}
  const now=view.serverNow;
  const tabs=chips('Mục ACP',TABS,tab,id=>{tab=id;status.textContent='';render();},'acp-tabs');
  const footer=(leftText,buttons)=>el('div',{class:'acp-footer'},[
   el('span',{class:'acp-version-pill',text:leftText}),
   el('div',{class:'acp-actions'},buttons),
  ]);
  const saveBtn=iconButton('check','Lưu cấu hình',save,{text:saving?'Đang lưu…':'Lưu',class:'primary',disabled:saving});
  const verText=`Phiên bản ${num(view.config.revision)}`;
  if(tab==='store'){body.replaceChildren(tabs,...storeTab(),footer(verText,[saveBtn]));return;}
  if(tab==='market'){body.replaceChildren(tabs,...marketTab(),footer(verText,[saveBtn]));return;}
  if(tab==='gift'){body.replaceChildren(tabs,...giftTab());return;}
  if(tab==='fire'){body.replaceChildren(tabs,...fireTab());return;}
  if(tab==='level'){body.replaceChildren(tabs,...levelTab());return;}
  const programCards=(view.programs||[]).map(p=>{
   const parts=String(p.label||'').split(' · ');
   return toggleCard(parts[0]||p.label,parts.slice(1).join(' · '),Boolean(draft.programs[p.id]),v=>{draft.programs[p.id]=v;});
  });
  const flashBox=el('div',{class:'acp-flash-card'},[
   el('div',{class:'acp-flash-head'},[el('strong',{text:'Lịch Flash 30 phút sắp tới'}),el('small',{text:'Tự động chạy theo giờ VN'})]),
   (view.flash||[]).length
    ? el('div',{class:'acp-flash-pills'},view.flash.map(w=>el('span',{class:'acp-flash-pill',text:`${when(w.startsAt)}–${when(w.endsAt).slice(-5)}`})))
    : el('small',{class:'acp-flash-empty',text:'Không còn đợt Flash nào trong 2 tuần tới.'}),
  ]);
  const running=draft.sales.filter(s=>s.startsAt<=now&&now<s.endsAt).length;
  body.replaceChildren(
   tabs,
   secHead('Chương trình tự động','Chạy theo code'),
   el('div',{class:'acp-toggle-list'},[
    ...programCards,
    toggleCard('Tắt kỹ năng sinh vật (Mùa 2)','Công tắc khẩn cấp · tạm dừng toàn bộ quyền năng sinh vật',draft.skillsOff,v=>{draft.skillsOff=v;},'danger'),
   ]),
   flashBox,
   secHead('Đợt sale tay',`${draft.sales.length}/20`),
   ...(draft.sales.length
    ? draft.sales.map(saleRow)
    : [el('div',{class:'acp-empty',text:'Chưa có đợt sale tay nào. Bấm «Thêm đợt» để tạo lịch giảm giá riêng tới 90%.'})]),
   footer(`${verText} · ${running} đợt đang chạy`,[
    iconButton('plus','Thêm đợt sale',()=>{draft.sales.push(fresh());render();},{text:'Thêm đợt',disabled:draft.sales.length>=20}),
    iconButton('check','Lưu cấu hình sale',save,{text:saving?'Đang lưu…':'Lưu',class:'primary',disabled:saving}),
   ]),
  );
 }
 const fromConfig=config=>structuredClone({programs:config.programs,sales:config.sales,items:config.items||{},market:{prices:{},producePrices:{},...config.market},skillsOff:config.skillsOff===true});
 async function load(){
  status.textContent='';view=null;render();
  try{view=await call({mode:'get'});draft=fromConfig(view.config);render();}
  catch(e){status.textContent=e.message;}
 }
 async function save(){
  if(saving)return;
  if(draft.sales.some(s=>!Number.isFinite(s.startsAt)||!Number.isFinite(s.endsAt))){status.textContent='Giờ bắt đầu/kết thúc phải theo DD/MM/YYYY HH:mm.';return;}
  saving=true;render();
  try{view=await call({mode:'save',expectedRevision:view.config.revision,programs:draft.programs,sales:draft.sales,items:draft.items,market:draft.market,skillsOff:draft.skillsOff});draft=fromConfig(view.config);status.textContent=`Đã lưu (phiên bản ${view.config.revision}).`;notify?.('Đã lưu cấu hình ACP khu vườn.');}
  catch(e){status.textContent=e.message;}
  finally{saving=false;render();}
 }
 return {open(){dialog.showModal();load();}};
}

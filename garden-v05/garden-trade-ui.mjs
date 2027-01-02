// «Thương hội» Vườn Hagrid (owner 21/11/2026; server callable hagridTrade, HPVN functions/games/garden-trade-core.js):
// members post offers from Kho — đổi đồ (items for items) or bán (items for Galleons). The server holds the
// goods while an offer is open, checks every count and moves both sides in one transaction; this only draws.
// One sheet: guild ledger strip + segmented Chợ · Của tôi · Hướng dẫn, visual exchange cards, «Treo món» composer.
import {el,button,num,purse,say,coinUnit,closeOnBackdrop,visualItemIcon,itemDisplayName} from './ui-utils.mjs?v=27.1.43';
import {pixelIcon,iconButton} from './pixel-icons.mjs?v=27.1.43';
import {CROP,CREATURE} from './balance-data.mjs?v=27.1.43';

const TABS=[['board','Chợ','shop'],['mine','Của tôi','chest'],['guide','Hướng dẫn','book']];
const BOARD_FILTERS=[['all','Tất cả'],['barter','Đổi đồ'],['sale','Bán lấy tiền']];
const KHO_FILTERS=[['all','Tất cả'],['harvest','Nông sản'],['produce','Sản vật'],['seed','Hạt'],['other','Khác']];
const PRICE_PRESETS=[500,2000,10000,50000];
const MAX_KINDS=6;

/** Every Kho entry of a garden snapshot as [id, count]: barn goods, seeds (seed_<crop>), keepsakes (keepsake_<species>). */
export function khoEntries(garden,{all=false}={}){
 const rows=[...Object.entries(garden?.progression?.inventory||{}),
  ...Object.entries(garden?.supplies?.seeds||{}).map(([id,n])=>['seed_'+id,n]),
  ...Object.entries(garden?.progression?.keepsakes||{}).map(([id,n])=>['keepsake_'+id,n])];
 return all?rows:rows.filter(([,n])=>n>0);
}

/** A Kho id in words. */
export function tradeLabel(id,labels={}){
 if(id.startsWith('seed_'))return 'Hạt '+(CROP[id.slice(5)]?.label||id.slice(5));
 if(id.startsWith('keepsake_'))return 'Ấn kỷ vật '+(CREATURE[id.slice(9)]?.label||id.slice(9));
 return labels[id]||itemDisplayName(id,CROP[id]?.label||id);
}
const kindOf=id=>id.startsWith('seed_')?'seed':id.startsWith('produce_')?'produce':id.startsWith('keepsake_')?'keepsake':CROP[id]?'harvest':'';
const filterGroupOf=id=>{const k=kindOf(id);return k==='seed'||k==='produce'||k==='harvest'?k:'other';};
const groupOf=id=>({seed:'Hạt giống',produce:'Sản vật',keepsake:'Ấn kỷ vật',harvest:'Nông sản'}[kindOf(id)]||'Chế biến và khác');
export const goodsText=(goods,labels)=>Object.entries(goods||{}).map(([id,n])=>`${num(n)} ${tradeLabel(id,labels)}`).join(' · ');

export function timeAgo(at,now=Date.now()){
 const m=Math.max(0,Math.round((now-at)/60000));
 return m<1?'vừa xong':m<60?m+' phút trước':m<1440?Math.round(m/60)+' giờ trước':Math.round(m/1440)+' ngày trước';
}

/** What stops this member taking `t` now, or ''. */
export function acceptBlock(t,{gate,garden,galleons}){
 if(gate)return gate;
 if(t.kind==='sale')return galleons<t.price?`Ví cần ${num(t.price)} G`:'';
 const have=Object.fromEntries(khoEntries(garden,{all:true}));
 const short=Object.entries(t.want||{}).find(([id,n])=>(have[id]||0)<n);
 return short?`Kho thiếu ${tradeLabel(short[0])}`:'';
}

function sheet(id,title,extraClass=''){
 const body=el('div',{class:'visit-sheet-body trade-body'});
 const status=el('p',{class:'visit-sheet-status trade-status',role:'status','aria-live':'polite'});
 const dialog=el('dialog',{class:`owl-letter soil-guide visit-sheet trade-sheet${extraClass?' '+extraClass:''}`,'aria-labelledby':id},[
  el('div',{class:'popover-heading'},[el('h2',{id,text:title}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),body,status]);
 (document.getElementById('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.showModal();
 return {dialog,body,status};
}

/** One segmented row with optional pixel icons and live count badges; `seg.select(id)` marks a tab without calling onPick. */
function segmented(tabs,current,onPick,label){
 const seg=el('div',{class:'trade-seg',role:'tablist','aria-label':label});
 const badges=new Map();
 seg.select=id=>{for(const b of seg.children)b.setAttribute('aria-selected',String(b.dataset.tab===id));};
 seg.setCount=(id,n)=>{
  const badge=badges.get(id);if(!badge)return;
  const show=Number(n)>0;badge.hidden=!show;if(show)badge.textContent=num(n);
 };
 for(const [id,text,icon] of tabs){
  const badge=el('b',{class:'trade-tab-count',hidden:true});
  badges.set(id,badge);
  const tabBtn=el('button',{type:'button',role:'tab','data-tab':id,'aria-selected':String(id===current),onclick:()=>{seg.select(id);onPick(id);}},[
   icon?pixelIcon(icon,1):null,
   el('span',{text}),
   badge,
  ]);
  seg.append(tabBtn);
 }
 return seg;
}

/** Item pills for an exchange side: real item sprite + count + short readable name (up to 3 full pills, +n overflow). */
function goodsTray(goods,items,labels,{compact=false}={}){
 const rows=Object.entries(goods||{});
 const size=compact?24:28;
 return el('div',{class:'trade-art'+(compact?' is-compact':'')},[
  ...rows.slice(0,3).map(([id,n])=>el('span',{class:'trade-item-chip',title:`${num(n)} ${tradeLabel(id,labels)}`},[
   visualItemIcon(items,id,{size,kind:kindOf(id)}),
   el('span',{class:'trade-item-copy'},[
    el('b',{text:'×'+num(n)}),
    el('em',{text:tradeLabel(id,labels)}),
   ]),
  ])),
  rows.length>3?el('span',{class:'trade-art-more',text:'+'+(rows.length-3)+' món'}):null,
 ]);
}

/** A two-tap button: the first tap arms it for 4 s («Bấm lần nữa»), the second runs. */
function confirmButton(text,run,attrs={}){
 let armed=false,timer=0;
 const b=button(text,()=>{
  if(!armed){
   armed=true;b.classList.add('is-armed');b.textContent='Bấm lần nữa';
   timer=setTimeout(reset,4000);return;
  }
  reset();run();
 },attrs);
 function reset(){clearTimeout(timer);armed=false;b.classList.remove('is-armed');b.textContent=text;}
 b.addEventListener('blur',reset);
 return b;
}

/** One offer as a visual exchange card: header (type tag + seller/time) · give ⇄ want/price · footer (note + CTA). */
export function tradeCell(t,{items,labels,block='',busy=false,onAccept,onCancel,now=Date.now()}){
 const isSale=t.kind==='sale';
 const who=t.mine
  ?(t.status==='done'?`Đã giao cho ${t.buyer}`:t.status==='cancelled'?'Đã gỡ':'Bạn treo')
  :`${t.seller} · Cấp ${t.sellerLevel}`;
 const when=timeAgo(t.closedAt||t.createdAt,now);
 let act;
 if(t.status!=='open'){
  act=el('span',{class:'trade-state is-'+t.status},[t.status==='done'?pixelIcon('check',1):null,el('span',{text:t.status==='done'?'Đã xong':'Đã gỡ'})]);
 }else if(t.mine){
  act=confirmButton('Gỡ món',()=>onCancel(t),{class:'trade-act is-cancel','data-trade-cancel':t.id,disabled:busy});
 }else{
  act=confirmButton(isSale?'Mua ngay':'Đổi ngay',()=>onAccept(t),{class:'primary trade-act','data-trade-accept':t.id,disabled:busy||Boolean(block),title:block||''});
 }
 const rightSide=isSale
  ? el('div',{class:'trade-price-box'},[
     el('small',{class:'trade-side-label',text:'Giá gói'}),
     el('span',{class:'trade-price'},[pixelIcon('coin',1),el('b',{text:num(purse(t.price))}),el('em',{text:coinUnit()})]),
    ])
  : el('div',{class:'trade-side is-want'},[
     el('small',{class:'trade-side-label',text:'Đổi lấy'}),
     goodsTray(t.want,items,labels,{compact:true}),
    ]);
 const footNote=block&&t.status==='open'&&!t.mine
  ? el('span',{class:'trade-note is-warn',text:block})
  : t.mine&&t.status==='open'&&isSale
   ? el('span',{class:'trade-note',text:`Thực nhận ${num(t.received)} G sau phí`})
   : el('span',{class:'trade-note is-muted',text:isSale?'Giao dịch Galleons':'Đổi đồ không mất phí'});
 return el('li',{class:`trade-cell is-${t.kind} is-${t.status}`,'data-trade':t.id},[
  el('div',{class:'trade-card-head'},[
   el('span',{class:`trade-kind-pill is-${t.kind}`},[
    pixelIcon(isSale?'coin':'chest',1),
    el('span',{text:isSale?'Bán Galleons':'Đổi đồ'}),
   ]),
   el('span',{class:'trade-meta',text:`${who} · ${when}`}),
  ]),
  el('div',{class:'trade-exchange'},[
   el('div',{class:'trade-side is-give'},[
    el('small',{class:'trade-side-label',text:t.mine?'Bạn treo':'Nhận được'}),
    goodsTray(t.give,items,labels),
   ]),
   el('span',{class:'trade-bridge','aria-hidden':'true'},[pixelIcon('arrow',1)]),
   rightSide,
  ]),
  el('div',{class:'trade-card-foot'},[footNote,act]),
 ]);
}

/** «Hướng dẫn»: the rules in full words, from the numbers the server sent (owner 18/11/2026). */
export function tradeGuide({maxOpen=20,maxPrice=20000,fee=0.2}={}){
 const pct=Math.round(fee*100)+'%';
 const rows=[
  ['Điều kiện','Từ cấp 30 và đã gặt ít nhất một vụ nông sản. Người treo món và người nhận món đều cần đủ điều kiện này.'],
  ['Món treo được','Nông sản, sản vật, hạt giống và kỷ vật sinh vật đang có trong Kho. Mỗi loại tối đa 9.999.'],
  ['Món không treo được','Kỷ vật Truyện vườn, đồ trang trí của Công trình chung và trang Sổ khách quý gắn với khu vườn của bạn: không treo ở Thương hội và không tặng được.'],
  ['Treo món','Chọn từ một đến sáu loại món trong Kho. Món rời Kho ngay và được Thương hội giữ hộ cho tới khi có người nhận hoặc bạn gỡ xuống.'],
  ['Đổi đồ','Bạn ghi rõ các món muốn nhận. Người đổi đưa đủ các món đó và nhận các món bạn treo. Đổi đồ không mất phí.'],
  ['Bán lấy Galleons',`Giá từ 1 đến ${num(maxPrice)} Galleons cho cả gói. Người mua trả đủ giá; người bán nhận giá trừ phí ${pct}.`],
  ['Phí',`Phí ${pct} giá bán, giống phí Chuyển khoản của Gringotts, để Thương hội không thành đường chuyển tiền miễn phí.`],
  ['Mua bằng Galleons','Không mua được khi đang có khoản vay chưa tất toán, nợ xấu hoặc nợ Gringotts.'],
  ['Gỡ món','Món chưa có người nhận thì gỡ được bất cứ lúc nào; món về lại Kho đủ số lượng.'],
  ['Thời hạn','Món treo không hết hạn: món ở trên Chợ tới khi có người nhận hoặc bạn gỡ xuống.'],
  ['Giới hạn',`Mỗi người treo tối đa ${maxOpen} món cùng lúc. Không giới hạn số lần mua, bán hay đổi mỗi ngày.`],
  ['An toàn','Mỗi món chỉ một người nhận được. Hai người bấm cùng lúc thì người sau được báo món đã có người nhận và không mất gì.'],
 ];
 return el('table',{class:'trade-guide'},[el('tbody',{},rows.map(([k,v])=>el('tr',{},[el('th',{scope:'row',text:k}),el('td',{text:v})])))]);
}

const compactG=n=>{
 const v=Number(n)||0;
 if(v>=1e9)return (Math.floor(v/1e8)/10).toLocaleString('vi-VN')+' Tỷ';
 if(v>=1e7)return (Math.floor(v/1e5)/10).toLocaleString('vi-VN')+' Tr';
 return num(v);
};

// Owner 02/01/2027: a member's own offers stay on «Chợ» too («Bạn treo», «Gỡ món»); hidden, the only seller saw an empty market.
export const boardRows=(rows,filter)=>filter==='all'?rows:rows.filter(t=>t.kind===filter);

/** The Thương hội sheet. `client`: tradeList({tab,after}) and trade(mode, fields) (garden-emulator-client.mjs);
 * `snapshot()`: the wallet snapshot now; `onChanged(reply)`: after a post, accept or cancel (the reply is the new snapshot). */
export function openTradeHall({client,snapshot,items,labels={},onChanged=()=>{},now=()=>Date.now()}){
 const {dialog,body,status}=sheet('tradeTitle','Thương hội');
 let tab='board',boardFilter='all',busy=false,info={},rows=[],next=null,ticket=0;
 const initBal=snapshot()?.wallet?.balance??0;
 const walletVal=el('b',{text:compactG(purse(initBal)),title:`${num(initBal)} Galleons`});
 const slotVal=el('b',{text:'0/20'});
 const post=button('',()=>openCreate(),{class:'primary trade-new','data-trade-new':''});
 post.append(pixelIcon('plus',1),el('span',{text:'Treo món'}));
 const banner=el('div',{class:'trade-banner'},[
  el('div',{class:'trade-vault'},[
   el('div',{class:'trade-stat'},[
    pixelIcon('coin',1),
    el('div',{class:'trade-stat-copy'},[el('small',{text:'Số dư'}),el('span',{},[walletVal,el('em',{text:' '+coinUnit()})])]),
   ]),
   el('div',{class:'trade-stat'},[
    pixelIcon('seal',1),
    el('div',{class:'trade-stat-copy'},[el('small',{text:'Đang treo'}),slotVal]),
   ]),
  ]),
  post,
 ]);
 const seg=segmented(TABS,tab,id=>{tab=id;load();},'Thương hội');
 const filterBar=el('div',{class:'trade-filter-bar',role:'group','aria-label':'Lọc loại giao dịch',hidden:true});
 const filterBtns=BOARD_FILTERS.map(([id,text])=>{
  const b=el('button',{type:'button','data-filter':id,'aria-pressed':String(id===boardFilter),text,onclick:()=>{
   boardFilter=id;
   for(const btn of filterBtns)btn.setAttribute('aria-pressed',String(btn.dataset.filter===boardFilter));
   draw();
  }});
  filterBar.append(b);
  return b;
 });
 const head=el('div',{class:'trade-head'},[banner,seg,filterBar]);
 const list=el('ul',{class:'trade-list'}),more=button('Xem thêm',()=>load(true),{class:'trade-more',hidden:true});
 body.append(head,list,more);
 const ctx=()=>({gate:info.gate,garden:snapshot()?.garden,galleons:snapshot()?.wallet?.balance??0});

 function emptyCard(isBoard,filtered){
  const pct=Math.round((info.fee??0.2)*100)+'%';
  const maxP=num(info.maxPrice??20000);
  const canPost=!info.gate&&!busy;
  const cta=filtered
   ? button('Hiện tất cả giao dịch',()=>{
      boardFilter='all';
      for(const btn of filterBtns)btn.setAttribute('aria-pressed',String(btn.dataset.filter==='all'));
      draw();
     },{class:'trade-empty-cta'})
   : canPost
    ? (()=>{
       const b=button('',()=>openCreate(),{class:'primary trade-empty-cta'});
       b.append(pixelIcon('plus',1),el('span',{text:isBoard?'Treo món đầu tiên':'Treo món từ Kho'}));
       return b;
      })()
    : null;
  return el('li',{class:'trade-empty-card'},[
   el('div',{class:'trade-empty-emblem','aria-hidden':'true'},[pixelIcon(isBoard?'shop':'chest',3)]),
   el('strong',{class:'trade-empty-title',text:filtered?'Không có món thuộc mục này':isBoard?'Chợ đang trống sạp':'Bạn chưa treo món nào'}),
   el('p',{class:'trade-empty-desc',text:info.gate||(filtered?'Thử chuyển bộ lọc để xem các món khác đang mở trên Chợ.':isBoard?'Treo nông sản, hạt giống hay sản vật từ Kho để đổi đồ miễn phí hoặc bán lấy Galleons.':'Món bạn treo sẽ hiển thị tại đây. Bạn có thể gỡ về Kho bất cứ lúc nào nếu chưa có người nhận.')}),
   !filtered?el('div',{class:'trade-empty-perks'},[
    el('span',{class:'trade-perk'},[pixelIcon('chest',1),el('span',{text:'Đổi đồ · 0% phí'})]),
    el('span',{class:'trade-perk'},[pixelIcon('coin',1),el('span',{text:`Bán tối đa ${maxP} G · phí ${pct}`})]),
    el('span',{class:'trade-perk'},[pixelIcon('seal',1),el('span',{text:'Giữ hộ an toàn'})]),
   ]):null,
   cta,
  ]);
 }

 function draw(){
  const bal=snapshot()?.wallet?.balance??0;
  walletVal.textContent=compactG(purse(bal));walletVal.title=say(`${num(bal)} Galleons`);
  if(info.maxOpen!=null)slotVal.textContent=`${num(info.open||0)}/${num(info.maxOpen)}`;
  post.disabled=Boolean(info.gate)||busy;post.title=info.gate||'';
  seg.setCount('mine',info.open||0);
  if(tab==='guide'){
   filterBar.hidden=true;
   list.replaceChildren(el('li',{class:'trade-guide-cell'},[tradeGuide(info)]));
   more.hidden=true;
   return;
  }
  if(tab==='board')seg.setCount('board',rows.length);
  filterBar.hidden=tab!=='board'||rows.length===0;
  const shown=boardRows(rows,tab==='board'?boardFilter:'all');
  list.replaceChildren(...(shown.length
   ? shown.map(t=>tradeCell(t,{items,labels,busy,block:acceptBlock(t,ctx()),onAccept,onCancel,now:now()}))
   : [emptyCard(tab==='board',tab==='board'&&rows.length>0&&boardFilter!=='all')]));
  more.hidden=!next;
 }
 async function load(append=false){
  if(tab==='guide'&&info.maxOpen){draw();return;}
  const mine=++ticket;status.textContent=append?'':'Đang tải…';
  try{
   const r=await client.tradeList({tab:tab==='guide'?'board':tab,...(append&&next?{after:next}:{})});
   if(mine!==ticket)return;
   info=r;rows=append?[...rows,...r.trades]:r.trades;next=r.next;status.textContent=r.gate||'';
   draw();
  }catch(e){if(mine===ticket)status.textContent=say(e.message);}
 }
 async function write(run,done){
  if(busy)return;busy=true;draw();status.textContent='Đang xác nhận giao dịch…';
  try{const reply=await run();onChanged(reply);busy=false;const text=say(done(reply));await load();status.textContent=text;return reply;}
  catch(e){busy=false;status.textContent=say(e.message);draw();if(e.reason==='trade-closed')load();throw e;}
 }
 const quiet=promise=>promise.catch(()=>{}); // the status line already shows the refusal
 function onAccept(t){quiet(write(()=>client.trade('accept',{tradeId:t.id}),()=>t.kind==='sale'?`Đã mua ${goodsText(t.give,labels)} với ${num(t.price)} Galleons.`:`Đã đổi, nhận ${goodsText(t.give,labels)}.`));}
 function onCancel(t){quiet(write(()=>client.trade('cancel',{tradeId:t.id}),()=>`Đã gỡ, ${goodsText(t.give,labels)} về lại Kho.`));}
 function openCreate(){
  openTradeCreate({snapshot,items,labels,maxPrice:info.maxPrice,fee:info.fee,onPost:offer=>write(()=>client.trade('post',{offer}),()=>{tab='mine';seg.select('mine');return 'Đã treo món lên Thương hội.';})});
 }
 load();
 return dialog;
}

/** The create sheet: kind, goods picked from Kho with category filters, then wanted goods or Gringotts price receipt. */
export function openTradeCreate({snapshot,items,labels={},maxPrice=20000,fee=0.2,onPost}){
 const {dialog,body,status}=sheet('tradeNewTitle','Treo món','is-composer');
 const garden=snapshot()?.garden,owned=khoEntries(garden),have=Object.fromEntries(owned);
 let kind='barter',khoFilter='all',price=0;const give=new Map(),want=new Map();
 const kindSeg=segmented([['barter','Đổi đồ (0% phí)','chest'],['sale','Bán Galleons','coin']],kind,id=>{kind=id;draw();},'Cách trao đổi');
 const giveCount=el('b',{class:'trade-step-count',text:`0/${MAX_KINDS} loại`});
 const khoBar=el('div',{class:'trade-filter-bar',role:'group','aria-label':'Lọc món trong Kho'});
 const khoBtns=KHO_FILTERS.map(([id,text])=>{
  const b=el('button',{type:'button','data-filter':id,'aria-pressed':String(id===khoFilter),text,onclick:()=>{
   khoFilter=id;
   for(const btn of khoBtns)btn.setAttribute('aria-pressed',String(btn.dataset.filter===khoFilter));
   draw();
  }});
  khoBar.append(b);
  return b;
 });
 const pick=el('div',{class:'trade-pick'}),giveList=el('ul',{class:'trade-chosen'}),wantList=el('ul',{class:'trade-chosen'});
 const wantSelect=el('select',{class:'trade-select','aria-label':'Món muốn nhận'});
 const groups=new Map();
 for(const [id] of khoEntries(garden,{all:true})){const g=groupOf(id);if(!groups.has(g))groups.set(g,el('optgroup',{label:g}));groups.get(g).append(el('option',{value:id,text:tradeLabel(id,labels)}));}
 wantSelect.append(el('option',{value:'',text:'Chọn món muốn nhận…'}),...groups.values());
 const wantQty=el('input',{type:'number',inputmode:'numeric',min:'1',max:'9999',value:'1',class:'trade-qty','aria-label':'Số lượng muốn nhận'});
 const wantAdd=button('Thêm',()=>{const id=wantSelect.value,n=parseInt(wantQty.value,10);if(!id||!(n>0))return;if(give.has(id)){status.textContent='Một món không thể vừa đưa vừa nhận.';return;}if(!want.has(id)&&want.size>=MAX_KINDS)return;want.set(id,Math.min(9999,n));wantSelect.value='';wantQty.value='1';status.textContent='';draw();},{class:'trade-add'});
 // Typed in the reader's coin; `price` is whole Galleons, and the receipt under it says what is really listed.
 const priceInput=el('input',{type:'number',inputmode:'numeric',min:String(purse(1)),max:String(purse(maxPrice)),placeholder:'Nhập giá gói (Galleons)',class:'trade-price-input','aria-label':'Giá bán'});
 const priceWrap=el('div',{class:'trade-price-field'},[pixelIcon('coin',1),priceInput,el('span',{class:'trade-price-unit',text:coinUnit()})]);
 const pricePresets=el('div',{class:'trade-presets'},PRICE_PRESETS.filter(v=>v<=maxPrice).map(v=>button(num(v)+' G',()=>{price=v;priceInput.value=String(purse(v));draw();},{class:'trade-preset-chip'})));
 const net=el('div',{class:'trade-receipt'});
 priceInput.addEventListener('input',()=>{price=Math.min(maxPrice,Math.max(0,Math.floor((parseInt(priceInput.value,10)||0)/purse(1))));draw();});
 const wantHead=el('h3',{class:'trade-h'}),wantCount=el('b',{class:'trade-step-count'});
 const wantHeadBar=el('div',{class:'trade-step-head'},[wantHead,wantCount]);
 const wantRow=el('div',{class:'trade-want-row'},[wantSelect,wantQty,wantAdd]),saleRow=el('div',{class:'trade-sale-row'},[priceWrap,pricePresets,net]);
 const submit=button('Treo lên Thương hội',async()=>{
  const offer={kind,give:Object.fromEntries(give),...(kind==='sale'?{price}:{want:Object.fromEntries(want)})};
  submit.disabled=true;status.textContent='Đang treo…';
  try{await onPost(offer);dialog.close();}catch(e){status.textContent=say(e.message);submit.disabled=false;}
 },{class:'primary trade-submit','data-trade-submit':''});

 function chosenRow(map,id,max,label){
  const cur=map.get(id)||1;
  const qty=el('input',{type:'number',inputmode:'numeric',min:'1',max:String(max),value:String(cur),class:'trade-qty','aria-label':'Số '+tradeLabel(id,labels)});
  const setQty=v=>{map.set(id,Math.min(max,Math.max(1,v)));draw();};
  qty.addEventListener('change',()=>setQty(parseInt(qty.value,10)||1));
  const minus=el('button',{type:'button',class:'trade-step-btn','aria-label':'Giảm số lượng',disabled:cur<=1,text:'−',onclick:()=>setQty(cur-1)});
  const plus=el('button',{type:'button',class:'trade-step-btn','aria-label':'Tăng số lượng',disabled:cur>=max,text:'+',onclick:()=>setQty(cur+1)});
  return el('li',{class:'trade-chosen-cell'},[
   visualItemIcon(items,id,{size:30,kind:kindOf(id)}),
   el('div',{class:'trade-chosen-copy'},[
    el('strong',{text:tradeLabel(id,labels)}),
    label?el('small',{text:label}):null,
   ]),
   el('div',{class:'trade-stepper'},[minus,qty,plus]),
   iconButton('close','Bỏ '+tradeLabel(id,labels),()=>{map.delete(id);draw();},{class:'trade-remove'}),
  ]);
 }

 function draw(){
  giveCount.textContent=`${give.size}/${MAX_KINDS} loại`;
  const filteredOwned=khoFilter==='all'?owned:owned.filter(([id])=>filterGroupOf(id)===khoFilter);
  pick.replaceChildren(...(filteredOwned.length?filteredOwned.map(([id,n])=>{
   const picked=give.has(id);
   const tile=button('',()=>{if(give.has(id))give.delete(id);else if(give.size<MAX_KINDS&&!want.has(id))give.set(id,1);draw();},{class:'trade-tile'+(picked?' is-picked':''),'aria-pressed':String(picked),'aria-label':`${tradeLabel(id,labels)}, có ${num(n)}`,title:tradeLabel(id,labels)});
   tile.append(
    el('b',{class:'trade-tile-qty',text:'×'+num(n)}),
    visualItemIcon(items,id,{size:34,kind:kindOf(id)}),
    el('span',{class:'trade-tile-label',text:tradeLabel(id,labels)}),
   );
   return tile;
  }):[el('p',{class:'trade-empty',text:owned.length?'Không có món thuộc nhóm này trong Kho.':'Kho đang trống.'})]));
  giveList.replaceChildren(...[...give.keys()].map(id=>chosenRow(give,id,have[id],`Kho còn ${num(have[id])}`)));
  wantList.replaceChildren(...[...want.keys()].map(id=>chosenRow(want,id,9999,'')));
  giveList.hidden=give.size===0;
  wantRow.hidden=kind!=='barter';
  wantList.hidden=kind!=='barter'||want.size===0;
  saleRow.hidden=kind!=='sale';
  wantHead.textContent=kind==='sale'?'2. Định giá bán':'2. Chọn món muốn nhận';
  wantCount.hidden=kind==='sale';
  wantCount.textContent=`${want.size}/${MAX_KINDS} loại`;
  const cut=Math.round(price*fee),pct=Math.round(fee*100);
  net.replaceChildren(...(price?[
   el('div',{class:'trade-receipt-row'},[el('span',{text:'Giá niêm yết'}),el('b',{text:`${num(price)} G`})]),
   el('div',{class:'trade-receipt-row is-fee'},[el('span',{text:`Phí Thương hội (${pct}%)`}),el('b',{text:`−${num(cut)} G`})]),
   el('div',{class:'trade-receipt-row is-total'},[el('span',{text:'Thực nhận về ví'}),el('b',{text:`${num(price-cut)} G`})]),
  ]:[
   el('div',{class:'trade-receipt-hint',text:`Giá từ 1 đến ${num(maxPrice)} Galleons · phí bán ${pct}% theo mức Gringotts.`}),
  ]));
  submit.disabled=!give.size||(kind==='sale'?!(price>=1):!want.size);
 }

 const giveHeadBar=el('div',{class:'trade-step-head'},[el('h3',{class:'trade-h',text:'1. Chọn món từ Kho'}),giveCount]);
 body.append(kindSeg,giveHeadBar,khoBar,pick,giveList,wantHeadBar,wantRow,wantList,saleRow,submit);
 draw();
 return dialog;
}

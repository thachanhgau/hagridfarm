// «Thương hội» Vườn Hagrid (owner 21/11/2026; server callable hagridTrade, HPVN functions/games/garden-trade-core.js):
// members post offers from Kho — đổi đồ (items for items) or bán (items for Galleons). The server holds the
// goods while an offer is open, checks every count and moves both sides in one transaction; this only draws.
// One sheet: segmented row Chợ · Của tôi · Hướng dẫn, offer cells, «Treo món» opens the create sheet.
import {el,button,num,closeOnBackdrop,visualItemIcon,itemDisplayName} from './ui-utils.mjs?v=26.53';
import {pixelIcon,iconButton} from './pixel-icons.mjs?v=26.53';
import {CROP,CREATURE} from './balance-data.mjs?v=26.53';

const TABS=[['board','Chợ'],['mine','Của tôi'],['guide','Hướng dẫn']];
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

function sheet(id,title){
 const body=el('div',{class:'visit-sheet-body trade-body'});
 const status=el('p',{class:'visit-sheet-status',role:'status','aria-live':'polite'});
 const dialog=el('dialog',{class:'owl-letter soil-guide visit-sheet trade-sheet','aria-labelledby':id},[
  el('div',{class:'popover-heading'},[el('h2',{id,text:title}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),body,status]);
 (document.getElementById('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.showModal();
 return {dialog,body,status};
}

/** One segmented row; `seg.select(id)` marks a tab without calling onPick. */
function segmented(tabs,current,onPick,label){
 const seg=el('div',{class:'trade-seg',role:'tablist','aria-label':label});
 seg.select=id=>{for(const b of seg.children)b.setAttribute('aria-selected',String(b.dataset.tab===id));};
 for(const [id,text] of tabs)seg.append(el('button',{type:'button',role:'tab','data-tab':id,'aria-selected':String(id===current),text,onclick:()=>{seg.select(id);onPick(id);}}));
 return seg;
}

/** Up to three goods as icons with counts; the rest as «+n». */
function goodsArt(goods,items){
 const rows=Object.entries(goods||{});
 return el('div',{class:'trade-art'},[...rows.slice(0,3).map(([id,n])=>visualItemIcon(items,id,{size:36,kind:kindOf(id),badge:'×'+num(n)})),rows.length>3?el('b',{text:'+'+(rows.length-3)}):null]);
}

/** A two-tap button: the first tap arms it for 4 s («Bấm lần nữa»), the second runs. */
function confirmButton(text,run,attrs={}){
 let armed=false,timer=0;
 const b=button(text,()=>{if(!armed){armed=true;b.textContent='Bấm lần nữa';timer=setTimeout(reset,4000);return;}reset();run();},attrs);
 function reset(){clearTimeout(timer);armed=false;b.textContent=text;}
 b.addEventListener('blur',reset);
 return b;
}

/** One offer as its own cell: what is given · what it costs · who and when · the action. */
export function tradeCell(t,{items,labels,block='',busy=false,onAccept,onCancel,now=Date.now()}){
 const price=t.kind==='sale'?`Giá ${num(t.price)} Galleons`:`Đổi lấy ${goodsText(t.want,labels)}`;
 const who=t.mine?(t.status==='done'?`Đã giao cho ${t.buyer}`:t.status==='cancelled'?'Đã gỡ':`Bạn treo · ${t.kind==='sale'?`bạn nhận ${num(t.received)} G sau phí`:'đổi đồ'}`):`${t.seller} · cấp ${t.sellerLevel}`;
 let act;
 if(t.status!=='open')act=el('span',{class:'trade-state',text:t.status==='done'?'Đã xong':'Đã gỡ'});
 else if(t.mine)act=confirmButton('Gỡ',()=>onCancel(t),{class:'trade-act','data-trade-cancel':t.id,disabled:busy});
 else act=confirmButton(t.kind==='sale'?'Mua':'Đổi',()=>onAccept(t),{class:'primary trade-act','data-trade-accept':t.id,disabled:busy||Boolean(block),title:block||''});
 return el('li',{class:`trade-cell is-${t.kind} is-${t.status}`,'data-trade':t.id},[
  goodsArt(t.give,items),
  el('div',{class:'trade-copy'},[
   el('strong',{text:goodsText(t.give,labels)}),
   el('span',{class:'trade-price'},[t.kind==='sale'?pixelIcon('coin',1):null,price]),
   el('small',{text:`${who} · ${timeAgo(t.closedAt||t.createdAt,now)}${block&&t.status==='open'&&!t.mine?' · '+block:''}`}),
  ]),
  act,
 ]);
}

/** «Hướng dẫn»: the rules in full words, from the numbers the server sent (owner 18/11/2026). */
export function tradeGuide({maxOpen=20,maxPrice=100000,fee=0.2}={}){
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

/** The Thương hội sheet. `client`: tradeList({tab,after}) and trade(mode, fields) (garden-emulator-client.mjs);
 * `snapshot()`: the wallet snapshot now; `onChanged(reply)`: after a post, accept or cancel (the reply is the new snapshot). */
export function openTradeHall({client,snapshot,items,labels={},onChanged=()=>{},now=()=>Date.now()}){
 const {dialog,body,status}=sheet('tradeTitle','Thương hội');
 let tab='board',busy=false,info={},rows=[],next=null,ticket=0;
 const post=button('',()=>openCreate(),{class:'primary trade-new','data-trade-new':''});
 post.append(pixelIcon('plus',1),el('span',{text:'Treo món'}));
 const seg=segmented(TABS,tab,id=>{tab=id;load();},'Thương hội'),head=el('div',{class:'trade-head'},[seg,post]);
 const list=el('ul',{class:'trade-list'}),more=button('Xem thêm',()=>load(true),{class:'trade-more',hidden:true});
 body.append(head,list,more);
 const ctx=()=>({gate:info.gate,garden:snapshot()?.garden,galleons:snapshot()?.wallet?.balance??0});
 function draw(){
  post.disabled=Boolean(info.gate)||busy;post.title=info.gate||'';
  if(tab==='guide'){list.replaceChildren(el('li',{class:'trade-guide-cell'},[tradeGuide(info)]));more.hidden=true;return;}
  const shown=tab==='board'?rows.filter(t=>!t.mine):rows;
  list.replaceChildren(...(shown.length?shown.map(t=>tradeCell(t,{items,labels,busy,block:acceptBlock(t,ctx()),onAccept,onCancel,now:now()})):[el('li',{class:'trade-empty',text:tab==='board'?'Chợ chưa có món nào. Treo món đầu tiên nhé.':'Bạn chưa treo món nào.'})]));
  more.hidden=!next;
 }
 async function load(append=false){
  if(tab==='guide'&&info.maxOpen){draw();return;}
  const mine=++ticket;status.textContent=append?'':'Đang tải…';
  try{
   const r=await client.tradeList({tab:tab==='guide'?'board':tab,...(append&&next?{after:next}:{})});
   if(mine!==ticket)return;
   info=r;rows=append?[...rows,...r.trades]:r.trades;next=r.next;status.textContent=r.gate||(tab==='mine'?`Đang treo ${r.open}/${r.maxOpen} món.`:'');
   draw();
  }catch(e){if(mine===ticket)status.textContent=e.message;}
 }
 async function write(run,done){
  if(busy)return;busy=true;draw();status.textContent='Đang xác nhận giao dịch…';
  try{const reply=await run();onChanged(reply);busy=false;const text=done(reply);await load();status.textContent=text;return reply;}
  catch(e){busy=false;status.textContent=e.message;draw();if(e.reason==='trade-closed')load();throw e;}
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

/** The create sheet: kind, goods picked from Kho, then the wanted goods or the price. */
export function openTradeCreate({snapshot,items,labels={},maxPrice=100000,fee=0.2,onPost}){
 const {dialog,body,status}=sheet('tradeNewTitle','Treo món');
 const garden=snapshot()?.garden,owned=khoEntries(garden),have=Object.fromEntries(owned);
 let kind='barter',price=0;const give=new Map(),want=new Map();
 const kindSeg=segmented([['barter','Đổi đồ'],['sale','Bán lấy Galleons']],kind,id=>{kind=id;draw();},'Cách trao đổi');
 const pick=el('div',{class:'trade-pick'}),giveList=el('ul',{class:'trade-chosen'}),wantList=el('ul',{class:'trade-chosen'});
 const wantSelect=el('select',{class:'trade-select','aria-label':'Món muốn nhận'});
 const groups=new Map();
 for(const [id] of khoEntries(garden,{all:true})){const g=groupOf(id);if(!groups.has(g))groups.set(g,el('optgroup',{label:g}));groups.get(g).append(el('option',{value:id,text:tradeLabel(id,labels)}));}
 wantSelect.append(el('option',{value:'',text:'Chọn món'}),...groups.values());
 const wantQty=el('input',{type:'number',inputmode:'numeric',min:'1',max:'9999',value:'1',class:'trade-qty','aria-label':'Số lượng muốn nhận'});
 const wantAdd=button('Thêm',()=>{const id=wantSelect.value,n=parseInt(wantQty.value,10);if(!id||!(n>0))return;if(give.has(id)){status.textContent='Một món không thể vừa đưa vừa nhận.';return;}if(!want.has(id)&&want.size>=MAX_KINDS)return;want.set(id,Math.min(9999,n));wantSelect.value='';wantQty.value='1';draw();},{class:'trade-add'});
 const priceInput=el('input',{type:'number',inputmode:'numeric',min:'1',max:String(maxPrice),placeholder:'Giá cả gói (Galleons)',class:'trade-price-input','aria-label':'Giá bán'});
 const net=el('small',{class:'trade-net'});
 priceInput.addEventListener('input',()=>{price=Math.min(maxPrice,Math.max(0,parseInt(priceInput.value,10)||0));draw();});
 const wantHead=el('h3',{class:'trade-h'}),wantRow=el('div',{class:'trade-want-row'},[wantSelect,wantQty,wantAdd]),saleRow=el('div',{class:'trade-sale-row'},[priceInput,net]);
 const submit=button('Treo lên Thương hội',async()=>{
  const offer={kind,give:Object.fromEntries(give),...(kind==='sale'?{price}:{want:Object.fromEntries(want)})};
  submit.disabled=true;status.textContent='Đang treo…';
  try{await onPost(offer);dialog.close();}catch(e){status.textContent=e.message;submit.disabled=false;}
 },{class:'primary trade-submit','data-trade-submit':''});
 function chosenRow(map,id,max,label){
  const qty=el('input',{type:'number',inputmode:'numeric',min:'1',max:String(max),value:String(map.get(id)),class:'trade-qty','aria-label':'Số '+tradeLabel(id,labels)});
  qty.addEventListener('change',()=>{map.set(id,Math.min(max,Math.max(1,parseInt(qty.value,10)||1)));draw();});
  return el('li',{class:'trade-chosen-cell'},[visualItemIcon(items,id,{size:32,kind:kindOf(id)}),el('span',{text:tradeLabel(id,labels)+(label?` · ${label}`:'')}),qty,iconButton('close','Bỏ '+tradeLabel(id,labels),()=>{map.delete(id);draw();},{class:'trade-remove'})]);
 }
 function draw(){
  pick.replaceChildren(...(owned.length?owned.map(([id,n])=>{
   const tile=button('',()=>{if(give.has(id))give.delete(id);else if(give.size<MAX_KINDS&&!want.has(id))give.set(id,1);draw();},{class:'trade-tile'+(give.has(id)?' is-picked':''),'aria-pressed':String(give.has(id)),'aria-label':`${tradeLabel(id,labels)}, có ${num(n)}`,title:tradeLabel(id,labels)});
   tile.append(visualItemIcon(items,id,{size:36,kind:kindOf(id),badge:'×'+num(n)}));return tile;
  }):[el('p',{class:'trade-empty',text:'Kho đang trống.'})]));
  giveList.replaceChildren(...[...give.keys()].map(id=>chosenRow(give,id,have[id],`có ${num(have[id])}`)));
  wantList.replaceChildren(...[...want.keys()].map(id=>chosenRow(want,id,9999,'')));
  wantRow.hidden=wantList.hidden=kind!=='barter';saleRow.hidden=kind!=='sale';wantHead.textContent=kind==='sale'?'Giá bán':'Muốn nhận';
  const cut=Math.round(price*fee);net.textContent=price?`Bạn nhận ${num(price-cut)} Galleons sau phí ${Math.round(fee*100)}%.`:`Từ 1 đến ${num(maxPrice)} Galleons.`;
  submit.disabled=!give.size||(kind==='sale'?!(price>=1):!want.size);
 }
 body.append(kindSeg,
  el('h3',{class:'trade-h',text:`Đưa ra · chọn tối đa ${MAX_KINDS} loại trong Kho`}),pick,giveList,
  wantHead,wantRow,wantList,saleRow,submit);
 draw();
 return dialog;
}

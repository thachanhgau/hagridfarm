// One look for Kho, «Gia tinh», «Thửa đất» and «Tận Sức» (owner 25/12/2026): a slot is a picture and a number; the bar
// below holds the name and the buttons of the one tapped.
import {el,button,num,purse,cropVisualKind,visualItemIcon} from './ui-utils.mjs?v=27.1.39';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.39';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.39';

export const shortNum=n=>n>=1e5?num(Math.floor(n/1000))+'k':num(n);
// A price on a tile: «2,5 Tr» in Knuts, as «2.465k» would read as the coin's own K.
const SHORT_KNUTS=new Intl.NumberFormat('vi-VN',{notation:'compact',maximumFractionDigits:1});
export const shortPrice=g=>{const v=purse(g);return v===g?shortNum(g):v<1e5?num(v):SHORT_KNUTS.format(v);};
const SUPPLY=new Set(['water','boost','spring']);
/** A picture by name: «elf:dobby/sweep», «px:star», a supply, or any item. */
export function pic(items,id,size=40,kind=''){
 if(id.startsWith('elf:'))return el('img',{class:'bag-pic',src:runtimeImageUrl(`environment/elves/${id.slice(4)}.png`),alt:'',width:size,height:size,draggable:'false'});
 if(id.startsWith('px:'))return el('span',{class:'bag-pic',style:`width:${size}px;height:${size}px`},[pixelIcon(id.slice(3),Math.max(1,Math.round(size/18)))]);
 return visualItemIcon(items,id,{size,kind:kind||(SUPPLY.has(id)?id:cropVisualKind(id))});
}
export function slot(art,text,onTap,{class:cls='',label='',...attrs}={}){
 const b=button('',onTap,{class:`bag-slot ${cls}`,title:label,'aria-label':label,...attrs});
 b.append(art,...(Array.isArray(text)?text:[el('small',{text})]));
 return b;
}
export function shelfHead(text,note,onTap){
 const kids=[el('strong',{text}),...(note?[typeof note==='string'?el('span',{text:note}):note]:[])];
 if(!onTap)return el('div',{class:'bag-head'},kids);
 const b=button('',onTap,{class:'bag-head'});b.append(...kids);return b;
}
export function fillBar(bar,art,name,sub,buttons=[]){
 bar.replaceChildren(art,el('div',{class:'bag-copy'},[el('strong',{text:name}),...(sub?[el('span',{text:sub})]:[])]),...buttons);
}
/** «need» slots of a trade: the count asked for, red with «have/need» while short. Its name shows right above
 *  it on a tap or a hover (`nameTip` in mobile-game.mjs reads the title of every slot in a trade). */
export const needSlots=(items,needs,have,labelOf)=>Object.entries(needs||{}).map(([id,n])=>{
 const got=have?.[id]||0,ok=got>=n,label=`${labelOf(id)}: cần ${num(n)}, có ${num(got)}`;
 return slot(pic(items,id),ok?num(n):`${num(got)}/${num(n)}`,null,{class:ok?'is-ok':'is-short',label});
});
const GIFT={xp:['px:xp','XP'],marks:['px:tansuc','dấu thử thách'],spring:['spring','Nước suối thần'],boost:['boost','Nước phép'],hats:['elf_hat','Nón len'],cup:['px:trophy','điểm Cúp Nhà'],badges:['px:seal','Huy hiệu Hợp đồng']};
export const giftSlots=(items,reward)=>Object.entries(GIFT).filter(([k])=>reward?.[k]>0).map(([k,[art,name]])=>{
 const label=`+${num(reward[k])} ${name}`;
 return slot(pic(items,art,32),'+'+shortNum(reward[k]),null,{class:'is-gift',label});
});
export const trade=(needs,gifts)=>el('div',{class:'bag-trade'},[el('div',{class:'bag-side'},needs),pixelIcon('arrow',1),el('div',{class:'bag-side'},gifts)]);
/** A button that spends Galleons: its word, then the coin and the price. */
export function coinButton(text,price,onTap,attrs={}){
 const b=button('',onTap,{class:'bag-coin',...attrs});
 b.append(el('span',{text}),pixelIcon('coin',1),el('b',{text:num(purse(price))}));
 return b;
}
const opened=new Map();
/** What a card shows once folded: its picture, a short text under it, and a state class. */
export const asSlot=(card,art,text='',state='')=>{card.slotFace={art,text,state};return card;};
/** Owner 25/12/2026 «chỗ nào toàn chữ thì upgrade luôn»: turns every grid of cards under `root` into slots. The cards stay in the
 *  page, inside one bar at the bottom that shows only the tapped one, so their buttons, timers and tests keep working. `memo` names the list, to reopen the same card after a redraw. */
export function foldCards(root,memo){
 const cards=[...root.querySelectorAll('article')];
 if(!cards.length)return;
 const keyOf=c=>c.dataset.itemId||c.dataset.storeItem||c.dataset.marketCrop||c.querySelector('strong')?.textContent||'',slots=new Map();
 const bar=el('div',{class:'bag-bar bag-open',role:'status'});
 const open=card=>{opened.set(memo,keyOf(card));for(const [c,b] of slots){c.hidden=c!==card;b.setAttribute('aria-pressed',String(c===card));}};
 for(const card of cards){
  const name=card.querySelector('strong')?.textContent||'';
  // Cards already moved leave their grid as the previous sibling, so each heading keeps its own slots under it.
  let grid=card.previousElementSibling;
  if(!grid?.classList.contains('bag-grid')){grid=el('div',{class:'bag-grid'});card.before(grid);card.parentElement.classList.add('is-folded');}
  const {art,text,state}=card.slotFace||{art:card.querySelector('.visual-slot,img')?.cloneNode(true)??'',text:'',state:''};
  const b=slot(art,text,()=>open(card),{class:state,label:text?`${name} · ${text}`:name,'aria-pressed':'false'});
  slots.set(card,b);grid.append(b);bar.append(card);
 }
 root.append(bar);
 open(cards.find(c=>keyOf(c)===opened.get(memo))||cards[0]);
}

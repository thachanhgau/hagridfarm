// One look for Kho, «Gia tinh», «Thửa đất» and «Tận Sức» (owner 25/12/2026): a slot is a picture and a number; the bar
// below holds the name and the buttons of the one tapped.
import {el,button,num,visualItemIcon} from './ui-utils.mjs?v=27.1.26';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.26';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.26';

export const shortNum=n=>n>=1e5?num(Math.floor(n/1000))+'k':num(n);
const SUPPLY=new Set(['water','boost','spring']);
/** A picture by name: «elf:dobby/sweep», «px:star», a supply, or any item. */
export function pic(items,id,size=40,kind=''){
 if(id.startsWith('elf:'))return el('img',{class:'bag-pic',src:runtimeImageUrl(`environment/elves/${id.slice(4)}.png`),alt:'',width:size,height:size,draggable:'false'});
 if(id.startsWith('px:'))return el('span',{class:'bag-pic',style:`width:${size}px;height:${size}px`},[pixelIcon(id.slice(3),Math.max(1,Math.round(size/18)))]);
 return visualItemIcon(items,id,{size,kind:kind||(SUPPLY.has(id)?id:'')});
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
/** «need» slots of a trade: the count asked for, red with «have/need» while short. A tap says the name. */
export const needSlots=(items,needs,have,labelOf,say)=>Object.entries(needs||{}).map(([id,n])=>{
 const got=have?.[id]||0,ok=got>=n,label=`${labelOf(id)}: cần ${num(n)}, có ${num(got)}`;
 return slot(pic(items,id),ok?num(n):`${num(got)}/${num(n)}`,()=>say(label),{class:ok?'is-ok':'is-short',label});
});
const GIFT={spring:['spring','Nước suối thần'],boost:['boost','Nước phép'],hats:['elf_hat','Nón len'],cup:['px:trophy','Cúp Nhà'],badges:['px:seal','Huy hiệu Hợp đồng']};
export const giftSlots=(items,reward,say)=>Object.entries(GIFT).filter(([k])=>reward?.[k]>0).map(([k,[art,name]])=>{
 const label=`+${num(reward[k])} ${name}`;
 return slot(pic(items,art,32),'+'+num(reward[k]),()=>say(label),{class:'is-gift',label});
});
export const trade=(needs,gifts)=>el('div',{class:'bag-trade'},[el('div',{class:'bag-side'},needs),pixelIcon('arrow',1),el('div',{class:'bag-side'},gifts)]);
/** A button that spends Galleons: its word, then the coin and the price. */
export function coinButton(text,price,onTap,attrs={}){
 const b=button('',onTap,{class:'bag-coin',...attrs});
 b.append(el('span',{text}),pixelIcon('coin',1),el('b',{text:num(price)}));
 return b;
}

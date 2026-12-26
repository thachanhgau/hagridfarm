// V27 «Tận Sức 500+» (server garden-endgame-core + garden-alchemy-core + garden-story-endgame):
// Hợp đồng · Lò ủ · Truyện. Owner 25/12/2026: what to give and what comes back are pictures; a tap on one says its name.
import {$,el,button,num,closeOnBackdrop} from './ui-utils.mjs?v=27.1.28';
import {iconButton,pixelIcon} from './pixel-icons.mjs?v=27.1.28';
import {pic,slot,shelfHead,needSlots,giftSlots,trade,coinButton} from './bag-ui.mjs?v=27.1.28';
import {showHagridLetter} from './hagrid-letter-ui.mjs?v=27.1.28';

const pad=n=>String(n).padStart(2,'0');
const clockText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;};
const letterBody=text=>String(text||'').replace(/^\s*Con thân mến!\s*/,'').replace(/\s*—\s*Hagrid\s*$/,'');

export function createEndgamePanel({getSnapshot,actEndgame,actAlchemy,setFrame,labelOf,items,notify}){
 let tab='contracts';
 const body=el('div',{class:'elf-care-body endgame-body'});
 const tabs=el('div',{class:'v27-tabs',role:'tablist','aria-label':'Mục Tận Sức 500+'});
 const dialog=el('dialog',{id:'endgamePanel',class:'owl-letter elf-care endgame-panel','aria-labelledby':'endgameTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'endgameTitle',text:'Kỷ Nguyên Tận Sức 500+'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  tabs,body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);

 const say=text=>notify(text);
 const spend=()=>getSnapshot()?.wallet?.spendable??0;
 // Each effect in a few words beside its picture; a tap on it says the server's whole line.
 const EFFECT={golden_harvest:['px:xp','+25%','XP gặt và giao đơn · 2 giờ'],silver_dew:['px:clock','−50%','Rút nửa giờ chờ của cây và hồ'],bond_nectar:['px:heart','×2','Gắn kết cả đàn · 4 giờ'],elf_elixir:['elf:dobby/cheer','+12','Công gia tinh · 24 giờ']};

 function renderContracts(snap,eg){
  const nodes=(eg.stages||[]).map(st=>el('section',{class:'bag-shelf eg-stage'+(st.done?' is-done':st.active?' is-now':' is-later')},[
   shelfHead(st.title,st.done?pixelIcon('check',1):st.active?'':pixelIcon('lock',1)),
   ...(st.done?[]:[trade(needSlots(items,st.items,st.have,labelOf,say),giftSlots(items,st.reward,say))]),
   ...(st.active&&!st.done?[el('div',{class:'bag-acts'},[
    button(st.canDeliver?'Giao':'Chưa đủ',async()=>{
     const res=await actEndgame({op:'deliver',stage:st.stage});
     if(res?.ok){notify(`${st.title}: ${st.reward.label}.`);render();}
    },{class:'primary',disabled:!st.canDeliver,'data-eg-deliver':String(st.stage)}),
    ...(eg.fastTrackUsed?[]:[coinButton('Tài trợ',eg.fastTrackCost,async()=>{
     const res=await actEndgame({op:'fastTrack',stage:st.stage});
     if(res?.ok){notify(`Đã tài trợ ${st.title}: ${st.reward.label}.`);render();}
    },{disabled:spend()<eg.fastTrackCost,title:'Xong ngay chặng này, không cần giao đồ. Một lần mỗi tuần.'})]),
   ])]:[]),
  ]));
  const worn=snap?.flooFrames?.worn;
  if(eg.frames?.length)nodes.push(el('section',{class:'bag-shelf'},[
   shelfHead('Khung Floo',el('span',{class:'eg-badges'},[pixelIcon('seal',1),`${num(eg.badges)} huy hiệu`])),
   el('ul',{class:'eg-frames'},eg.frames.map(fr=>el('li',{},[
    el('span',{class:'work-frame-swatch','data-frame':fr.key,'aria-hidden':'true'}),
    el('strong',{text:fr.label.replace(/^Khung /,'')}),
    fr.unlocked&&setFrame
     ?button(worn===fr.key?'Tháo':'Đeo',async()=>{const on=worn===fr.key,r=await setFrame(on?null:fr.key);if(r?.ok){notify(on?'Đã tháo khung Floo.':`Đã đeo ${fr.label} trên Mạng Floo.`);render();}},{class:worn===fr.key?'':'primary'})
     :el('span',{class:'eg-track',style:`--at:${Math.min(100,fr.progress/fr.need*100)}%`,text:`${num(fr.progress)}/${num(fr.need)}`}),
   ]))),
  ]));
  return nodes;
 }

 function renderAlchemy(snap,al){
  return [el('div',{class:'bag-shelves'},(al.elixirs||[]).map(ex=>{
   const [art,big,line]=EFFECT[ex.id]||['boost','',ex.summary];
   return el('section',{class:'bag-shelf eg-elixir'+(ex.activeUntil?' is-now':'')},[
    shelfHead(ex.title,`còn ${ex.left}/${ex.cap}`),
    trade(needSlots(items,ex.inputs,ex.have,labelOf,say),[slot(pic(items,art),big,()=>say(ex.summary),{class:'is-gift',label:ex.summary}),el('p',{class:'eg-effect',text:ex.activeUntil?`Đang bật đến ${clockText(ex.activeUntil)}`:line})]),
    el('div',{class:'bag-acts'},[
     button(ex.left<1?'Hết lượt':ex.canBrew?'Ủ':'Chưa đủ',async()=>{
      const res=await actAlchemy({op:'brew',elixirId:ex.id});
      if(res?.ok){notify(`Đã ủ ${ex.title}: ${ex.summary}.`);render();}
     },{class:'primary',disabled:!ex.canBrew,'data-alchemy-brew':ex.id}),
     ...(!al.catalystUsed&&ex.left>0?[coinButton('Xúc tác',al.catalystCost,async()=>{
      const res=await actAlchemy({op:'catalyst',elixirId:ex.id});
      if(res?.ok){notify(`Xúc tác ${ex.title}: ${ex.summary}.`);render();}
     },{disabled:spend()<al.catalystCost,title:'Ủ ngay, không cần nguyên liệu. Một lần mỗi ngày.'})]:[]),
    ]),
   ]);
  }))];
 }

 // A chapter shows its steps once its level is reached; the ones still far off are one line each.
 function renderChapters(eg,level){
  const stepSlot=s=>{
   const label=s.itemId?`${labelOf(s.itemId)}: cần ${num(s.target)}, có ${num(s.current)}`:s.label;
   const art=s.itemId||(/huy hiệu/i.test(s.label)?'px:seal':/gắn kết/i.test(s.label)?'px:heart':/mẻ/i.test(s.label)?'boost':'px:star');
   return slot(pic(items,art),s.done?num(s.target):`${num(s.current)}/${num(s.target)}`,()=>say(label),{class:s.done?'is-ok':'is-short',label});
  };
  return (eg.chapters||[]).map(ch=>{
   const here=!ch.claimed&&level>=ch.level;
   const read=()=>showHagridLetter({greeting:'Con thân mến!',mode:'gift',letter:{paragraphs:[letterBody(ch.letter)],signature:'Hagrid'}});
   return el('section',{class:'bag-shelf eg-stage'+(ch.claimed?' is-done':here?' is-now':' is-later')},[
    shelfHead(ch.title,ch.claimed?pixelIcon('check',1):here?'':el('span',{class:'eg-badges'},[pixelIcon('lock',1),`Cấp ${num(ch.level)}`]),ch.claimed?read:null),
    ...(here?[
     trade(ch.steps.map(stepSlot),[...giftSlots(items,ch.reward,say),slot(pic(items,'px:trophy'),'',()=>say(`Kỷ vật: ${ch.keepsake}`),{class:'is-gift',label:`Kỷ vật: ${ch.keepsake}`})]),
     el('div',{class:'bag-acts'},[
      button(ch.claimable?'Nhận quà':'Chưa đủ',async()=>{
       const res=await actEndgame({op:'claimChapter',chapterId:ch.id});
       if(res?.ok){
        notify(`Xong «${ch.title}»: ${ch.reward.label}!`);
        showHagridLetter({greeting:'',mode:'gift',letter:{paragraphs:[ch.scene],signature:'Hagrid'}});
        render();
       }
      },{class:'primary',disabled:!ch.claimable,'data-eg-chapter':ch.id}),
      button('Đọc thư',read),
     ]),
    ]:[]),
   ]);
  });
 }

 function render(){
  const snap=getSnapshot(),level=snap?.garden?.progression?.level||1;
  const eg=snap?.endgame,al=snap?.alchemy;
  tabs.replaceChildren(...[['contracts','Hợp đồng','work'],['alchemy','Lò ủ','boost'],['story','Truyện','book']].map(([id,text,px])=>el('button',{
   type:'button',class:'v27-tab',role:'tab','aria-pressed':String(tab===id),onclick:()=>{tab=id;render();},
  },[pixelIcon(px,1),el('span',{text})])));
  if(!eg||!al){body.replaceChildren(el('p',{class:'meta',text:'Cần kết nối tài khoản.'}));return;}
  if(!eg.unlocked){body.replaceChildren(el('div',{class:'bag-empty'},[pixelIcon('lock',3),el('strong',{text:'Mở ở cấp 500'}),el('span',{class:'eg-track',style:`--at:${level/5}%`,text:`${num(level)}/500`})]));return;}
  const at=dialog.scrollTop;
  body.replaceChildren(...(tab==='contracts'?renderContracts(snap,eg):tab==='alchemy'?renderAlchemy(snap,al):renderChapters(eg,level)));
  dialog.scrollTop=at;
 }

 return {
  open(startTab){if(startTab)tab=startTab;render();dialog.showModal();},
  sync(){if(dialog.open)render();},
 };
}

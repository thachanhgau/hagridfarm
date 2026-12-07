// V27 «Tận Sức 500+» (server garden-endgame-core + garden-alchemy-core + garden-story-endgame):
// 3 tabs — Hợp đồng tuần · Lò Ủ Tinh Chất · Hồi 5 Truyện Tận Sức.
import {$,el,button,num,closeOnBackdrop} from './ui-utils.mjs?v=27.1.10';
import {iconButton,pixelIcon} from './pixel-icons.mjs?v=27.1.10';
import {showHagridLetter} from './hagrid-letter-ui.mjs?v=27.1.10';

const pad=n=>String(n).padStart(2,'0');
const clockText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;};
const letterBody=text=>String(text||'').replace(/^\s*Con thân mến!\s*/,'').replace(/\s*—\s*Hagrid\s*$/,'');

export function createEndgamePanel({getSnapshot,actEndgame,actAlchemy,setFrame,labelOf,notify}){
 let tab='contracts';
 const body=el('div',{class:'elf-care-body endgame-body'});
 const tabs=el('div',{class:'v27-tabs',role:'tablist','aria-label':'Mục Tận Sức 500+'});
 const dialog=el('dialog',{id:'endgamePanel',class:'owl-letter elf-care endgame-panel','aria-labelledby':'endgameTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'endgameTitle',text:'Kỷ Nguyên Tận Sức 500+'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  tabs,body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);

 function lockedView(level){
  return [
   el('div',{class:'eg-banner'},[
    el('strong',{text:`Mở khóa ở Cấp 500 (hiện tại Cấp ${num(level)})`}),
    el('small',{text:'Chạm mốc Cấp 500 sẽ mở trọn bộ Kỷ Nguyên Tận Sức: Hợp đồng tuần Đại Sảnh Đường & Bộ Pháp Thuật, Lò Ủ Tinh Chất Thảo Dược (4 bình tinh chất), Gắn kết Siêu Việt (Cấp 6–10), Kỹ năng sinh vật Bậc 3–4, Đơn Đại Tiệc 4–5★ và Hồi 5 Truyện Vườn Bác Hagrid (Cấp 520–2.000).'}),
   ]),
  ];
 }

 function renderContracts(snap,eg){
  const spendable=snap?.wallet?.spendable??0;
  const nodes=[
   el('div',{class:'eg-banner'},[
    el('strong',{text:`Hợp đồng tuần ${eg.weekKey} · ${num(eg.badges)} Huy hiệu Hợp đồng`}),
    el('small',{text:'Giao nông sản, sản vật & trái cây tồn kho theo 3 chặng tăng dần để nhận Nước suối thần, Nón len, điểm Cúp Nhà và mở 3 Khung Floo độc quyền.'}),
   ]),
  ];
  for(const st of eg.stages||[]){
   const chips=Object.entries(st.items||{}).map(([id,need])=>{
    const have=st.have?.[id]||0;
    return el('span',{class:'eg-req-chip'+(have<need?' is-short':''),text:`${labelOf(id)}: ${num(have)}/${num(need)}`});
   });
   const acts=[];
   if(st.done){
    acts.push(el('span',{class:'eg-active-tag',text:'✓ Đã hoàn thành'}));
   }else if(st.active){
    acts.push(button(st.canDeliver?'Giao chặng này':'Kho chưa đủ',async()=>{
     const res=await actEndgame({op:'deliver',stage:st.stage});
     if(res?.ok){notify(`📜 ${st.title}: ${st.reward.label}.`);render();}
    },{class:'primary',disabled:!st.canDeliver,'data-eg-deliver':String(st.stage)}));
    if(!eg.fastTrackUsed){
     const shortG=spendable<eg.fastTrackCost;
     acts.push(button(`Tài trợ Nhanh (${num(eg.fastTrackCost)} G)`,async()=>{
      const res=await actEndgame({op:'fastTrack',stage:st.stage});
      if(res?.ok){notify(`⚡ Đã tài trợ hoàn tất ${st.title}: ${st.reward.label}.`);render();}
     },{class:'elf-qty-btn',disabled:shortG,title:shortG?'Chưa đủ Galleons':'1 lần mỗi tuần · Hoàn tất ngay chặng đang mở'}));
    }
   }else{
    acts.push(el('small',{class:'meta',text:`Hoàn thành Chặng ${st.stage} trước`}));
   }
   nodes.push(el('article',{class:'eg-stage-card'+(st.done?' is-done':!st.active?' is-locked':'')},[
    el('div',{class:'elf-box-row'},[el('strong',{text:st.title}),el('small',{class:'meta',text:st.reward.label})]),
    el('div',{class:'eg-req-list'},chips),
    el('div',{class:'elf-qty-bar'},acts),
   ]));
  }
  const floo=snap?.flooFrames;
  if(eg.frames?.length){
   nodes.push(el('p',{class:'sheet-label',text:'Khung Floo Hợp đồng tuần'}));
   for(const fr of eg.frames){
    const worn=floo?.worn===fr.key;
    nodes.push(el('div',{class:'elf-offer-card'},[
     el('div',{class:'elf-offer-copy'},[
      el('strong',{text:fr.label}),
      el('small',{class:'meta',text:`${fr.rule} (${fr.progress}/${fr.need})`}),
     ]),
     fr.unlocked&&setFrame
      ?button(worn?'Tháo':'Đeo khung',async()=>{const r=await setFrame(worn?null:fr.key);if(r?.ok){notify(worn?'Đã tháo khung Floo.':`Đã đeo ${fr.label} trên Mạng Floo.`);render();}},{class:worn?'':'primary'})
      :el('span',{class:'elf-offer-cap',text:`${fr.progress}/${fr.need}`}),
    ]));
   }
  }
  return nodes;
 }

 function renderAlchemy(snap,al){
  const spendable=snap?.wallet?.spendable??0;
  const grid=el('div',{class:'eg-alchemy-grid'},(al.elixirs||[]).map(ex=>{
   const chips=Object.entries(ex.inputs||{}).map(([id,need])=>{
    const have=ex.have?.[id]||0;
    return el('span',{class:'eg-req-chip'+(have<need?' is-short':''),text:`${labelOf(id)}: ${num(have)}/${num(need)}`});
   });
   const shortG=spendable<al.catalystCost;
   return el('article',{class:'eg-elixir-card'+(ex.activeUntil?' is-active':'')},[
    el('div',{class:'elf-box-row'},[
     el('strong',{text:ex.title}),
     el('span',{class:'elf-offer-cap',text:`Còn ${ex.left}/${ex.cap} hôm nay`}),
    ]),
    el('small',{class:'meta',text:ex.summary}),
    ex.activeUntil?el('span',{class:'eg-active-tag',text:`Đang bật đến ${clockText(ex.activeUntil)}`}):null,
    el('div',{class:'eg-req-list'},chips),
    el('div',{class:'elf-qty-bar'},[
     button(ex.left<1?'Hết lượt':ex.canBrew?'Ủ tinh chất':'Thiếu đồ',async()=>{
      const res=await actAlchemy({op:'brew',elixirId:ex.id});
      if(res?.ok){notify(`⚗ Đã ủ ${ex.title}: ${ex.summary}.`);render();}
     },{class:'primary',disabled:!ex.canBrew,'data-alchemy-brew':ex.id}),
     !al.catalystUsed&&ex.left>0?button(`Xúc tác (${num(al.catalystCost)} G)`,async()=>{
      const res=await actAlchemy({op:'catalyst',elixirId:ex.id});
      if(res?.ok){notify(`✨ Xúc tác ${ex.title}: ${ex.summary}.`);render();}
     },{class:'elf-qty-btn',disabled:shortG,title:'1 lần/ngày · Ủ ngay không cần nguyên liệu'}):null,
    ].filter(Boolean)),
   ].filter(Boolean));
  }));
  return [
   el('div',{class:'eg-banner'},[
    el('strong',{text:`Lò Ủ Tinh Chất Thảo Dược · Đã ủ ${num(al.totalBrewed)} mẻ`}),
    el('small',{text:'Dùng nông sản cấp cao và sản vật để ủ tinh chất tăng XP, tăng tốc vườn, nhân đôi điểm gắn kết hoặc tăng ca gia tinh.'}),
   ]),
   grid,
  ];
 }

 function renderChapters(eg){
  const nodes=[
   el('div',{class:'eg-banner'},[
    el('strong',{text:'Hồi 5 · Truyện Kỷ Nguyên Tận Sức (Cấp 520 – 2.000)'}),
    el('small',{text:'Hoàn tất mỗi chương để nhận Nước suối thần, Nước phép, Nón len và kỷ vật trưng bày trên Kệ kỷ vật.'}),
   ]),
  ];
  for(const ch of eg.chapters||[]){
   const chips=(ch.steps||[]).map(s=>{
    const text=s.itemId?`Giao ${labelOf(s.itemId)} ${num(s.current)}/${num(s.target)}`:`${s.label} (${num(s.current)}/${num(s.target)})`;
    return el('span',{class:'eg-req-chip'+(s.done?'':' is-short'),text:(s.done?'✓ ':'')+text});
   });
   nodes.push(el('article',{class:'eg-stage-card'+(ch.claimed?' is-done':'')},[
    el('div',{class:'elf-box-row'},[
     el('strong',{text:`Cấp ${num(ch.level)} · ${ch.title}`}),
     el('span',{class:'elf-offer-cap',text:`Kỷ vật: ${ch.keepsake}`}),
    ]),
    el('div',{class:'eg-req-list'},chips),
    el('small',{class:'meta',text:`Quà: ${ch.reward.label}`}),
    el('div',{class:'elf-qty-bar'},[
     button('Đọc thư bác Hagrid',()=>showHagridLetter({greeting:'Con thân mến!',mode:'gift',letter:{paragraphs:[letterBody(ch.letter)],signature:'Hagrid'}}),{class:'elf-qty-btn'}),
     ch.claimed?el('span',{class:'eg-active-tag',text:'✓ Đã nhận & mở lên Kệ kỷ vật'})
      :button(ch.claimable?'Nhận quà & Kỷ vật':'Chưa đủ điều kiện',async()=>{
       const res=await actEndgame({op:'claimChapter',chapterId:ch.id});
       if(res?.ok){
        notify(`🏆 Đã hoàn thành «${ch.title}»: ${ch.reward.label}!`);
        showHagridLetter({greeting:'',mode:'gift',letter:{paragraphs:[ch.scene],signature:'Hagrid'}});
        render();
       }
      },{class:'primary',disabled:!ch.claimable,'data-eg-chapter':ch.id}),
    ]),
   ]));
  }
  return nodes;
 }

 function render(){
  const snap=getSnapshot(),level=snap?.garden?.progression?.level||1;
  const eg=snap?.endgame,al=snap?.alchemy;
  tabs.replaceChildren(...[['contracts','Hợp đồng tuần','work'],['alchemy','Lò Ủ Tinh Chất','boost'],['story','Hồi 5 Truyện','book']].map(([id,text,px])=>el('button',{
   type:'button',class:'v27-tab',role:'tab','aria-pressed':String(tab===id),onclick:()=>{tab=id;render();},
  },[pixelIcon(px,1),el('span',{text})])));
  if(!eg||!al){body.replaceChildren(el('p',{class:'meta',text:'Cần kết nối tài khoản.'}));return;}
  if(!eg.unlocked){body.replaceChildren(...lockedView(level));return;}
  body.replaceChildren(...(tab==='contracts'?renderContracts(snap,eg):tab==='alchemy'?renderAlchemy(snap,al):renderChapters(eg)));
 }

 return {
  open(startTab){if(startTab)tab=startTab;render();dialog.showModal();},
  sync(){if(dialog.open)render();},
 };
}

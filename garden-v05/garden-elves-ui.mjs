// «Gia tinh trông vườn» (V27 upgrade, server garden-elf-core + garden-elf-offers):
// 3 tabs — Hộp công & Ca trực · Offer Gia tinh · Nhật ký ca.
// Clear numbers everywhere (1 Vớ = 1 công, 1 Nón = 2 công, daily cap breakdown, exact Đưa → Nhận offers).
import {$,el,button,num,visualItemIcon,closeOnBackdrop} from './ui-utils.mjs?v=27.1.11';
import {iconButton,pixelIcon} from './pixel-icons.mjs?v=27.1.11';
import {elfJobText,elfShiftText} from './garden-elves.mjs?v=27.1.11';

const WAGES=Object.freeze([['elf_sock','Vớ len',1],['elf_hat','Nón len',2]]);
const MODES=Object.freeze([['auto','Luôn trực'],['away','Chỉ khi vắng'],['paused','Tạm nghỉ']]);
const TASKS=Object.freeze([
 ['harvest','Gặt cây chín',1],['feed','Cho thú ăn',1],
 ['pond','Ao & Vớt rêu',130],['duty','Ma lùm & Gốc khô',130],['orchard','Cây ăn quả',260],
]);
const NO_RECHARGE=new Set(['merfolk','fairy','norbert']);
const MAX_BOX=999;
const wageName=id=>WAGES.find(([key])=>key===id)?.[1]||id;
const pad=n=>String(n).padStart(2,'0');
const clockText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;};
const dayClockText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth()+1)} ${clockText(ms)}`;};

export function createElfCare({getSnapshot,fill,act,openKnit,labelOf,items,notify}){
 let tab='shift';
 const body=el('div',{class:'elf-care-body'});
 const tabs=el('div',{class:'v27-tabs',role:'tablist','aria-label':'Mục Gia tinh'});
 const dialog=el('dialog',{id:'elfCare',class:'owl-letter elf-care','aria-labelledby':'elfCareTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'elfCareTitle',text:'Gia tinh trông vườn'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  tabs,body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);

 const send=cmd=>act?act(cmd):cmd.op==='fill'&&fill?fill(cmd.itemId,cmd.amount):Promise.resolve({ok:false});

 function renderShift(snap,view,stock){
  const level=snap?.garden?.progression?.level||1;
  const cap=Math.max(1,view.cap||6);
  const done=Math.max(0,cap-(view.left??cap));
  const pct=Math.min(100,Math.round((done/cap)*100));
  const credits=view.totalCredits??((view.box.elf_sock||0)+(view.box.elf_hat||0)*2+(view.credit||0));
  const watchOn=Boolean(view.nightWatchUntil&&view.nightWatchUntil>Date.now());
  const bonusNote=view.bonusCap>0?`Cơ bản ${view.baseCap} + thưởng ${view.bonusCap}`:'Mốc 150→10 · 250→16 · 500→24';
  const kpis=el('div',{class:'elf-kpi-grid'},[
   el('div',{class:'elf-kpi is-shift'},[
    el('small',{text:'Công hôm nay'}),
    el('strong',{text:`${done} / ${cap} công`}),
    el('div',{class:'elf-kpi-bar','aria-hidden':'true'},[el('i',{style:`width:${pct}%`})]),
    el('span',{text:bonusNote}),
   ]),
   el('div',{class:'elf-kpi is-credits'},[
    el('small',{text:'Sức công trong hộp'}),
    el('strong',{text:`${num(credits)} công`}),
    el('span',{text:`1 Vớ = 1 công · 1 Nón = 2 công${view.credit?' · +1 dư':''}`}),
   ]),
   el('div',{class:`elf-kpi is-watch${watchOn?' is-active':''}`},[
    el('small',{text:'Ca Trực Đêm 12 giờ'}),
    el('strong',{text:watchOn?`Đến ${clockText(view.nightWatchUntil)}`:'Chưa bật'}),
    el('span',{text:watchOn?'+18 công & chặn ma lùm':'Đổi 3 Nón ở tab Offer'}),
   ]),
  ]);

  const boxCards=WAGES.map(([id,label,worth])=>{
   const have=stock[id]||0,inBox=view.box[id]||0,room=Math.max(0,MAX_BOX-inBox),maxAdd=Math.min(have,room);
   const doFill=async n=>{const res=await send({op:'fill',itemId:id,amount:n});if(res?.ok){notify([`Đã bỏ ${num(n)} ${label} (+${num(n*worth)} công) vào hộp gia tinh.`,elfShiftText(res.receipt?.elfJobs)].filter(Boolean).join(' · '));render();}};
   const doWithdraw=async n=>{const res=await send({op:'withdraw',itemId:id,amount:n});if(res?.ok){notify(`Đã rút ${num(n)} ${label} về Kho.`);render();}};
   return el('section',{class:'elf-box-card elf-wage-card'},[
    el('div',{class:'elf-wage-head'},[
     el('div',{class:'elf-wage-lead'},[
      el('div',{class:'elf-wage-icon','aria-hidden':'true'},[visualItemIcon(items,`recipe_${id}`,{size:38})]),
      el('div',{class:'elf-wage-title'},[
       el('strong',{text:label}),
       el('span',{class:'elf-worth-pill',text:`${worth} công / món`}),
      ]),
     ]),
     el('div',{class:'elf-wage-stats'},[
      el('span',{class:'elf-stat-chip',text:`Hộp ${num(inBox)}/${MAX_BOX}`}),
      el('span',{class:`elf-stat-chip${have>0?' is-have':' is-empty'}`,text:`Kho ${num(have)}`}),
     ]),
    ]),
    el('div',{class:'elf-wage-controls'},[
     el('div',{class:'elf-qty-steppers'},[1,5,10].map(n=>button(`+${n}`,()=>doFill(n),{class:'elf-qty-btn',disabled:maxAdd<n,'data-elf-wage':`${id}:${n}`}))),
     button(maxAdd>0?`Bỏ tất cả (${num(maxAdd)})`:'Hết trong kho',()=>doFill(maxAdd),{class:'elf-qty-btn elf-qty-max primary',disabled:maxAdd<1,'data-elf-wage':id}),
     el('div',{class:'elf-qty-withdraw'},[
      button('-1 về kho',()=>doWithdraw(1),{class:'elf-qty-btn is-ghost',disabled:inBox<1}),
      inBox>1?button(`Rút hết (${num(inBox)})`,()=>doWithdraw(inBox),{class:'elf-qty-btn is-ghost'}):null,
     ].filter(Boolean)),
    ]),
   ]);
  });

  const knitBtn=openKnit?el('button',{type:'button',class:'elf-knit-btn',onclick:()=>{dialog.close();openKnit();}},[pixelIcon('craft',1),el('span',{text:'Đan Vớ & Nón'})]):null;
  const modeBar=el('section',{class:'elf-box-card elf-config-card'},[
   el('div',{class:'elf-box-row'},[
    el('div',{class:'elf-config-head'},[
     el('strong',{text:'Chế độ trực & Danh sách việc'}),
     el('small',{text:'Tùy chỉnh ca trực tự động cho gia tinh'}),
    ]),
    knitBtn,
   ].filter(Boolean)),
   el('div',{class:'elf-mode-seg',role:'group','aria-label':'Chế độ trực gia tinh'},MODES.map(([id,text])=>button(text,async()=>{
    const res=await send({op:'config',mode:id});if(res?.ok){notify(`Chế độ gia tinh: ${text}.`);render();}
   },{class:'elf-mode-btn','aria-pressed':String((view.mode||'auto')===id)}))),
   el('div',{class:'elf-task-chips',role:'group','aria-label':'Việc gia tinh phụ trách'},TASKS.filter(([,,lv])=>level>=lv).map(([id,text])=>{
    const on=(view.tasks?.[id])!==false;
    return button(`${on?'✓ ':'○ '}${text}`,async()=>{
     const res=await send({op:'config',tasks:{[id]:!on}});if(res?.ok){render();}
    },{class:'elf-task-chip','aria-pressed':String(on)});
   })),
  ]);

  return [kpis,...boxCards,modeBar];
 }

 function renderOffers(snap,view){
  const offers=view.offers;
  if(!offers?.items?.length)return [el('div',{class:'elf-empty-card',text:'Chưa có offer gia tinh.'})];
  const spendable=snap?.wallet?.spendable??0;
  const creatures=(snap?.garden?.progression?.creatures||[]).map(c=>c.species).filter(sp=>!NO_RECHARGE.has(sp));
  const usedSkills=snap?.skills?.creatures||{};
  const totalSocks=(snap?.garden?.progression?.inventory?.elf_sock||0)+(view.box.elf_sock||0);
  const totalHats=(snap?.garden?.progression?.inventory?.elf_hat||0)+(view.box.elf_hat||0);
  const nodes=[
   el('div',{class:'elf-offer-banner'},[
    el('span',{class:'elf-offer-banner-note',text:'Đồ len ưu tiên lấy từ Kho trước, thiếu mới lấy từ Hộp công.'}),
    el('div',{class:'elf-offer-banner-pills'},[
     el('span',{class:'elf-stat-chip is-have',text:`${num(totalSocks)} Vớ len`}),
     el('span',{class:'elf-stat-chip is-have',text:`${num(totalHats)} Nón len`}),
    ]),
   ]),
  ];
  for(const grp of offers.groups||[]){
   const list=offers.items.filter(item=>item.group===grp.id);
   if(!list.length)continue;
   const sec=el('section',{class:'elf-offer-group'},[
    el('div',{class:'elf-sec-head'},[el('span',{text:grp.label})]),
   ]);
   for(const item of list){
    let targetSelect=null;
    if(item.needsTarget){
     targetSelect=el('select',{class:'elf-offer-select','aria-label':'Chọn sinh vật tiếp sức kỹ năng'});
     const eligible=creatures.filter(sp=>(usedSkills[sp]?.left??1)<(usedSkills[sp]?.charges??1));
     const pool=eligible.length?eligible:creatures;
     if(!pool.length)targetSelect.append(el('option',{value:'',text:'Chưa có thú'}));
     for(const sp of pool){
      const left=usedSkills[sp]?.left,cap=usedSkills[sp]?.charges;
      const suffix=cap?` (${left}/${cap})`:'';
      targetSelect.append(el('option',{value:sp,text:`${labelOf?labelOf(sp):sp}${suffix}`}));
     }
    }
    const galleonsShort=item.galleons>0&&spendable<item.galleons;
    const haveNote=Object.entries(item.give||{}).map(([id,need])=>`${num(item.have?.[id]||0)}/${num(need)}`).join(' · ');
    const canGo=item.affordable&&!galleonsShort&&(!item.needsTarget||Boolean(targetSelect?.value));
    const btnText=!item.unlocked?`Cấp ${item.level}`:item.left<1?'Hết lượt':galleonsShort?'Thiếu G':'Đổi ngay';
    sec.append(el('article',{class:'elf-offer-card'+(item.galleons?' is-galleons':'')},[
     el('div',{class:'elf-offer-copy'},[
      el('div',{class:'elf-offer-title'},[
       el('strong',{text:item.title}),
       el('span',{class:'elf-offer-cap',text:item.unlocked?`Còn ${item.left}/${item.cap} hôm nay`:`Mở từ cấp ${item.level}`}),
      ]),
      el('div',{class:'elf-offer-flow'},[
       el('span',{class:'elf-offer-give',text:`Đưa: ${item.giveText}${haveNote?` (${haveNote})`:''}`}),
       el('span',{class:'elf-offer-arrow',text:'→'}),
       el('span',{class:'elf-offer-get',text:`Nhận: ${item.getText}`}),
      ]),
     ]),
     el('div',{class:'elf-offer-act'},[
      targetSelect,
      button(btnText,async()=>{
       const cmd={op:'offer',offerId:item.id,...(targetSelect?.value?{target:targetSelect.value}:{})};
       const res=await send(cmd);
       if(res?.ok){notify(`${item.title}: ${item.getText}.`);render();}
      },{class:'elf-offer-btn primary',disabled:!canGo,'data-elf-offer':item.id}),
     ].filter(Boolean)),
    ]));
   }
   nodes.push(sec);
  }
  return nodes;
 }

 function renderLog(view){
  const jobs=view.jobs||[],past=view.past||[];
  const out=[el('div',{class:'elf-sec-head'},[
   el('span',{text:'Nhật ký ca trực hôm nay'}),
   el('b',{class:'elf-sec-badge',text:`${jobs.length}/${view.cap} công`}),
  ])];
  if(!jobs.length&&!past.length){
   out.push(el('div',{class:'elf-empty-card',text:'Chưa có ca trực nào. Bỏ Vớ hoặc Nón len vào hộp để gia tinh bắt đầu làm việc.'}));
   return out;
  }
  const makeRow=(job,timeStr)=>el('div',{class:'elf-log-row'},[
   el('span',{class:'elf-log-time',text:timeStr}),
   el('span',{class:'elf-log-desc',text:elfJobText(job)}),
   el('span',{class:'elf-log-wage',text:wageName(job.wage)}),
  ]);
  if(jobs.length)out.push(el('div',{class:'elf-log-list'},jobs.map(job=>makeRow(job,clockText(job.at)))));
  if(past.length){
   out.push(el('div',{class:'elf-sec-head'},[el('span',{text:'Ca trực khi vắng (ngày trước)'}),el('b',{class:'elf-sec-badge',text:`${past.length} ca`})]));
   out.push(el('div',{class:'elf-log-list'},past.map(job=>makeRow(job,dayClockText(job.at)))));
  }
  return out;
 }

 function render(){
  const snap=getSnapshot(),view=snap?.elves,stock=snap?.garden?.progression?.inventory||{};
  tabs.replaceChildren(...[['shift','Hộp công & Ca trực','chest'],['offers','Offer Gia tinh','shop'],['log','Nhật ký ca','book']].map(([id,text,px])=>{
   const b=el('button',{type:'button',class:'v27-tab',role:'tab','aria-pressed':String(tab===id),onclick:()=>{tab=id;render();}},[pixelIcon(px,1),el('span',{text})]);
   return b;
  }));
  if(!view){body.replaceChildren(el('p',{class:'meta',text:'Cần kết nối tài khoản.'}));return;}
  body.replaceChildren(...(tab==='shift'?renderShift(snap,view,stock):tab==='offers'?renderOffers(snap,view):renderLog(view)));
 }
 return {
  open(startTab){if(startTab)tab=startTab;render();dialog.showModal();},
  sync(){if(dialog.open)render();},
 };
}

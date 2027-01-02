// «Gia tinh trông vườn» (server garden-elf-core + garden-elf-offers): Ca trực · Đổi đồ · Nhật ký.
// Owner 25/12/2026 «làm lại UI thể hiện trực quan»: the elf at work, the wool as pictures, one slider for the box, one
// button for the deal picked.
import {$,el,button,num,closeOnBackdrop} from './ui-utils.mjs?v=27.1.38';
import {iconButton,pixelIcon} from './pixel-icons.mjs?v=27.1.38';
import {elfJobText,elfShiftText} from './garden-elves.mjs?v=27.1.38';
import {V24_ART} from './v24-visuals.mjs?v=27.1.38';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.38';
import {pic,slot,shelfHead,fillBar,shortPrice} from './bag-ui.mjs?v=27.1.38';

const WAGES=Object.freeze([['elf_sock','Vớ len',1],['elf_hat','Nón len',2]]);
const MODES=Object.freeze([['auto','Luôn trực'],['away','Khi vắng'],['paused','Nghỉ']]);
const TASKS=Object.freeze([
 ['harvest','Gặt',1,'dobby/harvest'],['feed','Cho ăn',1,'dobby/feed'],['pond','Ao',130,'winky/water'],
 ['duty','Dọn',130,'dobby/sweep'],['orchard','Hái quả',260,'dobby/carry'],
]);
const JOB_PIC=Object.fromEntries(TASKS.map(([id,,,art])=>[id,'elf:'+art]));
// What each deal gives, as a picture; the amount is read from the server's «+30 …» text.
const DEAL_PIC=Object.freeze({
 sock_water:'water',hat_boost:'boost',hat_mood:'px:heart',hat_spring:'spring',sock_clean_all:'elf:dobby/sweep',hat_heal_soil:'px:plot',
 hat_night_watch:'elf:dobby/cheer',surplus_crop_sock:'elf_sock',surplus_produce_hat:'elf_hat',surplus_high_pack:'boost',
 swap_sock_to_hat:'elf_hat',swap_hat_to_sock:'elf_sock',hat_skill_charge:'px:star',galleons_deluxe_pack:'px:chest',
});
const SHELF=Object.freeze({supplies:'Vật tư',shift:'Nhờ việc',surplus:'Đổi đồ dư',special:'Vớ, Nón và quà'});
const NO_RECHARGE=new Set(['merfolk','fairy','norbert']);
const MAX_BOX=999;
const pad=n=>String(n).padStart(2,'0');
const clockText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;};
const dayText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth()+1)}`;};

export function createElfCare({getSnapshot,fill,act,openKnit,labelOf,items,notify}){
 let tab='shift',dealId='',target='';
 const body=el('div',{class:'elf-care-body'});
 const tabs=el('div',{class:'v27-tabs',role:'tablist','aria-label':'Mục Gia tinh'});
 const dialog=el('dialog',{id:'elfCare',class:'owl-letter elf-care','aria-labelledby':'elfCareTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'elfCareTitle',text:'Gia tinh trông vườn'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  tabs,body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);

 const send=cmd=>act?act(cmd):cmd.op==='fill'&&fill?fill(cmd.itemId,cmd.amount):Promise.resolve({ok:false});

 function scene(view){
  const cap=Math.max(1,view.cap||6),done=Math.max(0,cap-(view.left??cap)),credits=view.totalCredits??0;
  const paused=view.mode==='paused',full=done>=cap,idle=paused||credits<1;
  const pose=full?'elf:dobby/cheer':idle?'elf:dobby/sleep':JOB_PIC[view.jobs?.at(-1)?.kind]||'elf:dobby/sweep';
  const watch=view.nightWatchUntil>Date.now();
  return el('section',{class:'elf-scene',style:`background-image:linear-gradient(90deg,rgba(8,18,14,.35),rgba(8,18,14,.88) 46%),${$('playDock')?.style.getPropertyValue('--dock-scene')||`url("${runtimeImageUrl(V24_ART.clear)}")`}`},[
   pic(items,pose,96),
   el('div',{class:'elf-today'},[
    el('span',{text:paused?'Đang nghỉ':full?'Đủ công hôm nay':credits<1?'Hộp công trống':'Đang trực'}),
    el('strong',{text:`${done}/${cap} công`}),
    el('i',{class:'elf-meter','aria-hidden':'true',style:`--n:${cap};--done:${done/cap*100}%;--box:${Math.min(cap,done+(paused?0:credits))/cap*100}%`}),
    ...(watch?[el('small',{text:`Trực đêm đến ${clockText(view.nightWatchUntil)}`})]:[]),
   ]),
  ]);
 }

 // One slider a wool: left is Kho, right is the box. It sends only the difference, when let go.
 function wage([id,label,worth],view,stock){
  const have=stock[id]||0,inBox=view.box[id]||0,max=Math.min(MAX_BOX,have+inBox);
  const box=el('b'),barn=el('b'),range=el('input',{type:'range',min:'0',max:String(Math.max(1,max)),value:String(inBox),'aria-label':`${label} trong hộp công`,'data-elf-wage':id});
  const paint=n=>{box.textContent=num(n);barn.textContent=num(have+inBox-n);range.style.setProperty('--at',`${max?n/max*100:0}%`);};
  const apply=async n=>{
   const move=Math.min(max,Math.max(0,n))-inBox;
   if(!move)return;
   const res=await send({op:move>0?'fill':'withdraw',itemId:id,amount:Math.abs(move)});
   if(res?.ok)notify([move>0?`Hộp công +${num(move)} ${label}`:`Kho +${num(-move)} ${label}`,elfShiftText(res.receipt?.elfJobs)].filter(Boolean).join(' · '));
   render();
  };
  range.addEventListener('input',()=>paint(Number(range.value)));
  range.addEventListener('change',()=>apply(Number(range.value)));
  range.disabled=max<1;paint(inBox);
  const step=(text,by,off)=>button(text,()=>apply(inBox+by),{class:'elf-step',disabled:off,'aria-label':`${by>0?'Bỏ thêm':'Rút bớt'} 1 ${label}`});
  return el('div',{class:'elf-wage'},[
   pic(items,id,52),
   el('div',{class:'elf-slide'},[step('−',-1,inBox<1),range,step('+',1,have<1||inBox>=MAX_BOX)]),
   el('div',{class:'elf-ends'},[el('span',{},['Kho ',barn]),el('span',{class:'elf-worth',text:`${worth} công`}),el('span',{},['Hộp ',box])]),
  ]);
 }

 function renderShift(snap,view,stock){
  const level=snap?.garden?.progression?.level||1,config=async cmd=>{const res=await send({op:'config',...cmd});if(res?.ok)render();};
  return [
   scene(view),
   el('div',{class:'elf-mode-seg',role:'group','aria-label':'Chế độ trực'},MODES.map(([id,text])=>button(text,()=>config({mode:id}),{'aria-pressed':String((view.mode||'auto')===id)}))),
   el('section',{class:'bag-shelf'},[
    shelfHead('Hộp công',openKnit?'Đan thêm ›':'',openKnit?()=>{dialog.close();openKnit();}:null),
    el('div',{class:'elf-wages'},WAGES.map(row=>wage(row,view,stock))),
   ]),
   el('section',{class:'bag-shelf'},[
    shelfHead('Việc được giao'),
    el('div',{class:'bag-grid elf-tasks'},TASKS.map(([id,text,at,art])=>{
     const open=level>=at,on=open&&view.tasks?.[id]!==false;
     return slot(pic(items,'elf:'+art,56),open?text:`Cấp ${at}`,()=>config({tasks:{[id]:!on}}),{label:open?`${text}: ${on?'đang làm':'không làm'}`:`${text}: mở ở cấp ${at}`,'aria-pressed':String(on),disabled:!open});
    })),
   ]),
  ];
 }

 function renderDeals(snap,view){
  const deals=view.offers?.items||[];
  if(!deals.length)return [el('p',{class:'bag-empty',text:'Chưa có gì để đổi.'})];
  const inv=snap?.garden?.progression?.inventory||{},spendable=snap?.wallet?.spendable??0,short=d=>d.galleons>0&&spendable<d.galleons;
  const usedSkills=snap?.skills?.creatures||{};
  const tired=(snap?.garden?.progression?.creatures||[]).map(c=>c.species).filter(sp=>!NO_RECHARGE.has(sp)&&(usedSkills[sp]?.left??1)<(usedSkills[sp]?.charges??1));
  const bar=el('div',{class:'bag-bar',role:'status'}),slots=new Map();
  const giveText=d=>d.galleons?`${num(d.galleons)} Galleons`:d.giveText;
  const pick=d=>{
   dealId=d.id;
   for(const [id,b] of slots)b.setAttribute('aria-pressed',String(id===d.id));
   if(!tired.includes(target))target=tired[0]||'';
   const noPet=d.needsTarget&&!target,ready=d.affordable&&!short(d)&&!noPet;
   const sub=!d.unlocked?`Mở ở cấp ${d.level}`:d.left<1?'Hết lượt hôm nay':noPet?'Chưa bé nào dùng kỹ năng hôm nay':`Đưa ${giveText(d)} · còn ${num(d.left)} lượt`;
   const pets=d.needsTarget&&tired.length?[el('div',{class:'bag-pets',role:'group','aria-label':'Chọn bé'},tired.map(sp=>slot(pic(items,sp,32),[],()=>{target=sp;pick(d);},{label:labelOf?.(sp)||sp,'aria-pressed':String(sp===target)})))]:[];
   fillBar(bar,pic(items,DEAL_PIC[d.id]||'px:chest',44),d.getText,sub,[button('Đổi',async()=>{
    const res=await send({op:'offer',offerId:d.id,...(d.needsTarget?{target}:{})});
    if(res?.ok){notify(`${d.title}: ${d.getText}.`);render();}
   },{class:'primary',disabled:!ready,'data-elf-offer':d.id}),...pets]);
  };
  const price=d=>{
   if(!d.unlocked)return [pixelIcon('lock',1),el('span',{text:`Cấp ${d.level}`})];
   if(d.galleons)return [pixelIcon('coin',1),el('span',{text:shortPrice(d.galleons)})];
   return Object.entries(d.give||{}).flatMap(([id,n])=>[pic(items,id,20),el('span',{text:num(n)})]);
  };
  const shelves=(view.offers.groups||[]).map(g=>[g,deals.filter(d=>d.group===g.id)]).filter(([,list])=>list.length).map(([g,list])=>el('section',{class:'bag-shelf'},[
   shelfHead(SHELF[g.id]||g.label),
   el('div',{class:'bag-grid elf-deals'},list.map(d=>{
    const gain=/^\+(\d+)/.exec(d.getText)?.[1],off=!d.unlocked||d.left<1;
    const b=slot(el('span',{class:'elf-gain'},[pic(items,DEAL_PIC[d.id]||'px:chest',44),...(gain?[el('b',{text:'+'+gain})]:[])]),[el('span',{class:'elf-price'},price(d))],()=>pick(d),{label:`${d.getText} · đưa ${giveText(d)}`,class:off?'is-off':!d.affordable||short(d)?'is-short':''});
    slots.set(d.id,b);
    return b;
   })),
  ]));
  pick(deals.find(d=>d.id===dealId)||deals.find(d=>d.affordable&&!short(d))||deals[0]);
  const total=id=>num((inv[id]||0)+(view.box[id]||0));
  return [
   el('p',{class:'bag-water'},[pic(items,'elf_sock',22),el('span',{text:`${total('elf_sock')} Vớ`}),pic(items,'elf_hat',22),el('span',{text:`${total('elf_hat')} Nón`})]),
   el('div',{class:'bag-shelves'},shelves),bar,
  ];
 }

 function renderLog(view){
  const jobs=view.jobs||[],past=view.past||[];
  if(!jobs.length&&!past.length)return [el('div',{class:'bag-empty'},[pic(items,'elf:dobby/sleep',96),el('p',{text:'Chưa có ca nào.'})])];
  const row=(job,day)=>el('li',{},[
   el('time',{text:clockText(job.at)}),pic(items,JOB_PIC[job.kind]||'elf:dobby/idle',36),
   el('span',{text:elfJobText(job)+(day?` · ${dayText(job.at)}`:'')}),pic(items,job.wage,24),
  ]);
  const part=(name,note,list,day)=>list.length?[el('section',{class:'bag-shelf'},[shelfHead(name,note),el('ul',{class:'elf-log'},list.map(job=>row(job,day)))])]:[];
  return [...part('Hôm nay',`${jobs.length}/${view.cap} công`,jobs,false),...part('Lúc vắng',`${past.length} công`,past,true)];
 }

 function render(){
  const snap=getSnapshot(),view=snap?.elves,stock=snap?.garden?.progression?.inventory||{};
  tabs.replaceChildren(...[['shift','Ca trực','clock'],['offers','Đổi đồ','shop'],['log','Nhật ký','book']].map(([id,text,px])=>el('button',{type:'button',class:'v27-tab',role:'tab','aria-pressed':String(tab===id),onclick:()=>{tab=id;render();}},[pixelIcon(px,1),el('span',{text})])));
  if(!view){body.replaceChildren(el('p',{class:'meta',text:'Cần kết nối tài khoản.'}));return;}
  const at=dialog.scrollTop;
  body.replaceChildren(...(tab==='shift'?renderShift(snap,view,stock):tab==='offers'?renderDeals(snap,view):renderLog(view)));
  dialog.scrollTop=at;
 }
 return {
  open(startTab){if(startTab)tab=startTab;render();dialog.showModal();},
  // A snapshot that lands mid-drag must not take the slider from under the finger.
  sync(){if(dialog.open&&!dialog.querySelector('input[type=range]:active'))render();},
 };
}

// V27 «Nhờ thú nhanh»: 1-tap panel listing all creature powers (including Norbert),
// «Nhờ tất cả sẵn sàng», and «Thú tự phụ việc khi vắng ≥ 2 giờ» toggle + auto log.
import {$,el,button,closeOnBackdrop} from './ui-utils.mjs?v=27.1.28';
import {iconButton} from './pixel-icons.mjs?v=27.1.28';
import {isReady,skillTargets,readySkillList,mooncalfOpen} from './garden-skills-ui.mjs?v=27.1.28';
import {asSlot,foldCards} from './bag-ui.mjs?v=27.1.28';
import {skillIcon,skillSummary,skillText,WHY} from './garden-skills-card.mjs?v=27.1.28';

const ROMAN=['','I','II','III','IV'];
const pad=n=>String(n).padStart(2,'0');
const clockText=ms=>{const d=new Date(ms+7*3600000);return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;};

export function createQuickSkills({getSnapshot,useSkill,setAuto,labelOf,notify}){
 const body=el('div',{class:'elf-care-body qskill-body'});
 const dialog=el('dialog',{id:'quickSkills',class:'owl-letter elf-care qskill-panel','aria-labelledby':'quickSkillsTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'quickSkillsTitle',text:'Nhờ thú nhanh'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);

 let runningAll=false;

 function render(){
  const snap=getSnapshot(),view=snap?.skills,now=Date.now();
  if(!view){body.replaceChildren(el('p',{class:'meta',text:'Cần kết nối tài khoản để nhờ thú.'}));return;}
  const ready=readySkillList(snap,now);
  const allList=[...(view.norbert?[view.norbert]:[]),...(view.creatures||[])];
  allList.sort((a,b)=>{
   const ra=ready.some(x=>x.skill.species===a.species)?0:a.passive?2:1;
   const rb=ready.some(x=>x.skill.species===b.species)?0:b.passive?2:1;
   return ra-rb||(b.rank-a.rank);
  });

  const autoCheck=el('input',{type:'checkbox',class:'qskill-switch-input',...(view.auto?{checked:''}:{})});
  autoCheck.onchange=async()=>{
   const res=await setAuto(autoCheck.checked);
   if(res?.ok)notify(autoCheck.checked?'Đã bật chế độ thú tự phụ việc khi vắng từ 2 giờ.':'Đã tắt chế độ thú tự phụ việc khi vắng.');
   render();
  };

  const castAllBtn=button(runningAll?'Đang nhờ…':`Nhờ tất cả (${ready.length})`,async()=>{
   if(runningAll||!ready.length)return;
   runningAll=true;render();
   let done=0;
   for(const item of ready){
    const fresh=getSnapshot();
    const cur=readySkillList(fresh,Date.now()).find(x=>x.skill.species===item.skill.species);
    if(!cur)continue;
    const res=await useSkill(cur.skill.species,cur.defaultTarget);
    if(res?.ok)done+=1;
   }
   runningAll=false;
   if(done>0)notify(`Đã nhờ ${done} sinh vật phụ việc vườn xong!`);
   render();
  },{class:`qskill-all-btn${ready.length>0?' primary':''}`,disabled:runningAll||ready.length<1});

  const top=el('div',{class:'qskill-top'},[
   el('label',{class:'qskill-toggle'},[
    el('span',{class:'qskill-switch-wrap'},[autoCheck,el('span',{class:'qskill-switch-track','aria-hidden':'true'})]),
    el('span',{class:'qskill-toggle-copy'},[
     el('strong',{text:'Tự phụ việc'}),
     el('small',{text:'Khi vắng ≥ 2 giờ'}),
    ]),
   ]),
   castAllBtn,
  ]);

  const rows=el('div',{class:'qskill-list'},allList.map(s=>{
   const name=s.species==='norbert'?'Norbert':labelOf(s.species);
   const targets=s.passive?null:skillTargets(s.species,snap,now);
   const moonBlocked=s.species==='mooncalf'&&!mooncalfOpen(s.rank,now);
   const canCast=isReady(s)&&!moonBlocked&&(targets===null||targets.length>0);
   const target=!s.passive&&targets&&targets.length?targets[0]:undefined;
   const targetPill=typeof target==='number'?`Thửa ${target+1}`:typeof target==='string'?labelOf(target):'';

   const statusPill=s.blocked?(WHY[s.blocked]||s.blocked)
    :s.passive?(s.cap?`${s.left}/${s.cap}`:'Luôn bật')
    :moonBlocked?(s.rank>=3?'16h–8h':'18h–6h')
    :`${s.left}/${s.cap} lượt`;
   const statusTone=s.blocked||moonBlocked?'is-muted':canCast?'is-ready':s.passive?'is-passive':'is-muted';

   const actCol=s.passive
    ? el('span',{class:'qskill-passive-badge',text:'Bị động'})
    : button(canCast?'Nhờ ngay':s.left<1&&!s.blocked?'Hết lượt':'Chờ việc',async()=>{
       const res=await useSkill(s.species,target);
       if(res?.ok&&res.receipt?.skill){notify(skillText(res.receipt.skill));render();}
      },{class:`qskill-act-btn${canCast?' primary':''}`,disabled:!canCast,'data-quick-skill':s.species,'aria-label':`${name} · ${s.name}${targetPill?` · ${targetPill}`:''}`});

   return asSlot(el('article',{class:'qskill-row'+(canCast?' is-ready':s.rank<1?' is-locked':'')},[
    el('div',{class:'qskill-icon-box','aria-hidden':'true'},[skillIcon(s.species)]),
    el('div',{class:'qskill-meta'},[
     el('div',{class:'qskill-head'},[
      el('strong',{text:`${name} · ${s.name}`}),
     ]),
     el('div',{class:'qskill-pills'},[
      s.rank>0?el('span',{class:'qskill-rank',text:`Bậc ${ROMAN[Math.min(s.rank,4)]}`}):null,
      el('span',{class:`qskill-charge-pill ${statusTone}`,text:statusPill}),
      canCast&&targetPill?el('span',{class:'qskill-target-pill',text:targetPill}):null,
     ].filter(Boolean)),
     el('small',{class:'qskill-desc',text:skillSummary(s.species,s.rank||1)}),
    ]),
    el('div',{class:'qskill-act'},[actCol]),
   ]),skillIcon(s.species),s.blocked?`Bậc ${Math.max(1,s.rank)}`:s.passive&&!s.cap?'Luôn':`${s.left}/${s.cap}`,canCast?'is-ok':s.blocked||s.rank<1?'is-off':'');
  }));

  const log=(view.autoLog||[]).length?[
   el('div',{class:'qskill-sec-head'},[el('span',{text:'Nhật ký tự phụ việc'}),el('b',{class:'qskill-sec-badge',text:String(view.autoLog.length)})]),
   el('div',{class:'qskill-log-list'},view.autoLog.slice().reverse().map(row=>el('div',{class:'qskill-log-row'},[
    el('span',{class:'qskill-log-time',text:clockText(row.at)}),
    el('span',{class:'qskill-log-text',text:`${labelOf(row.species)}: ${row.text}`}),
   ]))),
  ]:[];

  body.replaceChildren(top,allList.length?rows:el('div',{class:'qskill-empty',text:'Gắn kết cấp 3 để mở kỹ năng.'}),...log);
  foldCards(body,'skills');
 }

 return {
  open(){render();dialog.showModal();},
  sync(){if(dialog.open)render();},
 };
}

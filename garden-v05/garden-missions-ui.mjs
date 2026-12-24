// «Nhiệm vụ bác Hagrid» (owner decision 19/10/2026): the server's mission chain
// (snapshot.missions, action claimMission). One mission at a time; from level 20
// a chapter of three steps. Only with a wallet: the server checks every step.
import {$,el,num,closeOnBackdrop} from './ui-utils.mjs?v=27.1.18';
import {pixelIcon,iconButton} from './pixel-icons.mjs?v=27.1.18';
import {showHagridLetter} from './hagrid-letter-ui.mjs?v=27.1.18';
import {STORY_ART} from './story-keepsake-art.mjs?v=27.1.18';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.18';

// «Truyện vườn bác Hagrid» (section 2, 22/11/2026): a story chapter carries Hagrid's letter (the server text opens with
// «Con thân mến!» and ends «— Hagrid»; the parchment draws both itself) and, once claimed, a closing scene with the keepsake.
const letterBody=text=>String(text||'').replace(/^\s*Con thân mến!\s*/,'').replace(/\s*—\s*Hagrid\s*$/,'');
export const storyLetter=m=>({greeting:'Con thân mến!',mode:'gift',letter:{paragraphs:[letterBody(m.letter)],signature:'Hagrid'}});
const keepsakeSrc=id=>{const art=STORY_ART[id];return art?art.hd||runtimeImageUrl(art.file):null;};
export const storyScene=(id,reward)=>({greeting:'',mode:'gift',letter:{paragraphs:[reward.scene],signature:'Hagrid',keepsake:{src:keepsakeSrc(id),label:reward.keepsake}}});
const LETTER_SEEN='hagrid-story-letter';
const guideRows=(head,list)=>el('div',{class:'soil-guide-table',role:'table',style:`--cols:${head.length}`},[
 el('div',{class:'soil-guide-row is-head',role:'row'},head.map(text=>el('span',{role:'columnheader',text}))),
 ...list.map(cells=>el('div',{class:'soil-guide-row',role:'row'},cells.map((text,i)=>el('span',{role:'cell','data-label':head[i],text})))),
]);
// «Hướng dẫn» (player-guide rule 18/11/2026: full words, no abbreviations); numbers from garden-mission-core / garden-trade-core.
const storyGuide=()=>guideRows(['Việc','Cách làm và kết quả'],[
 ['Thư của bác Hagrid','Từ cấp 30, mỗi chương Truyện vườn mở bằng một lá thư của bác Hagrid. Thư tự mở một lần khi chương bắt đầu; bấm nút «Thư» để đọc lại bất cứ lúc nào.'],
 ['Ba việc của chương','Mỗi chương có ba việc làm trong khu vườn. Mục tiêu gần ở đầu màn hình chỉ việc chưa xong và đưa con tới đúng chỗ để làm.'],
 ['Tặng quà','Mỗi bạn vườn chỉ được tính một lần trong ngày, và tối đa ba bạn mỗi ngày. Ngày tính theo giờ Việt Nam.'],
 ['Chăm giúp','Chỉ được tính khi vườn của bạn đã đạt cấp 30 và đã gặt vụ nông sản đầu tiên.'],
 ['Đổi đồ ở Thương hội','Được tính khi có người nhận món con treo, tối đa một lần mỗi ngày theo giờ Việt Nam.'],
 ['Quà của chương','Đủ ba việc thì bấm «Nhận quà»: 6 Nước phép, từ 3 tới 5 Nước suối thần theo cấp của chương, và 9 hạt giống. Quà không có Galleons và không có điểm kinh nghiệm.'],
 ['Kỷ vật','Xong chương, bác Hagrid để lại một kỷ vật. Kỷ vật bày được lên Kệ kỷ vật; không tặng được và không đổi được ở Thương hội.'],
 ['Khu vườn cấp cao','Khu vườn đã vượt cấp của các chương vẫn chơi đủ mọi chương, bắt đầu từ chương đầu tiên và lần lượt từng chương. Mỗi chương nhận quà và kỷ vật một lần.'],
]);

const meter=(done,target)=>el('div',{class:'gp-meter',role:'progressbar','aria-valuemin':'0','aria-valuemax':String(target),'aria-valuenow':String(done)},[el('span',{style:`width:${Math.min(100,Math.round(done/target*100))}%`})]);

// Event channel (snapshot.dayEvent, action claimDayEvent); now «Mừng HPVN 3 tháng — Hội Vận động cho Quyền lợi Gia tinh» (owner 31/10/2026).
// Tasks in order, the ones after the current one read «???»; the gift (two statues + a letter) arrives in the claim reply.
const endText=ms=>{const d=new Date(ms+7*3600000);const p=n=>String(n).padStart(2,'0');return `Đến ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} ${p(d.getUTCDate())}/${p(d.getUTCMonth()+1)}`;};
const readLetter=letter=>showHagridLetter({greeting:letter.greeting,mode:'gift',letter});
function eventSection(ev,claimEvent,notify,rerender,serverNow){
 if(ev.endsAt<serverNow)return el('section',{class:'day-event'},[el('p',{class:'sheet-label',text:ev.title+' · Đã kết thúc'})]);
 const gift=ev.finale;
 const card=gift.claimed
  ? el('div',{class:'gp-hero day-event-gift is-open'},[
    el('div',{class:'day-event-statues','aria-hidden':'true'},gift.decor.map(id=>el('img',{src:runtimeImageUrl(`./decor-assets/native/${id}.png`),alt:'',width:64,height:88,draggable:'false'}))),
    el('div',{class:'gp-hero-copy'},[el('strong',{text:'Quà của Hội Vận động cho Quyền lợi Gia tinh'}),el('small',{text:`${gift.decor.length} tượng · +${gift.boost} Nước phép`})]),
    iconButton('letter','Đọc thư của Hội Vận động cho Quyền lợi Gia tinh',()=>readLetter(gift.letter),{text:'Thư'}),
   ])
  : el('div',{class:`gp-hero owl-chest day-event-gift${gift.ready?' is-ready':' is-locked'}`},[
    el('div',{class:'gp-tile-art'},[pixelIcon('chest',3)]),
    el('div',{class:'gp-hero-copy'},[el('strong',{text:'Quà của Hội Vận động cho Quyền lợi Gia tinh'}),el('small',{text:gift.ready?'Mở quà nào!':`Xong ${ev.tasks.length} nhiệm vụ để mở`})]),
    gift.ready
     ? iconButton('chest','Mở quà của Hội Vận động cho Quyền lợi Gia tinh',async()=>{const res=await claimEvent('finale');if(res?.ok){notify(`🧦 Hội Vận động cho Quyền lợi Gia tinh tặng con ${res.reward.label}!`);rerender();readLetter(res.reward.letter);}},{text:'Mở',class:'primary','data-claim-day-event':'finale'})
     : iconButton('lock','Chưa mở',null,{disabled:true}),
   ]);
 return el('section',{class:'day-event'},[
  el('p',{class:'sheet-label day-event-title'},[pixelIcon(ev.id.includes('xmas')?'festival':'letter',1),el('span',{text:`${ev.title} · ${endText(ev.endsAt)}`})]),
  ...ev.tasks.map((t,i)=>el('div',{class:'day-event-task'+(t.claimed?' is-done':t.open?'':' is-locked')},[
   el('div',{class:'gp-hero-copy'},[
    el('small',{text:`${i+1}. ${t.claimed?'':''}${t.label} · ${t.reward.label}`}),
    t.open?el('div',{class:'owl-chest-meter'},[meter(t.current,t.target),el('b',{text:`${t.current}/${t.target}`})]):null,
   ]),
   t.claimable?iconButton('chest',`${t.deliver?'Nộp và nhận':'Nhận'} ${t.reward.label}`,async()=>{const res=await claimEvent(t.id);if(res?.ok){notify(`🧦 Hội Vận động cho Quyền lợi Gia tinh: ${res.reward.label}!`);rerender();}},{text:t.deliver?'Nộp':'Nhận',class:'primary','data-claim-day-event':t.id}):null,
  ])),
  card,
 ]);
}

// A gift as chips: icon + text, in rewardLabel's order (spring, boost, water, seeds, items, decor). `itemIcon(id,size)` is the
// garden's sprite for a crop or dish (null when it has none). If the label and the reward ever disagree, the plain label shows.
function rewardChips(r,itemIcon,cup=false){
 const art=(id,fallback)=>itemIcon?.(id,22)||pixelIcon(fallback,1);
 const marks=[r.spring&&pixelIcon('rain',1),r.boost&&pixelIcon('boost',1),r.water&&pixelIcon('water',1),
  ...Object.keys(r.seeds||{}).map(id=>art(id,'seed')),...Object.keys(r.ghSeeds||{}).map(()=>pixelIcon('seed',1)),...Object.keys(r.items||{}).map(id=>art(id,'feed')),
  ...[].concat(r.decor||[]).map(id=>el('img',{src:runtimeImageUrl(`./decor-assets/native/${id}.png`),alt:'',width:22,height:22,draggable:'false'})),cup&&pixelIcon('star',1)].filter(Boolean);
 const texts=String(r.label||'').split(', ').filter(Boolean);
 if(marks.length!==texts.length)return el('div',{class:'mission-gifts'},[el('span',{class:'mission-gift',text:r.label})]);
 return el('div',{class:'mission-gifts'},texts.map((t,i)=>el('span',{class:'mission-gift'},[marks[i],el('span',{text:t})])));
}

// `book`: the same pair for garden-book-ui, the tab «Sổ Việc» (plan 24/12/2026 §4).
// `week`: {kit() → garden-week-ui once a week runs, ctx() → its context}: the tab «Tuần này» (plan 24/12/2026 §11).
export function createMissions({getSnapshot,claim,skip=null,claimBacklog,claimEvent,notify,itemIcon,week,book}){
 const button=$('missionButton');
 const body=el('div',{class:'mission-body'});
 // A story chapter adds «Hướng dẫn» beside the mission card: one segmented row, shown only then.
 let tab='mission',armedSkipId=null,armTimer=null,skipping=false;
 const clearArm=()=>{armedSkipId=null;if(armTimer){clearTimeout(armTimer);armTimer=null;}};
 const seg=el('div',{class:'soil-guide-seg',role:'tablist','aria-label':'Nhiệm vụ',hidden:true},[['mission','Nhiệm vụ'],['week','Tuần này'],['book','Sổ Việc'],['guide','Hướng dẫn']].map(([id,text])=>el('button',{type:'button',role:'tab','data-tab':id,text,onclick:()=>{tab=id;clearArm();render();}})));
 const dialog=el('dialog',{id:'missionLetter',class:'owl-letter mission-letter','aria-labelledby':'missionTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'missionTitle',text:'Nhiệm vụ'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  seg,body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);
 dialog.addEventListener('close',clearArm);

 function render(){
  const ev=getSnapshot()?.dayEvent,story=Boolean(getSnapshot()?.missions?.current?.letter);
  const wk=getSnapshot()?.week,kit=wk&&week?.kit(),bk=getSnapshot()?.book,bookKit=bk&&book?.kit();
  seg.hidden=!story&&!kit&&!bookKit;if(seg.hidden||(tab==='week'&&!kit)||(tab==='book'&&!bookKit))tab='mission';
  for(const b of seg.children){b.hidden=(b.dataset.tab==='week'&&!kit)||(b.dataset.tab==='book'&&!bookKit);b.setAttribute('aria-selected',String(b.dataset.tab===tab));}
  if(tab==='guide'){body.replaceChildren(...(kit?[el('h3',{class:'works-guide-title',text:'Tuần này'}),guideRows(['Việc','Cách làm và kết quả'],kit.WEEK_GUIDE)]:[]),
   ...(bookKit?[el('h3',{class:'works-guide-title',text:'Sổ Việc Rừng Cấm'}),guideRows(['Việc','Cách làm và kết quả'],bookKit.BOOK_GUIDE)]:[]),
   ...(story?[...(kit||bookKit?[el('h3',{class:'works-guide-title',text:'Truyện vườn'})]:[]),storyGuide()]:[]));return;}
  if(tab==='week'){body.replaceChildren(...kit.weekTab(wk,week.ctx({act:actWeek,leave:()=>dialog.close()})));return;}
  if(tab==='book'){body.replaceChildren(...bookKit.bookTab(bk,book.ctx({act:actBook,gifts:(r,cup)=>rewardChips(r,itemIcon,cup),redraw:()=>{if(dialog.open)render();}})));return;}
  renderChain();
  if(ev)body.prepend(eventSection(ev,claimEvent,notify,render,getSnapshot()?.serverNow??Date.now()));
 }
 function renderChain(){
  const view=getSnapshot()?.missions;
  const m=view?.current;
  if(!m){body.replaceChildren(el('p',{class:'meta',text:view?'Con đã làm xong mọi nhiệm vụ của bác. Giỏi lắm!':'Nhiệm vụ cần kết nối tài khoản.'}));return;}
  // Owner 19/11/2026 «làm lại UI», then «stunning hơn»: the current mission is a quest card (diamond medal, big title, chunky
  // meter, gift chips with the real sprites, chain progress); «Sắp tới» is a path of level medals joined by a line, one
  // cell per stop, all on one 56px column. «Nhận» only when there is a gift; no locked button.
  if(armedSkipId&&armedSkipId!==m.id)clearArm();
  const action=m.claimable?iconButton('chest',`Nhận quà: ${m.reward.label}`,async()=>{const res=await claim(m.id);if(!res?.ok)return;
   if(res.reward.scene){notify(`Xong chương «${m.title}»: ${res.reward.label}`);render();showHagridLetter(storyScene(m.id,res.reward));return;}
   notify(`Xong nhiệm vụ «${m.title}»: ${res.reward.label}!`);render();},{text:'Nhận quà',class:'primary mission-claim','data-claim-mission':m.id}):null;
  const skipCost=Number.isFinite(m.skipCost)&&m.skipCost>0?m.skipCost:(m.level>=30?100000:m.chapter?75000:50000);
  const spendable=getSnapshot()?.wallet?.spendable;
  const shortG=Number.isFinite(spendable)&&spendable<skipCost;
  const armed=armedSkipId===m.id;
  const skipAct=!m.claimable&&m.open&&skip?el('div',{class:'mission-skip-row'},[
   el('button',{
    type:'button',
    class:`mission-skip-btn${armed?' is-armed':''}`,
    disabled:shortG||skipping,
    'data-skip-mission':m.id,
    title:shortG?`Cần ${num(skipCost)} G (hiện có ${num(spendable)} G)`:`Trả ${num(skipCost)} G để vượt ngay nhiệm vụ này và nhận quà`,
    text:skipping?'Đang xử lý…':shortG?`Thiếu G · ${num(skipCost)} G`:armed?`Xác nhận trả ${num(skipCost)} G`:`Vượt ngay · ${num(skipCost)} G`,
    onclick:async()=>{
     if(shortG||skipping)return;
     if(!armed){
      clearArm();armedSkipId=m.id;
      armTimer=setTimeout(()=>{armedSkipId=null;if(dialog.open)render();},6000);
      render();return;
     }
     clearArm();skipping=true;render();
     try{
      const res=await skip(m.id);
      if(!res?.ok)return;
      const rw=res.receipt?.reward||res.reward||m.reward;
      if(rw?.scene){notify(`Đã vượt chương «${m.title}» (-${num(skipCost)} G): ${rw.label}`);render();showHagridLetter(storyScene(m.id,rw));return;}
      notify(`Đã vượt «${m.title}» (-${num(skipCost)} G): ${rw?.label||m.reward.label}`);
     }finally{skipping=false;if(dialog.open)render();}
    },
   }),
   ...(armed?[el('button',{type:'button',class:'mission-skip-cancel',text:'Hủy',onclick:()=>{clearArm();render();}})]:[]),
  ]):null;
  const letter=m.letter?iconButton('letter',`Đọc thư chương «${m.title}»`,()=>showHagridLetter(storyLetter(m)),{text:'Thư',class:'mission-letter-button'}):null;
  const progress=st=>el('div',{class:'mission-meter'+(st.done?' is-done':'')},[meter(st.current,st.target),el('b',{text:`${st.current}/${st.target}`})]);
  const chain=Math.round(view.claimedCount/Math.max(1,view.totalCount)*100);
  body.replaceChildren(
   el('div',{class:`mission-quest${m.claimable?' is-ready':m.open?'':' is-locked'}`},[
    el('div',{class:'mission-medal','aria-hidden':'true'},[el('span',{},[pixelIcon(m.chapter?'book':'quill',2)])]),
    el('div',{class:'mission-copy'},[
     el('small',{class:'mission-kicker',text:`${m.chapter?'Chương':'Nhiệm vụ'} · ${m.open?'Cấp '+m.level:'Mở ở cấp '+m.level}`}),
     el('strong',{class:'mission-title',text:m.title}),
    ]),
    letter,
    el('div',{class:'mission-steps'},m.steps.flatMap(st=>[m.chapter?el('small',{class:'mission-step'+(st.done?' is-done':''),text:st.label}):null,progress(st)])),
    el('div',{class:'mission-gift-row'},[el('small',{class:'mission-kicker',text:'Quà'}),rewardChips(m.reward,itemIcon)]),
    action,
    skipAct,
    el('div',{class:'mission-chain'},[el('small',{text:'Hành trình'}),el('div',{class:'mission-chain-bar'},[el('span',{style:`width:${chain}%`})]),el('b',{text:`${view.claimedCount}/${view.totalCount}`})]),
   ]),
   ...(view.upcoming.length?[el('div',{class:'mission-path'},[el('p',{class:'mission-path-label',text:'Sắp tới'}),...view.upcoming.map(u=>el('div',{class:'mission-stop'},[
    el('div',{class:'mission-node'},[el('small',{text:'Cấp'}),el('b',{text:String(u.level)})]),
    el('div',{class:'mission-copy'},[el('strong',{class:'mission-title',text:u.title}),rewardChips(u.reward,itemIcon)]),
   ]))])]:[]),
  );
 }

 const actWeek=async command=>{const res=await week.act(command);if(dialog.open)render();return res;};
 const actBook=async command=>{const res=await book.act(command);if(dialog.open)render();return res;};
 const bookReady=()=>Boolean(book?.kit()?.bookReady(getSnapshot()?.book));
 const weekReady=()=>Boolean(week?.kit()?.weekReady(getSnapshot()?.week));
 let eventToldAt='';
 function sync(){
  const m=getSnapshot()?.missions?.current;
  const ev=getSnapshot()?.dayEvent;
  const evReady=Boolean(ev&&ev.endsAt>=(getSnapshot()?.serverNow??Date.now())&&(ev.tasks.some(t=>t.claimable)||ev.finale.ready));
  button.hidden=!getSnapshot();
  button.classList.toggle('has-claimable',Boolean(m?.claimable)||evReady||weekReady()||bookReady());
  // Once per session the event letter opens by itself for every player while the event is unfinished,
  // as soon as no other dialog is open and the first-day tutorial is over (checked every 3 s).
  if(ev&&ev.endsAt>=(getSnapshot()?.serverNow??Date.now())&&!ev.finale.claimed&&eventToldAt!==ev.id){eventToldAt=ev.id;showEventSoon();}
  // A story chapter's letter opens by itself once, the first time the chapter is open (remembered per device).
  if(m?.letter&&m.open&&letterToldAt!==m.id&&readSeen()!==m.id){letterToldAt=m.id;showLetterSoon(m.id);}
  button.title=m?.claimable||weekReady()||bookReady()?'Nhiệm vụ · Có quà':'Nhiệm vụ';
  if(dialog.open)render();
 }
 button.onclick=()=>open();
 function showEventSoon(){
  setTimeout(()=>{
   const tutorial=document.body.dataset.tutorial;
   if(document.querySelector('dialog[open]')||(tutorial&&tutorial!=='done'))return showEventSoon();
   if(getSnapshot()?.dayEvent?.endsAt>=(getSnapshot()?.serverNow??Date.now())&&!dialog.open){render();dialog.showModal();}
  },3000);
 }
 let letterToldAt='';
 function readSeen(){try{return localStorage.getItem(LETTER_SEEN);}catch{return null;}}
 function showLetterSoon(id){
  setTimeout(()=>{
   const tutorial=document.body.dataset.tutorial,m=getSnapshot()?.missions?.current;
   if(m?.id!==id||!m.letter)return;
   if(document.querySelector('dialog[open]')||(tutorial&&tutorial!=='done'))return showLetterSoon(id);
   try{localStorage.setItem(LETTER_SEEN,id);}catch{}
   showHagridLetter(storyLetter(m));
  },3000);
 }
 function open(want){const free=want!=='mission'&&!getSnapshot()?.missions?.current?.claimable;tab=want==='week'||want==='book'?want:free&&weekReady()?'week':free&&bookReady()?'book':'mission';render();if(!dialog.open)dialog.showModal();}
 // Owner 19/10/2026: a garden that joined the chain above level 1 gets every passed mission's gift once, by owl.
 // `reopen` null only asks whether there is one (mail badge).
 function letterGift(reopen){
  const b=getSnapshot()?.missions?.backlog;
  if(!b||!reopen)return Boolean(b);
  return el('div',{class:'gp-hero owl-chest is-ready mission-backlog'},[
   el('div',{class:'gp-tile-art'},[pixelIcon('chest',3)]),
   el('div',{class:'gp-hero-copy'},[
    el('small',{text:`Quà của ${b.count} nhiệm vụ con đã vượt qua`}),
    el('strong',{text:'Quà bù của bác Hagrid'}),
    el('small',{class:'mission-reward',text:b.reward.label}),
   ]),
   iconButton('chest',`Nhận quà bù: ${b.reward.label}`,async()=>{const res=await claimBacklog();if(res?.ok){notify(`🦉 Đã nhận quà bù nhiệm vụ: ${res.reward.label}!`);reopen();}},{text:'Nhận',class:'primary','data-claim-backlog':'true'}),
  ]);
 }
 return {sync,letterGift,open};
}

// Level-500 roadmap P5 (§11): «Việc của bác Hagrid» — Đơn hàng (snapshot.orders, action deliverOrder),
// Thông thạo cây (snapshot.mastery) and Cúp Nhà (snapshot.houseCup). Only with a wallet: the server
// draws the orders, counts the mastery and the cup; this panel shows them.
import {$,el,num,cropVisualKind,visualItemIcon,FEED_CREATURE_MAP,closeOnBackdrop} from './ui-utils.mjs?v=27.1.26';
import {pixelIcon,iconButton} from './pixel-icons.mjs?v=27.1.26';
import {CROP,CREATURE} from './balance-data.mjs?v=27.1.26';

const CRAFTED = Object.freeze({insects:'Côn trùng',fish:'Cá nhỏ',goldfish:'Cá vàng',elf_hat:'Nón len gia tinh',elf_sock:'Vớ len gia tinh'}); // = mobile-game labels
const labelOf = id => CROP[id]?.label || (id.startsWith('produce_') ? CREATURE[id.slice(8)]?.produce : null) || CRAFTED[id]
 || (FEED_CREATURE_MAP[id] ? `Khẩu phần ${CREATURE[FEED_CREATURE_MAP[id]]?.label}` : null)
 || (c => c && `Khẩu phần ${c.label}`)(Object.values(CREATURE).find(c => c.feed === id)) || id; // pond feeds (Thủy quái…) are not in FEED_CREATURE_MAP
const meter = (done,target) => el('div',{class:'gp-meter',role:'progressbar','aria-valuemin':'0','aria-valuemax':String(target),'aria-valuenow':String(done)},[el('span',{style:`width:${Math.min(100,Math.round(done/Math.max(1,target)*100))}%`})]);
// Level 160+ (docs/level-160-challenges.md §2A–B): Đơn khó and the milestone challenge, from snapshot.orders.
const GOALS = Object.freeze({duty:['harvest','7 ngày không cây héo'],mood:['heart','Sinh vật vui 3 ngày liền'],marks:['star','10 dấu đơn khó']});
// «Sinh vật vui» (members 01/12/2026): today kept, or the adults still under 80 (server challengeView).
const moodNote = m => !Array.isArray(m.unhappy) ? '' : m.today ? ' · hôm nay đã tính'
 : m.unhappy.length ? ` · chưa vui: ${m.unhappy.slice(0,3).map(c=>`${CREATURE[c.species]?.label||c.species} ${c.mood}`).join(', ')}${m.unhappy.length>3?` +${m.unhappy.length-3}`:''}`
 : ' · đủ vui, thao tác 1 lần để tính';
const hm = ms => {const m=Math.max(0,Math.ceil(ms/60000));return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;};
const dm = at => {const d=new Date(at+7*3600000);return `${d.getUTCDate()}/${d.getUTCMonth()+1}`;};
const stars = tier => el('span',{class:'work-stars',role:'img','aria-label':`Bậc ${tier}/3`},[0,1,2].map(i=>pixelIcon(i<tier?'star':'star_empty',1)));

/** `cupGardens()` asks the server for the week's gardens ({all, tanSuc}); `cupVisit(uid)` flies to one. Both null below the visit level. */
export function createHagridWork({getSnapshot,deliver,challenge,setFrame,items,notify,cupGardens=null,cupVisit=null}){
 let tab='orders',lastBoard=null,lastWeek=null,lastTanSuc=null,pick=1;
 const body=el('div',{class:'work-body'}),tabs=el('div',{class:'panel-toolbar work-tabs',role:'group','aria-label':'Việc của bác Hagrid'});
 const dialog=el('dialog',{id:'hagridWork',class:'owl-letter work-letter','aria-labelledby':'workTitle'},[
  el('div',{class:'popover-heading'},[el('h2',{id:'workTitle',text:'Việc của bác Hagrid'}),iconButton('close','Đóng',()=>dialog.close(),{class:'gp-close'})]),
  tabs,body,
 ]);
 ($('gameShell')||document.body).append(dialog);
 closeOnBackdrop(dialog);

 function orders(snap){
  const view=snap.orders,inv=snap.garden?.progression?.inventory||{},level=snap.garden?.progression?.level||1;
  if(!view.orders.length)return [el('p',{class:'meta',text:`Bác Hagrid nhận đơn từ cấp ${view.unlockLevel}.`})];
  return view.orders.map(order=>{
   const ready=Object.entries(order.items).every(([id,n])=>(inv[id]||0)>=n);
   const action=order.delivered?el('span',{class:'gp-state',text:'Đã giao'})
    :iconButton(ready?'check':'lock',ready?`Giao đơn: +${num(order.xp)} XP`:'Kho chưa đủ hàng',ready?async()=>{const res=await deliver(order.id);if(res?.ok){notify(`📦 Đã giao đơn cho bác Hagrid: +${num(order.xp)} XP, +${order.boost} Nước phép.`);render();}}:null,{text:ready?'Giao':'Thiếu',class:ready?'primary':'',disabled:!ready,'data-deliver-order':order.id});
   return el('div',{class:`work-order${order.delivered?' is-done':ready?' is-ready':''}`},[
    el('div',{class:'work-order-items'},Object.entries(order.items).map(([id,n])=>el('span',{class:'work-order-item',title:labelOf(id)},[
     visualItemIcon(items,id,{size:36,kind:cropVisualKind(id)}),el('b',{text:`${num(Math.min(inv[id]||0,n))}/${n}`}),el('small',{text:labelOf(id)}),
    ]))),
    el('small',{class:'work-order-reward',text:`+${num(order.xp)} XP · +${order.boost} Nước phép${level>=(snap.houseCup?.unlockLevel||20)?` · +${order.cup} điểm Cúp Nhà`:''}`}),
    action,
   ]);
  });
 }

 const goods=(itemsMap,inv)=>el('div',{class:'work-order-items'},Object.entries(itemsMap).map(([id,n])=>el('span',{class:'work-order-item',title:labelOf(id)},[
  visualItemIcon(items,id,{size:36,kind:cropVisualKind(id)}),el('b',{text:`${num(Math.min(inv[id]||0,n))}/${n}`}),el('small',{text:labelOf(id)}),
 ])));
 const run=async(fields,done)=>{const res=await challenge?.(fields);if(res?.ok){notify(done);render();}};
 // Đơn khó: today's offer with the 1–3 star picker, or the open order with its 48 h clock.
 function hard(snap){
  const view=snap.orders.hard;if(!view)return [];
  const inv=snap.garden?.progression?.inventory||{},open=view.open,label=el('p',{class:'sheet-label',text:`Đơn khó · ${num(view.marks)}/${num(view.frameMarks)} dấu`});
  if(!open&&!view.offer)return [label];
  const maxStars=view.offer?.tiers?.length||3;
  if(pick>maxStars)pick=maxStars;
  const terms=open||view.offer.tiers[pick-1],ready=Boolean(open)&&Object.entries(open.items).every(([id,n])=>(inv[id]||0)>=n);
  const control=open?el('span',{class:'work-hard-clock',role:'timer','aria-label':'Hạn giao'},[pixelIcon('clock',1),el('b',{text:hm(open.deadline-Date.now())})])
   :el('div',{class:'work-hard-stars',role:'group','aria-label':'Chọn số sao'},Array.from({length:maxStars},(_,idx)=>idx+1).map(n=>el('button',{type:'button',class:'work-hard-star','aria-pressed':String(pick===n),'aria-label':`${n} sao`,'data-hard-stars':String(n),onclick:()=>{pick=n;render();}},Array.from({length:maxStars>3?n:3},(_,i)=>pixelIcon(i<n?'star':'star_empty',1)))));
  const springTag=terms.spring?` · +${terms.spring} Suối thần`:'';
  const action=open?iconButton(ready?'check':'lock',ready?`Giao đơn khó: +${num(open.xp)} XP`:'Kho chưa đủ hàng',ready?()=>run({kind:'deliver'},`Đã giao đơn khó: +${num(open.xp)} XP, +${open.marks} dấu thử thách${open.spring?`, +${open.spring} Nước suối thần`:''}.`):null,{text:ready?'Giao':'Thiếu',class:ready?'primary':'',disabled:!ready,'data-hard-deliver':''})
   :iconButton('tansuc',`Nhận đơn khó ${pick} sao`,()=>run({kind:'accept',stars:pick},`Đã nhận đơn khó ${pick} sao.`),{text:'Nhận',class:'primary','data-hard-accept':''});
  return [label,el('div',{class:`work-order work-hard${ready?' is-ready':''}`,'data-hard-order':open?'open':'offer'},[
   goods(terms.items,inv),
   el('div',{class:'work-order-reward'},[control,el('small',{text:`+${num(terms.xp)} XP · +${terms.cup} điểm Cúp Nhà · +${terms.marks} dấu${springTag}`})]),
   action,
  ])];
 }
 // Thử thách mốc 50 cấp: one row on the same grid (goal, meter, days left or the start button).
 function milestone(snap){
  const m=snap.orders.milestone;if(!m)return [];
  const [icon,name]=GOALS[m.goal]||['lock',`Cấp ${m.level??500}`];
  const label=el('p',{class:'sheet-label work-milestone-label'},[el('span',{text:'Thử thách mốc'}),...m.won.map(level=>el('span',{class:'work-badge',title:`Mốc ${level}`},[pixelIcon('trophy',1)]))]);
  const target=m.target||1,progress=m.progress||0;
  const action=m.state==='ready'?iconButton('tansuc',`Bắt đầu thử thách mốc ${m.level}`,()=>run({kind:'start'},`Bắt đầu thử thách mốc ${m.level}: 7 ngày.`),{text:'Bắt đầu',class:'primary','data-milestone-start':''})
   :el('span',{class:'gp-state',text:m.state==='running'?(m.onLeave?'Tạm dừng':`${m.daysLeft} ngày`):m.state==='retry'?`Thử lại ${dm(m.retryAt)}`:`Cấp ${m.level??'—'}`});
  return [label,el('div',{class:`work-order work-milestone is-${m.state}`,'data-milestone':m.state},[
   el('div',{class:'work-goal'},[pixelIcon(icon,2),el('div',{class:'gp-hero-copy'},[el('strong',{text:m.level?`Mốc ${m.level}`:'Đủ mốc'}),el('small',{text:m.goal?name:'Hết thử thách'})])]),
   el('div',{class:'work-order-reward'},m.goal?[meter(m.state==='running'?progress:0,target),el('small',{text:m.state==='running'?`${progress}/${target}${moodNote(m)}`:`0/${target} · ${m.days||7} ngày`})]:[]),
   action,
  ])];
 }

 // Khung Floo earned here (owner 23/10/2026): worn on Mạng Floo through the Hẻm Xéo frame slot.
 function frames(snap,kind){
  const view=snap.flooFrames;if(!view)return [];
  // Giáng sinh frames only once earned or begun; Bí rợ and Sổ khách quý frames only once earned (their own boxes show the way there).
  const list=view.frames.filter(f=>[].concat(kind).includes(f.kind)&&(!['pumpkin','guest'].includes(f.kind)||f.unlocked));if(!list.length)return [];
  return [el('p',{class:'sheet-label',text:'Khung Floo'}),
   el('div',{class:'work-frames'},list.map(f=>{
    const worn=view.worn===f.key;
    const action=!f.unlocked?el('span',{class:'gp-state',text:`${f.progress}/${f.need}`})
     :iconButton(worn?'close':'check',worn?`Tháo ${f.label}`:`Đeo ${f.label}`,async()=>{const res=await setFrame(worn?null:f.key);if(res?.ok){notify(worn?'Đã tháo khung Floo.':`Đã đeo ${f.label} trên Mạng Floo.`);render();}},{text:worn?'Tháo':'Đeo',class:worn?'':'primary','data-garden-frame':f.key});
    return el('div',{class:`work-frame${f.unlocked?'':' is-locked'}${worn?' is-worn':''}`},[
     el('span',{class:'work-frame-swatch','data-frame':f.key,'aria-hidden':'true'}),
     el('div',{class:'gp-hero-copy'},[el('strong',{text:f.label}),el('small',{text:f.rule})]),action,
    ]);
   }))];
 }
 function mastery(snap){
  const view=snap.mastery;
  return [
   el('p',{class:'meta',text:`${view.mastered}/${view.total} loại · ${view.tiers.map(num).join(' / ')} ô · ${view.rewards.join(' / ')} Nước phép`}),
   ...frames(snap,'mastery'),
   el('p',{class:'sheet-label',text:'Từng loại cây'}),
   el('div',{class:'work-mastery-grid'},view.crops.map(row=>{
    const next=view.tiers[row.tier];
    return el('div',{class:`work-mastery-cell tier-${row.tier}`,title:`${labelOf(row.cropId)} · ${num(row.cells)} ô${row.tier?` · ${view.titles[row.tier-1]}`:''}`},[
     visualItemIcon(items,row.cropId,{size:36,kind:'harvest'}),el('small',{text:labelOf(row.cropId)}),stars(row.tier),
     next?meter(row.cells,next):el('b',{class:'work-mastered',text:view.titles[2]}),
     el('small',{class:'meta',text:next?`${num(row.cells)}/${num(next)}`:`${num(row.cells)} ô`}),
    ]);
   })),
  ];
 }

 // «Cúp Nhà»: the glasses and the gardens' list (garden-cup-ui.mjs) come with the tab's first tap; the list is asked again after a minute.
 const CUP_FRESH_MS=60000;
 let cupKit=null,cupList=null,cupAt=0,cupSide='all';
 const cupChanged=()=>{if(dialog.open&&tab==='cup')render();};
 function loadCup(){
  if(!cupKit)import('./garden-cup-ui.mjs?v=27.1.26').then(m=>{cupKit=m;cupChanged();}).catch(()=>{});
  if(!cupGardens||Date.now()-cupAt<CUP_FRESH_MS)return;
  cupAt=Date.now();
  Promise.resolve(cupGardens()).then(list=>{if(list){cupList=list;cupChanged();}}).catch(()=>{cupAt=0;});
 }
 function cup(snap){
  const view=snap.houseCup,level=snap.garden?.progression?.level||1;
  if(view.board)lastBoard=view.board;
  if(view.lastWeek)lastWeek=view.lastWeek;
  if(view.tanSuc?.board)lastTanSuc=view.tanSuc.board;
  const champion=lastWeek?.[0]?.points?lastWeek[0]:null,ends=new Date(view.endsAt+7*3600000);
  const hasCap=Number.isFinite(view.dailyCap)&&view.dailyCap>0,side=view.tanSuc?cupSide:'all',board=side==='tanSuc'?lastTanSuc:lastBoard;
  const mine=side==='tanSuc'?view.tanSuc.points:view.points,won=view.lastResult?.won;
  return [
   el('div',{class:'cup-line'},[
    level<view.unlockLevel?el('span',{text:`Góp điểm từ cấp ${view.unlockLevel}`}):view.house?el('span',{},['Con góp ',el('b',{text:`${num(mine)} điểm`}),` · hôm nay ${hasCap?`${num(view.today)}/${num(view.dailyCap)}`:`+${num(view.today||0)}`}`])
     :el('span',{text:'Chọn Nhà trong hồ sơ Mạng Floo để góp điểm'}),
    el('small',{text:`Hết 0:00 ngày ${ends.getUTCDate()}/${ends.getUTCMonth()+1}`}),
   ]),
   // Level 160+ (docs/level-160-challenges.md §2D): «Hạng Tận Sức», the same points of members from level 160.
   view.tanSuc?el('div',{class:'cup-sides',role:'group','aria-label':'Bảng điểm'},[['all','Cả Nhà'],['tanSuc','Tận Sức']].map(([id,name])=>el('button',{type:'button',class:'gp-tab','aria-pressed':String(side===id),'data-cup-side':id,text:name,onclick:()=>{cupSide=id;render();}}))):null,
   ...(cupKit&&board?cupKit.cupScores({view,board,gardens:cupList?.[side]||null,side,visit:cupVisit?uid=>{dialog.close();cupVisit(uid);}:null})
    :[el('p',{class:'meta',text:board?'Đang mở bảng điểm…':'Mở lại vườn để xem bảng điểm các Nhà.'})]),
   champion?el('p',{class:'cup-last'},[pixelIcon('trophy',1),el('span',{text:`Tuần trước: ${champion.label} vô địch, ${num(champion.points)} điểm`})]):null,
   won?el('p',{class:'meta',text:`Nhà con thắng tuần ${view.lastResult.weekKey.slice(8)}/${view.lastResult.weekKey.slice(5,7)}: đã mở khung Cúp Nhà.`}):null,
   view.rewardMin==null?null:el('p',{class:'meta',text:`Khung Cúp Nhà: Nhà vô địch, góp từ ${num(view.rewardMin)} điểm`}),
   ...frames(snap,['cup','pumpkin','guest','xmas']), // one «Khung Floo» grid for the tab
  ].filter(Boolean);
 }

 function render(){
  const snap=getSnapshot();
  if(tab==='cup'&&snap?.houseCup)loadCup();
  tabs.replaceChildren(...[['orders','Đơn hàng','letter'],['mastery','Thông thạo cây','harvest'],['cup','Cúp Nhà','trophy']].map(([id,name,glyph])=>{
   const b=el('button',{type:'button',class:'gp-tab','aria-pressed':String(tab===id),onclick:()=>{tab=id;render();}});b.append(pixelIcon(glyph,2),el('span',{text:name}));return b;
  }));
  if(!snap?.orders){body.replaceChildren(el('p',{class:'meta',text:'Việc của bác Hagrid cần kết nối tài khoản.'}));return;}
  body.replaceChildren(...(tab==='orders'?[...orders(snap),...hard(snap),...milestone(snap),...frames(snap,['challenge','level','contract'])]:tab==='mastery'?mastery(snap):cup(snap))); // 25.0 S5: level frames under the orders; S7: Giáng sinh frames under the cup
 }
 return {
  open(t){if(t==='orders'||t==='mastery'||t==='cup')tab=t;render();dialog.showModal();},
  sync(){const snap=getSnapshot();if(snap?.houseCup?.board)lastBoard=snap.houseCup.board;if(snap?.houseCup?.tanSuc?.board)lastTanSuc=snap.houseCup.tanSuc.board;if(snap?.houseCup?.lastWeek)lastWeek=snap.houseCup.lastWeek;if(dialog.open)render();},
  hasWork(){const snap=getSnapshot(),inv=snap?.garden?.progression?.inventory||{};const can=o=>Object.entries(o.items).every(([id,n])=>(inv[id]||0)>=n);return Boolean(snap?.orders?.orders?.some(o=>!o.delivered&&can(o))||(snap?.orders?.hard?.open&&can(snap.orders.hard.open))||snap?.orders?.milestone?.state==='ready');},
 };
}

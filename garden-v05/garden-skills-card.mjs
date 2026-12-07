// Season 2 «Tài năng sinh vật» (26.0): the skill rows inside «Chăm bé» and the receipt line. garden-mood-ui imports it,
// so it loads on the first «Chăm bé» tap; the startup part (marks, passive lines) is garden-skills-ui.
import {el,button} from './ui-utils.mjs?v=27.1.11';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.11';
import * as E from './progression-engine.mjs?v=27.1.11';
import {skillOf,isReady,skillTargets,kneazleMarks,mooncalfOpen} from './garden-skills-ui.mjs?v=27.1.11';
import {MER_FAIRY_SKILLS} from './mer-fairy-art.mjs?v=27.1.11';
import {runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.11';

// Atlas order = Codex brief docs/codex-briefs/skills-s2.md (balance order): 6 × 3 cells of 64 px.
export const SKILL_ORDER=Object.freeze(['puffskein','bowtruckle','niffler','mooncalf','kneazle','diricawl','fwooper','hippogriff','thestral','unicorn','three-headed-dog','dragon','grindylow','crup','knarl','salamander','kappa','porlock']);
// What the skill does, at bậc 1 and (when it changes) bậc 2+, in the player's words. Numbers mirror garden-skill-core;
// the uses left sit in the block's header, so the sentences never repeat counts (owner 17/11/2026: «dò lại chữ nghĩa»).
const WHAT=Object.freeze({
 puffskein:[
  'Gặt 1 thửa đã chín và trả lại 1 hạt (giá đến 25 G).',
  'Gặt 1 thửa đã chín và trả lại 1 hạt (giá đến 25 G).',
  'Gặt tới 2 thửa chín một lượt và trả 2 hạt (giá đến 60 G).',
  'Gặt tới 3 thửa chín một lượt và trả 3 hạt bất kỳ đã mở.',
 ],
 bowtruckle:[
  'Cây trong 1 thửa đang lớn chín sớm 10% thời gian còn lại (ít nhất 15 phút).',
  'Cây trong 1 thửa đang lớn chín sớm 10% thời gian còn lại (ít nhất 15 phút).',
  'Rút ngắn 22% (ít nhất 30 phút) cho tới 2 thửa đang lớn.',
  'Rút ngắn 35% (ít nhất 45 phút) cho tới 4 thửa + rút 10% cây ăn quả.',
 ],
 niffler:[
  'Đào 1 thửa được 3–8 Nước, 10% thêm 1 hạt, 2% thêm 1 Nước phép (1/tuần).',
  'Đào 1 thửa được 3–8 Nước, 10% thêm 1 hạt, 2% thêm 1 Nước phép (1/tuần).',
  'Đào được 10–18 Nước, 25% thêm hạt, 6% thêm Nước phép (tối đa 2/tuần).',
  'Đào được 18–30 Nước, 45% thêm 2 hạt, 12% thêm Nước phép (tối đa 3/tuần).',
 ],
 mooncalf:[
  'Từ 18:00–06:00: 1 thửa chín sớm 20% thời gian còn lại (ít nhất 30 phút).',
  'Từ 18:00–06:00: 1 thửa chín sớm 20% thời gian còn lại (ít nhất 30 phút).',
  'Từ 16:00–08:00: tới 2 thửa chín sớm 32% (ít nhất 45 phút).',
  'Mọi giờ trong ngày: tới 4 thửa chín sớm 45% (ít nhất 60 phút).',
 ],
 kneazle:['Bản đồ đánh dấu thửa chín, bé ăn xong, cây sắp héo, bé sắp ốm.','Bản đồ đánh dấu thửa chín, bé ăn xong, cây sắp héo, bé sắp ốm, kèm danh sách việc cần làm.'],
 diricawl:['Lúc con vắng nhà, bé tự gặt thửa đã chín quá 2 giờ để cây không héo (không gieo lại).'],
 fwooper:[
  'Hát cho mọi bé trong chuồng thêm 8 tâm trạng (bé dưới 50 thêm 16).',
  'Hát cho mọi bé trong chuồng thêm 12 tâm trạng (bé dưới 50 thêm 24).',
  'Hát cho toàn bộ đàn (kể cả hồ) thêm 18 tâm trạng (bé buồn thêm 36).',
  'Hát cho toàn bộ đàn thêm 28 tâm trạng (bé buồn thêm 50).',
 ],
 hippogriff:[
  'Chở về 1 Nước cho mỗi ô đất của vườn (ít nhất 10).',
  'Chở về 1 Nước cho mỗi ô đất của vườn (ít nhất 10).',
  'Chở về 1,5 Nước mỗi ô đất của vườn (ít nhất 25).',
  'Chở về 2 Nước mỗi ô đất (ít nhất 50) + rút 15% mọi bữa ăn đang chạy.',
 ],
 thestral:['Bé lạc vào Rừng Cấm chỉ cần 1 bữa dụ là về ngay.'],
 unicorn:[
  'Chữa khỏi 1 bé đang ốm (dưới cấp 130: +15 tâm trạng).',
  'Chữa khỏi 1 bé đang ốm + thêm 15 tâm trạng.',
  'Chữa ốm hoặc chúc phúc +25 tâm trạng & hồi sức 1 thửa đất mệt.',
  'Chữa toàn bộ thú ốm +30 tâm trạng cả đàn & hồi sức 2 thửa đất mệt.',
 ],
 'three-headed-dog':['Từ 22:00–06:00, ma lùm không ăn được cây.','Từ 22:00–06:00, ma lùm không ăn được cây. Mỗi ngày đuổi thêm ma lùm.'],
 dragon:[
  'Thiêu sạch 1 thửa cây khô hoặc đuổi ma lùm. Khi đói chờ thêm 12 giờ.',
  'Thiêu sạch 1 thửa cây khô hoặc đuổi ma lùm. Khi đói chờ thêm 12 giờ.',
  'Dọn tới 2 thửa cây khô / ma lùm trong 1 lượt.',
  'Quét sạch toàn bộ cây khô và ma lùm khắp khu vườn trong 1 lượt.',
 ],
 grindylow:['Hồ không bao giờ đục. Cá chín tự vào kho lúc vắng nhà.','Hồ luôn trong, cá chín tự vào kho, câu cá dễ trúng gấp đôi và tự thả cá chép con mỗi ngày.'],
 crup:['Ma lùm vừa định cắn cây là bé đớp ngay.'],
 knarl:[
  'Xới 1 thửa đất bạc màu để thu hoạch đủ trở lại.',
  'Xới 1 thửa đất bạc màu để thu hoạch đủ trở lại.',
  'Xới tươi tới 2 thửa đất mệt cùng lúc.',
  'Xới tươi tới 4 thửa đất mệt + tặng 5 Nước cho mỗi thửa.',
 ],
 salamander:['Vườn cháy: giữ an toàn nhiều thửa. Tuần sương giá: cây 8 giờ không chậm lớn.'],
 kappa:['Tuần hạn hán: cây 3 giờ chỉ tốn 1 Nước/ô.','Tuần hạn hán: gieo cây 3 giờ không tốn Nước.'],
 porlock:['Bằng-Mã, Vong mã, Kỳ lân không dưới 50 tâm trạng.','Giữ nhóm ngựa tối thiểu 60 tâm trạng (Bậc 3: 65 · Bậc 4: 75).'],
 merfolk:[
  'Cá chép lên lưới, Ruộng nước gặt xong, hồ trong lại ngay.',
  'Gặt cả hồ + mọi bé đang ăn xong bữa ngay lập tức.',
  'Mọi hiệu ứng Bậc 2 + rút 20% thời gian cá vàng dưới hồ.',
  'Mọi hiệu ứng Bậc 3 + hoàn tất ngay mọi mẻ chế biến & Giỏ đan.',
 ],
 fairy:[
  'Cây đang lớn khắp vườn chín ngay.',
  'Chín cả vườn + cây ăn quả Bìa Rừng + hồi sức toàn bộ đất mệt.',
  'Mọi hiệu ứng Bậc 2 + chín luôn toàn bộ Ruộng nước dưới hồ.',
  'Mọi hiệu ứng Bậc 3 + rút 20% thời gian mọi công trình đang xây.',
 ],
 norbert:[
  'Phun hơi ấm rút 35% thời gian mọi mẻ chế biến & Giỏ đan + 10 tâm trạng Rồng.',
  'Phun hơi ấm rút 50% thời gian mọi mẻ chế biến & Giỏ đan + 10 tâm trạng Rồng.',
  'Phun hơi ấm rút 75% thời gian mọi mẻ chế biến & Giỏ đan + 10 tâm trạng Rồng.',
 ],
});
// The always-on half of Người cá and Nàng tiên (server `aura`, garden-skill-core herdFloor/lordMeals, lampRank).
const AURA=Object.freeze({
 merfolk:['có người cá ở đó thì Thủy quái với Ma da lúc nào cũng vui, chẳng bao giờ ốm.','có người cá ở đó thì Thủy quái với Ma da lúc nào cũng vui, chẳng bao giờ ốm. Hai đứa nó ăn cũng mau gấp đôi.'],
 fairy:['từ 18:00 tới 06:00 nàng thắp đèn cho cả vườn. Mấy bé trên cạn giữ nguyên tâm trạng, ma lùm cũng không dám mò vô cắn cây.','từ 18:00 tới 06:00 nàng thắp đèn cho cả vườn. Mấy bé trên cạn giữ nguyên tâm trạng, ma lùm cũng không dám mò vô cắn cây. Đúng 18:00, bé nào đang buồn được nàng dỗ lên 70 tâm trạng.'],
});
// Galleon items that cast the skill once more today (garden-premium-core SKILL_ITEMS): [store id, supply, label].
const EXTRA=Object.freeze({merfolk:['singing_shell','shellSong','Vỏ sò hát'],fairy:['fairy_dew','fairyDew','Giọt sương tiên']});
const OWN_ICON=Object.freeze({merfolk:'merfolk_song',fairy:'fairy_dust'});
// A passive skill's daily allowance, by what it counts (cap 0 = always on).
const UNIT=Object.freeze({diricawl:'thửa',thestral:'bé','three-headed-dog':'ma lùm',grindylow:'cá con',crup:'ma lùm'});
export const WHY=Object.freeze({'skills-off':'Kỹ năng đang tạm tắt','fled':'Bé đang lạc trong Rừng Cấm, dụ về mới giúp được','locked':'Mở khi bé trưởng thành và gắn kết cấp 3','sick':'Bé đang ốm, khỏi bệnh mới giúp được','roaming':'Bé đang đi rông, về mới giúp được','sad':'Bé đang buồn, tâm trạng từ 50 mới giúp được'});
const RANK=['Chưa mở','Bậc 1','Bậc 2','Bậc 3 · Tinh thông','Bậc 4 · Huyền thoại'];
const NEXT=['Mở khi bé trưởng thành và gắn kết cấp 3','Lên bậc 2 khi gắn kết cấp 5 và thuộc đủ 3 trò','Lên bậc 3 Tinh thông khi vườn cấp 500 + gắn kết cấp 6 (hoặc cấp 1.000)','Lên bậc 4 Huyền thoại khi vườn cấp 1.000 + gắn kết cấp 9',''];
const NORBERT_NEXT=['','Dạy 3 bài trò để lên Bậc 2 (50% tốc độ · 2 lượt)','Dạy đủ 9 bài trò để lên Bậc 3 (75% tốc độ · 3 lượt)',''];
const NONE=Object.freeze({puffskein:'Chưa có thửa chín',bowtruckle:'Chưa có thửa đang lớn',mooncalf:'Chưa có thửa đang lớn',dragon:'Không có thửa cần dọn',knarl:'Không có thửa bạc màu',unicorn:'Không có bé ốm'});
const DUTY_ONLY=Object.freeze(['diricawl','thestral','three-headed-dog','dragon']);
const vnHour=t=>new Date(t+7*3600000).getUTCHours();
const label=sp=>E.CREATURE[sp]?.label||sp;

/** Kneazle rank 2: the to-do lines. */
export function todoLines(snap,now=Date.now()){
 const k=kneazleMarks(snap,now);if(k.rank<2)return [];
 return [...[...k.plots].map(i=>`Thửa ${i+1} sắp héo`),...[...k.meals].map(sp=>`${label(sp)} xong bữa`),...[...k.sick].map(sp=>`${label(sp)} sắp ốm`)];
}

/** A block of «Chăm bé»: small-caps name with an optional figure on the right, then its content. */
export const section=(name,meta,...kids)=>el('section',{class:'mood-sec'},[
 el('header',{},[el('h3',{text:name}),meta?el('b',{text:meta}):null]),...kids.flat().filter(Boolean)]);
const note=(text,cls='')=>el('p',{class:('mood-note '+cls).trim(),text});
/** Header line under the creature's name: skill name · rank. */
export const skillTitle=s=>s?[s.name,RANK[Math.min(s.rank,4)]].filter(Boolean).join(' · '):'';
const picked={}; // species → the target last chosen, kept across re-renders
export const skillSummary=(species,rank=1)=>{const w=WHAT[species]||[''];return w[Math.min(Math.max(0,(rank||1)-1),w.length-1)]||w[0];};

/** The «Kỹ năng» block inside «Chăm bé»: uses left, what it gives, what blocks or comes next, then one row with the
 *  target stepper (‹ Thửa 18 ›, any number of targets) and the gold action. `use(species,target)` sends action `skill`. */
export function skillCard({species,snap,use,useItem,buyItem,guide,now=Date.now()}){
 const s=skillOf(snap,species);if(!s)return null;
 const r=Math.min(s.rank,4),unit=UNIT[species];
 const count=!r?'':s.passive?(!s.cap?'Luôn bật':species==='salamander'?`Giữ ${s.cap} thửa`:`Còn ${s.left}/${s.cap} ${unit||''} hôm nay`.replace('  ',' ')):`Còn ${s.left}/${s.cap} lượt hôm nay`;
 const kids=[el('p',{class:'mood-text',text:skillSummary(species,r||1)})];
 if(r&&DUTY_ONLY.includes(species)&&(snap?.garden?.progression?.level??0)<130)kids.push(note('Có tác dụng từ vườn cấp 130','is-warn'));
 if(r&&s.aura&&AURA[species])kids.push(note(`${s.aura}: ${AURA[species][r>=2?1:0]}`));
 if(s.blocked&&s.blocked!=='locked')kids.push(note(WHY[s.blocked]||s.blocked,'is-warn'));
 else{const next=species==='norbert'?NORBERT_NEXT[Math.min(r,3)]:(s.blocked?NEXT[0]:NEXT[r]);if(next)kids.push(note(next,s.blocked?'is-warn':''));}
 const todo=species==='kneazle'?todoLines(snap,now):[];
 if(todo.length)kids.push(note(todo.join(' · ')));
 const extra=EXTRA[species];
 if(r&&!s.blocked&&s.left<1&&extra&&useItem){
  const [id,supply,name]=extra,stock=snap?.garden?.supplies?.[supply]||0,usage=snap?.daily?.premiumUses?.[supply],used=usage?.used||0;
  const b=(text,fn)=>{const x=button('',fn,{class:'mood-cta'+(fn?' primary':''),disabled:!fn});x.append(skillIcon(species),el('span',{text}));return x;};
  if(usage&&used>=usage.cap)kids.push(b(`Hôm nay đã dùng đủ ${usage.cap} ${name}`));
  else if(stock>0)kids.push(b(`Dùng ${name} · còn ${stock}`,()=>useItem(id)));
  else if(buyItem)kids.push(b(`Mua ${name}`,()=>buyItem(id)));
 }
 if(isReady(s)){
  const targets=skillTargets(species,snap,now),moonOpen=mooncalfOpen(r,now);
  const go=(text,fn)=>{const b=button('',fn,{class:'mood-cta'+(fn?' primary':''),disabled:!fn});b.append(skillIcon(species),el('span',{text}));return b;};
  if(species==='mooncalf'&&!moonOpen)kids.push(go(r>=3?'Chỉ giúp từ 16:00 đến 08:00':'Chỉ giúp từ 18:00 đến 06:00'));
  else if(targets===null)kids.push(go('Nhờ bé',()=>use(species)));
  else if(!targets.length)kids.push(go(NONE[species]||'Chưa có chỗ cần giúp'));
  else{
   const name=x=>typeof x==='number'?`Thửa ${x+1}`:label(x);
   let i=Math.max(0,targets.indexOf(picked[species]));
   if(targets.length<2)kids.push(go(`Nhờ bé · ${name(targets[0])}`,()=>use(species,targets[0])));
   else{
    const shown=el('span',{class:'mood-step-v','aria-live':'polite'});
    const show=()=>{picked[species]=targets[i];shown.replaceChildren(el('b',{text:name(targets[i])}),el('small',{text:`${i+1}/${targets.length}`}));};
    const arrow=(d,cls,text)=>{const b=button('',()=>{i=(i+d+targets.length)%targets.length;show();},{class:cls,'aria-label':text});b.append(pixelIcon('chevron',2));return b;};
    show();
    kids.push(el('div',{class:'mood-skill-go'},[
     el('div',{class:'mood-step',role:'group','aria-label':'Chọn chỗ cho bé giúp'},[arrow(-1,'is-prev','Chỗ trước'),shown,arrow(1,'is-next','Chỗ sau')]),
     go('Nhờ bé',()=>use(species,targets[i])),
    ]));
   }
  }
 }
 if(extra&&guide)kids.push(button('Hướng dẫn',guide,{class:'mood-cta'}));
 return section('Kỹ năng',count,kids);
}
export function skillIcon(species){
 if(species==='norbert')return el('img',{class:'skill-icon',src:runtimeImageUrl('environment/elves/norbert/idle.png'),alt:'',width:'32',height:'32','aria-hidden':'true',style:'background:none;image-rendering:pixelated'});
 const own=MER_FAIRY_SKILLS[OWN_ICON[species]];
 if(own)return el('img',{class:'skill-icon',src:runtimeImageUrl(own.file),alt:'',width:'32',height:'32','aria-hidden':'true',style:'background:none'});
 const i=SKILL_ORDER.indexOf(species);
 return el('span',{class:'skill-icon',style:`background-position:${-(i%6)*32}px ${-Math.floor(i/6)*32}px`,'aria-hidden':'true'});
}

const span=ms=>{const m=Math.round(ms/60000);return m<60?`${m} phút`:`${Math.floor(m/60)} giờ${m%60?` ${m%60} phút`:''}`;};
/** The line after a `skill` receipt (receipt.skill, fields per garden-skill-core EFFECTS). */
export function skillText(r){
 if(!r)return '';
 const who=r.species==='norbert'?'Norbert':label(r.species),plot=Number.isInteger(r.plotIndex)?`thửa ${r.plotIndex+1}`:'',crop=id=>E.CROP[id]?.label||id;
 const text={
  puffskein:()=>`${who} gặt ${plot}${r.extraPlots?.length?` (+${r.extraPlots.length} thửa)`:''} (${r.crops} cây)${r.seed?`, nhả lại ${r.seedQty||1} hạt ${crop(r.seed)}`:''}`,
  bowtruckle:()=>`${who} giúp ${plot}${r.extraPlots?.length?` (+${r.extraPlots.length} thửa)`:''}: ${r.crops} cây chín sớm tới ${span(r.cutMs)}`,
  niffler:()=>`${who} đào ${plot}: +${r.water} Nước${r.seed?`, thêm hạt ${crop(r.seed)}`:''}${r.boost?', 1 lọ Nước phép':''}`,
  fwooper:()=>{const up=r.cheered.length-(r.capped?.length||0);return `${who} hát: ${up} bé thêm ${r.gain} tâm trạng${r.lifted?.length?` (${r.lifted.length} bé buồn thêm ${r.gain*2})`:''}${r.capped?.length?`, ${r.capped.length} bé không lên (chưa ăn món thích hoặc đã đầy)`:''}`;},
  hippogriff:()=>`${who} chở về +${r.water} Nước${r.mealsSped?`, rút 15% cho ${r.mealsSped} bữa ăn`:''}`,
  unicorn:()=>`${r.cured?`${who} chữa khỏi ${label(r.target)}`:label(r.target)}${r.gain?`, thêm ${r.gain} tâm trạng`:''}${r.healedSoil?`, hồi sức ${r.healedSoil} thửa đất`:''}`,
  dragon:()=>`${who} dọn ${plot}${r.extraCleared?` (+${r.extraCleared} thửa)`:''}${r.gnome?': ma lùm chạy mất':`: thiêu ${r.cleared} ô cây khô`}`,
  knarl:()=>`${who} xới ${plot}${r.healedPlots>1?` (tổng ${r.healedPlots} thửa)`:''}: đất hết bạc màu${r.water?`, +${r.water} Nước`:''}`,
  merfolk:()=>{const got=Object.values(r.items||{}).reduce((a,b)=>a+b,0),bits=[r.lots?`vớt ${r.lots} ô cá chép`:'',r.cells?`gặt ${r.cells} ô Ruộng nước`:''].filter(Boolean);
   return `${who} hát${bits.length?': '+bits.join(', '):''}${got?`, +${got} vào kho`:''}${r.cleaned?', hồ trong lại':''}${r.fed?.length?`, ${r.fed.length} bé xong bữa`:''}${r.goldfishSped?`, cá vàng nhanh 20%`:''}${r.craftsDone?`, xong ${r.craftsDone} mẻ chế biến`:''}`;},
  fairy:()=>`${who} rắc bụi tiên: ${r.crops} cây chín ngay${r.trees?`, ${r.trees} cây ăn quả chín`:''}${r.soil?`, ${r.soil} thửa hồi sức`:''}${r.pondBeds?`, ${r.pondBeds} ô cây nước chín`:''}${r.buildsSped?`, công trình nhanh 20%`:''}`,
  norbert:()=>`${who} phun hơi ấm: ${r.jobsSped?`rút ${r.percent}% cho ${r.jobsSped} mẻ chế biến/đan len`:'cổ vũ tinh thần'}, +10 tâm trạng Rồng`,
 }[r.species==='mooncalf'?'bowtruckle':r.species];
 return text?text()+` · còn ${r.left} lượt hôm nay.`:'';
}

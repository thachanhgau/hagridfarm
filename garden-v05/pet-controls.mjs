import {$,el,button,icon,duration,num,visualItemIcon} from './ui-utils.mjs?v=27.1.30';
import {setAction,pixelIcon,ICONS} from './pixel-icons.mjs?v=27.1.30';

// A species whose sprite has not shipped yet (phase 2 before the creatures-art-2 merge) shows the paw icon.
export const petIcon=(items,id,size)=>{const w=icon(items,id,3,size);if(w.classList?.contains('is-art-missing'))w.append(pixelIcon(ICONS.paw?'paw':'pen',Math.max(1,Math.floor(size/16))));return w;};

// Data, not a sentence: «Thức ăn 0/2» (have/need, in portions) while a meal or adoption is pending, else the stock.
export const petFoodText=view=>`Thức ăn ${num(view.have)}${view.need>0&&!['eating','ready'].includes(view.phase)?'/'+num(view.need):''}`;

// Read the same costs and timestamps as the engine; deriving a control never edits a save.
export function petControlState({E,state,species,now,ready=true}) {
 const config=E.CREATURE[species], animal=state.creatures.find(a=>a.species===species);
 const have=state.inventory[config.feed]||0, mealsDone=animal?.mealsCompleted||0;
 const adult=mealsDone>=config.mealsToAdult;
 const need=animal?config.mealPortions:species==='puffskein'?0:config.mealPortions*3;
 // Pond species (garden expansion §2.1) live in the pond's own spots, apart from the pens.
 // Nàng tiên (grove) lives in the trees: no spot to count. Người cá waits for Hồ rong (`needs`), then takes the pond's extra spot.
 const pond=Boolean(E.POND_SPECIES?.has(species)), grove=Boolean(E.GROVE_SPECIES?.has(species)), housed=state.creatures.filter(a=>Boolean(E.POND_SPECIES?.has(a.species))===pond&&!E.GROVE_SPECIES?.has(a.species)).length;
 const shortage=Math.max(0,need-have), capacity=grove?Infinity:pond?E.pondCapacity(state.built):E.housingCapacity(state);
 const needs=!animal&&config.needs&&!(state.built||[]).includes(config.needs);
 let phase, hint, help=null, command=null;
 if(animal?.meal) {
  phase=animal.meal.readyAt<=now?'ready':'eating';
  hint=phase==='ready'?(adult?'Quà đã sẵn sàng. Nhận rồi cho ăn bữa tiếp theo.':'Bữa ăn đã xong. Hoàn tất để bé lớn thêm.'):'Bé đang ăn. Con có thể chăm pet khác trong lúc chờ.';
  if(phase==='ready')command={action:'claimAnimals',species};
 } else if(!animal&&config.level>state.level) {
  phase='locked';hint=`Mở ở cấp ${config.level}.`;help='roadmap';
 } else if(needs) {
  phase='no-space';hint='Cần mở rộng hồ thành Hồ rong trước khi mời người cá về.';help='pond';
 } else if(!animal&&housed>=capacity) {
  phase='no-space';hint=pond?'Cần đào ao trước khi đón bé.':'Cần thêm chỗ nuôi. Xây chuồng trước khi đón bé.';help=pond?'pond':'build';
 } else if(shortage) {
  phase='no-food';hint=`Thiếu ${shortage} phần ăn${animal?' cho bữa này':' để đón bé'}.`;help='food';
 } else {
  phase=animal?'hungry':'adopt';
  hint=animal?(adult?'Cho ăn để bắt đầu bữa mới và nhận quà.':'Bé đang đói. Cho ăn để tiếp tục lớn và nhận quà.'):species==='merfolk'?`Mời về hồ dùng ${need} phần quà. Sau đó tặng quà bữa đầu.`:species==='puffskein'?`Đón miễn phí · tặng ${E.DB.limits.starterFeed} phần ăn.`:`Đón về dùng ${need} phần ăn. Sau đó cho bé ăn bữa đầu.`;
  command={action:animal?'feed':'adopt',species};
 }
 const remaining=animal?.meal?Math.max(0,animal.meal.readyAt-now):0;
 const badge=phase==='ready'?(adult?'Có quà':'Xong bữa'):phase==='eating'?'Đang ăn':animal?'Đói':phase==='locked'?`Cấp ${config.level}`:'Chưa đón';
 return {phase,hint,help,command,canAct:ready&&!!command,animal,config,have,need,shortage,capacity,housed,mealsDone,adult,remaining,badge};
}

/** The dishes a creature's ration can be cooked as; `favourite` = today's món thích while it still counts (not cooked, not eaten). */
export function petDishes({recipes,feed,level,inventory,favourite=null}) {
 return recipes.filter(r=>r.output===feed&&r.level<=level).map(recipe=>({recipe,loved:Boolean(favourite&&recipe.inputs[favourite]),
  needs:Object.entries(recipe.inputs).map(([id,need])=>({id,need,have:inventory[id]||0}))})).map(d=>({...d,short:d.needs.some(n=>n.have<n.need)}));
}
/** The dish to offer first: the món thích, then one the barn can make, then the basic one. */
export const bestDish=dishes=>[...dishes].sort((a,b)=>b.loved-a.loved||a.short-b.short||Boolean(b.recipe.base)-Boolean(a.recipe.base))[0]||null;

/**
 * «Nấu & cho ăn» for the herd: one batch of today's món thích for each hungry creature that can still have it, any dish for
 * one out of food, on one shared barn. A creature fed only «tận tay» waits for its own button. Returns { steps, fed }.
 */
export function herdMeals({E,state,favouriteOf=()=>null}) {
 const left={...state.inventory},steps=[];let fed=0;
 for(const {species,meal} of state.creatures) {
  if(meal||E.HAND_FEED_SPECIES?.has(species))continue;
  const config=E.CREATURE[species],dish=bestDish(petDishes({recipes:E.DB.recipes,feed:config.feed,level:state.level,inventory:left,favourite:favouriteOf(species)}).filter(d=>!d.short));
  if(dish&&(dish.loved||(left[config.feed]||0)<config.mealPortions)) {
   for(const n of dish.needs)left[n.id]-=n.need;
   left[config.feed]=(left[config.feed]||0)+dish.recipe.count;
   steps.push({action:'craft',recipeId:dish.recipe.id,batches:1});
  }
  if((left[config.feed]||0)>=config.mealPortions){left[config.feed]-=config.mealPortions;fed++;}
 }
 return {steps,fed};
}

// Choose only when the player opens the dock. Timer refreshes must preserve their selection.
export function openingPetSpecies({E,state,species,now}) {
 const pets=state.creatures;
 return pets.find(a=>a.meal&&a.meal.readyAt<=now)?.species
  ||pets.find(a=>!a.meal&&(state.inventory[E.CREATURE[a.species].feed]||0)>=E.CREATURE[a.species].mealPortions)?.species
  ||pets.find(a=>a.species===species)?.species||pets[0]?.species||species;
}

// Owner 17/11/2026 «chả hiểu là gì»: every care button names what it does under its icon; a supply shows its stock
// beside the icon as plain text. Keep the button nodes and their icons stable when stock/timers refresh.
export function renderPetCareButtons(items,supplies={}) {
 const actions=[
  ['petButton','Vuốt ve','Vuốt ve sinh vật','heart',null,'rose'],
  ['moodButton','Chăm bé','Gắn kết, chơi, dạy trò, đổi màu, dời chuồng','paw',null,'rose'],
  ['mealFastButton','Xong sớm','Nước phép và các món làm bữa ăn xong sớm','boost',null,'sky'],
  ['mealBackButton','Về','Về các nút chăm bé','chevron',null,'sky'],
  ['mealBoostButton','Ăn nhanh','Nước phép: bữa ăn xong sớm hơn 1/4','boost','boost','sky'],
  ['premium-prime_meal','Xong bữa','Bữa thượng hạng: bé xong bữa ngay','prime_meal','primeMeal','amber'],
  ['premium-skele_gro','Lớn nhanh','Mọc Xương: thêm 3 bữa vào đường trưởng thành','skele_gro','skeleGro','violet'],
  ['premium-pen_feast','Cả chuồng','Tiệc chuồng: mọi sinh vật đang ăn xong bữa ngay','pen_feast','feast','leaf'],
 ];
 for(const [id,label,name,art,supply,tone] of actions) {
  const control=$(id);if(!control)continue;
  if(!control.dataset.careIcon){
   const glyph=el('span',{class:'pet-care-glyph','aria-hidden':'true'},
    supply?visualItemIcon(items,art,{size:24}):pixelIcon(art,2));
   const top=el('span',{class:'pet-care-top','aria-hidden':'true'},[glyph]);
   if(supply||id==='petButton')top.append(el('small',{class:'pet-care-count'}));
   control.replaceChildren(top,el('span',{class:'pet-care-label','aria-hidden':'true',text:label}));
   control.dataset.careIcon=art;control.dataset.careTone=tone;
   if(!supply)control.title=name;
  }
  const count=supply?Number(supplies[supply]||0):null;
  if(supply){
   const stock=control.querySelector('.pet-care-count');
   if(stock.textContent!=='×'+count)stock.textContent='×'+count;
  }
  control.setAttribute('aria-label',label+' · '+name+(supply?' · còn '+count:''));
 }
}

export function setupPetControls({E,items,labels={},getPetsLeft=()=>null,getMood=()=>null,getFavourite=()=>null,getDishAction=()=>null,cookDish=async()=>{},openFood=()=>{},onHerd=async()=>{},getMode=()=>'creature',onGroup=()=>{},getState,getSpecies,getNow,getReady,onSelect,onHelp}) {
 // `picked`: the row under the animals is one pet's, not the whole herd's. `queue`: pets tapped while a meal was on its way.
 let group='owned',previousOwned=false,picked=false,timer=0,mealsOpen=false,dishId=null,dishKey='',cooking=false,lastPet=null;
 const queue=[],viewOf=id=>petControlState({E,state:getState(),species:id,now:getNow(),ready:getReady()});
 // Today's món thích, while cooking it still counts (`favCook`: already cooked today; the server keeps it for every meal of the day).
 const wanted=id=>{const f=getFavourite(id);return f?.favourite&&!f.favMeal&&!f.favCook?f.favourite:null;};
 const dishesOf=id=>{const s=getState();return petDishes({recipes:E.DB.recipes,feed:E.CREATURE[id].feed,level:s.level,inventory:s.inventory,favourite:wanted(id)});};
 const entries=new Map(), tray=$('creatureTray');
 for(const config of E.DB.animals) {
  const badge=el('span',{class:'pet-card-state'}),want=el('span',{class:'pet-card-want','aria-hidden':'true',hidden:true});
  const control=button('',()=>tap(config.id),{'data-id':config.id,class:'pet-card','aria-pressed':'false'});
  control.append(petIcon(items,config.id,40),want,el('span',{class:'pet-card-copy'},[badge]));
  tray.append(control);entries.set(config.id,{control,badge,want});
 }
 /** One tap takes a gift or feeds a hungry pet; a pet whose món thích is not cooked yet, or any other pet, opens its row, and a second tap folds it. */
 function tap(id) {
  const again=picked&&id===getSpecies();
  onSelect(id);
  const view=viewOf(id);
  if(view.animal&&view.command&&!(view.phase==='hungry'&&dishesOf(id).some(d=>d.loved))){if(view.canAct)$(view.phase==='ready'?'claimAnimalButton':'feedButton').click();else if(!queue.includes(id))queue.push(id);}
  else if(again){picked=false;refresh();}
 }
 function nextInQueue() {
  timer=0;
  if(!tray.getClientRects().length)queue.length=0; // the tray was folded: onSelect would open it again
  else if(queue.length&&getReady())tap(queue.shift());
 }
 /** Gifts and hungry pets first. Only when the tray opens: a tile never moves from under the finger. */
 function arrange() {
  const rank={ready:0,hungry:1,'no-food':2};
  tray.append(...E.DB.animals.map(c=>[rank[viewOf(c.id).phase]??3,entries.get(c.id).control]).sort((a,b)=>a[0]-b[0]).map(row=>row[1]));
 }
 function chooseGroup(next) {
  group=next;picked=false;
  const state=getState(),owned=new Set(state.creatures.map(a=>a.species));
  const choices=E.DB.animals.filter(c=>owned.has(c.id)===(group==='owned'));
  if(choices.length&&!choices.some(c=>c.id===getSpecies())){onSelect(choices[0].id);picked=false;}
  refresh();
 }
 $('petOwnedTab').onclick=()=>{onGroup('owned');chooseGroup('owned');};
 $('petAdoptTab').onclick=()=>{onGroup('adopt');chooseGroup('adopt');};
 $('petCook').onclick=cook;$('herdGift').onclick=()=>onHerd('gift');
 $('petCareTools').addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(id==='mealFastButton'||id==='mealBackButton'){mealsOpen=id==='mealFastButton';refresh();}});
 $('petHelp').onclick=()=>{
  const view=viewOf(getSpecies());
  if(view.help)onHelp(view.help,view);
 };
 async function cook() {
  if(cooking||!getReady())return;
  cooking=true;refresh();
  try{
   if(!picked){await onHerd('feed',herdMeals({E,state:getState(),favouriteOf:wanted}).steps);return;}
   const id=getSpecies(),view=viewOf(id),action=getDishAction(dishId,view.shortage);
   if(action.store){openFood(view);return;}
   await cookDish(dishId,view.shortage);
   if(action.cook&&getSpecies()===id&&viewOf(id).phase==='hungry'){refresh();$('feedButton').click();}
  }finally{cooking=false;refresh();}
 }
 /** The row under the pet: its dishes as their crops («×3», or «1/3» when short) and one button; with no pet tapped, the whole herd. */
 function drawKitchen(view) {
  const species=getSpecies(),open=picked&&(view.animal||['no-food','adopt'].includes(view.phase)),state=getState();
  const dishes=open?dishesOf(species):[],best=bestDish(dishes);
  if(!dishes.some(d=>d.recipe.id===dishId))dishId=best?.recipe.id??null;
  $('petKitchen').classList.toggle('is-herd',!picked);
  $('petKitchen').hidden=picked?!open:group!=='owned'||!state.creatures.length;
  const key=JSON.stringify([dishId,dishes.map(d=>[d.recipe.id,d.loved,d.needs.map(n=>n.have)])]);
  if(key!==dishKey){
   dishKey=key;
   $('petDishes').dataset.count=dishes.length;
   $('petDishes').replaceChildren(...dishes.map(({recipe,loved,short,needs})=>{const cell=button('',()=>{dishId=recipe.id;refresh();},{class:'pet-dish'+(loved?' is-loved':'')+(short?' is-short':''),'data-dish':recipe.id,'aria-pressed':String(recipe.id===dishId),title:recipe.label,
    'aria-label':`${recipe.label}${loved?' · món thích hôm nay':''}: ${needs.map(n=>`${labels[n.id]||n.id} ${num(n.have)}/${num(n.need)}`).join(', ')}`});
    cell.append(...needs.map(n=>el('span',{class:'pet-dish-need'+(n.have<n.need?' is-short':''),'aria-hidden':'true'},[visualItemIcon(items,n.id,{size:24,kind:E.CROP[n.id]?'harvest':'output'}),el('small',{text:n.have<n.need?`${n.have}/${n.need}`:'×'+n.need})])),...(loved?[pixelIcon('heart',1)]:[]));return cell;}));
  }
  const ready=getReady()&&!cooking,cookButton=$('petCook');
  if(!picked){
   const {fed}=herdMeals({E,state,favouriteOf:wanted}),gifts=state.creatures.filter(a=>a.meal&&a.meal.readyAt<=getNow()).length;
   setAction($('herdGift'),{icon:'chest',label:'Nhận hết',count:'×'+gifts,text:`Nhận quà của ${gifts} con`});
   $('herdGift').hidden=!gifts;$('herdGift').disabled=!ready;
   setAction(cookButton,{icon:'feed',label:cooking?'Đang nấu…':'Nấu & cho ăn hết',count:fed&&!cooking?'×'+fed:'',text:`Nấu món thích và cho ${fed} con ăn`});
   cookButton.disabled=!ready||!fed;
   return;
  }
  $('herdGift').hidden=true;
  const action=dishId?getDishAction(dishId,view.shortage):null;
  const label=cooking?'Đang nấu…':!action?'':action.cook&&view.phase!=='eating'&&view.phase!=='ready'&&view.animal?'Nấu & cho ăn':action.label;
  setAction(cookButton,{icon:action?.cook?'craft':action?.store?'coin':'seed',label,text:label+' · '+view.config.label});
  cookButton.disabled=!ready||!action||Boolean(action.disabled);
 }
 function refresh() {
  const state=getState(),species=getSpecies();
  const view=viewOf(species),{animal,config}=view;
  const owned=new Set(state.creatures.map(a=>a.species)),early=id=>E.POND_SPECIES?.has(id)&&state.level<130; // pond species from level 130
  // «Đón thêm» goes once every pet is home (owner 26/12/2026).
  const allHome=[...entries.keys()].every(id=>owned.has(id)||early(id));
  $('petAdoptTab').hidden=allHome;
  if(allHome||animal&&!previousOwned)group='owned';
  previousOwned=!!animal;
  $('petOwnedTab').textContent=`Nuôi ${state.creatures.length}`;
  const cookTab=getMode()==='craft';
  $('petCookTab').setAttribute('aria-pressed',cookTab);
  $('petOwnedTab').setAttribute('aria-pressed',!cookTab&&group==='owned');
  $('petAdoptTab').setAttribute('aria-pressed',!cookTab&&group==='adopt');
  let visible=0,hungry=0,gifts=0;
  for(const [id,{control,badge,want}] of entries) {
   const item=viewOf(id);
   if(item.animal){if(item.phase==='ready')gifts++;else if(item.phase!=='eating')hungry++;}
   control.hidden=owned.has(id)!==(group==='owned')||early(id);
   if(!control.hidden)visible++;
   control.setAttribute('aria-pressed',picked&&id===species);
   control.classList.toggle('is-waiting',queue.includes(id));
   control.dataset.phase=item.phase;
   const crop=item.animal&&dishesOf(id).some(d=>d.loved)?wanted(id):'';
   if((want.dataset.crop||'')!==(crop||'')){want.dataset.crop=crop||'';want.replaceChildren(...(crop?[visualItemIcon(items,crop,{size:20,kind:'harvest'})]:[]));want.hidden=!crop;}
   badge.textContent=item.phase==='eating'?duration(item.remaining):item.phase==='ready'?'Quà':item.animal?'':item.badge;
   control.setAttribute('aria-label',`${item.config.label} · ${item.badge}${item.phase==='eating'?' · còn '+duration(item.remaining):''}`);
  }
  $('petEmpty').hidden=visible>0;
  $('petEmpty').textContent='Chưa có pet. Chọn “Đón thêm” để đón bé đầu tiên.';
  $('petHousing').textContent=group==='adopt'?`${view.housed}/${view.capacity} chỗ`:gifts?`${gifts} con có quà`:hungry?`${hungry} con đói`:'Đàn no rồi';
  // An empty tab has no selected animal; leave its tabs and explanation available.
  $('petFoot').hidden=picked&&visible>0;
  $('petDetail').hidden=!picked||!visible;$('petDetail').dataset.phase=view.phase;
  $('petCareTools').hidden=!visible||!animal;
  drawKitchen(view);
  if(!visible)return;
  $('creatureName').textContent=config.label;
  $('petProgress').hidden=!animal||view.adult;
  $('petProgress').max=config.mealsToAdult;
  $('petProgress').value=view.mealsDone;
  $('petProgress').setAttribute('aria-label',`${config.label} đã hoàn tất ${view.mealsDone}/${config.mealsToAdult} bữa`);
  $('petTimer').parentElement.dataset.phase=view.phase;
  $('petTimer').hidden=view.phase!=='eating';
  $('petTimer').textContent=view.phase==='eating'?`Còn ${duration(view.remaining)}`:'';
  $('petFood').textContent=petFoodText(view);
  $('petFood').classList.toggle('is-short',!!view.shortage&&!animal?.meal);
  $('creatureStatus').textContent=view.hint;
  // Owned pets and a food shortage already read from the food line and the action; the hint stays for what blocks an adoption.
  $('creatureStatus').hidden=!!animal||view.phase==='no-food';
  $('petButton').hidden=!animal;
  $('petButton').disabled=!getReady();
  // «Vuốt ve ×2»: turns left today; none left greys the button.
  const left=animal?getPetsLeft(species):null,count=$('petButton').querySelector('.pet-care-count');
  if(left!=null){$('petButton').disabled=!getReady()||left<1;if(count)count.textContent='×'+left;}
  // Three buttons for the pet; «Xong sớm» turns the row to the supplies and stays there while other pets are tapped.
  if($('mealFastButton')){$('mealFastButton').hidden=!$('mealBoostButton')||!animal||view.phase!=='eating'&&view.adult;}
  $('petDetail').classList.toggle('is-meals',mealsOpen&&!$('mealFastButton')?.hidden);
  if($('moodButton'))$('moodButton').hidden=!animal||getMood(species)==null;
  const primary=animal?(animal.meal?'claimAnimalButton':'feedButton'):'adoptButton';
  const hand=primary==='feedButton'&&E.HAND_FEED_SPECIES?.has(species)===true; // Nhím quậy: «Cho ăn tận tay» (phase 2)
  const label=primary==='adoptButton'?'Đón về':hand?'Cho ăn tận tay':primary==='feedButton'?'Cho ăn':view.phase==='eating'?'Đang ăn':'Nhận';
  for(const id of ['adoptButton','feedButton','claimAnimalButton']){
   $(id).hidden=id!==primary;$(id).disabled=!view.canAct;
  }
  setAction($(primary),{icon:primary==='adoptButton'?'pen':hand?(ICONS.hand_feed?'hand_feed':'feed'):primary==='feedButton'?'feed':'chest',label,count:primary==='feedButton'&&!hand?'×'+config.mealPortions:'',text:`${label} · ${config.label}${hand?' · '+config.mealPortions+' phần':''}`});
  $('feedButton').classList.toggle('is-hand-feed',hand);
  // Out of food is the kitchen row's job.
  $('petHelp').hidden=!view.help||view.help==='food';
  $('petHelp').textContent={build:'Xây chuồng',pond:'Đào ao',roadmap:'Xem cấp mở'}[view.help]||'';
  if(queue.length&&getReady())timer||=setTimeout(nextInQueue);
 }
 function select(id) {
  group=getState().creatures.some(a=>a.species===id)?'owned':'adopt';
  previousOwned=group==='owned';if(id!==lastPet){lastPet=id;dishId=null;}picked=true;refresh();
 }
 function open() {
  const state=getState(),id=openingPetSpecies({E,state,species:getSpecies(),now:getNow()});
  queue.length=0;arrange();onSelect(id);picked=mealsOpen=false;refresh();
 }
 /** «Chế biến»: the creature that eats a ration, and what one tap there does. */
 function eaterOf(feed) {
  const c=E.DB.animals.find(a=>a.feed===feed&&getState().creatures.some(e=>e.species===a.id));
  if(!c)return null;
  const v=viewOf(c.id);
  return {species:c.id,label:c.label,phase:v.phase,can:v.canAct,text:v.phase==='ready'?'Nhận':v.phase==='eating'?duration(v.remaining):v.phase==='hungry'?'Cho ăn':'Đói'};
 }
 const lovedRecipes=()=>new Set(getState().creatures.flatMap(c=>dishesOf(c.species).filter(d=>d.loved).map(d=>d.recipe.id)));
 return {refresh,select,open,eaterOf,lovedRecipes,dish:()=>picked?dishId:null};
}

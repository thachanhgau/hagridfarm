import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHagridWork} from './garden-work-ui.mjs?v=27.1.11';
import {drawGlass,glassHalf,glassLevel,GLASS,HOUSE_GEMS} from './garden-cup-ui.mjs?v=27.1.11';
import {bestDish,herdMeals,petDishes} from './pet-controls.mjs?v=27.1.11';
import {CROP} from './balance-data.mjs?v=27.1.11';

// Level-160 challenges (docs/level-160-challenges.md §2A–B): the Đơn khó tile and the milestone row
// in «Việc của bác Hagrid», from snapshot.orders as the server sends it (garden-challenge-core challengeView).
class Node {
 constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.attrs={};this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){}};}
 set textContent(value){this.text=String(value);this.children=[];}
 get textContent(){return this.text||this.children.map(n=>n.textContent||'').join(' ');}
 setAttribute(key,value){this.attrs[key]=value;}
 getAttribute(key){return this.attrs[key]??null;}
 addEventListener(key,fn){this.listeners[key]=fn;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.text='';this.children=nodes;}
 showModal(){this.open=true;}
 close(){this.open=false;}
}
// A picture tile says its name and count in its label, not on screen.
const labels=node=>all(node,n=>n.attrs?.['aria-label']).map(n=>n.attrs['aria-label']).join(' | ');
const all=(node,pick,out=[])=>{if(node&&typeof node==='object'){if(pick(node))out.push(node);for(const c of node.children||[])all(c,pick,out);}return out;};
const tiers=[1,2,3].map(stars=>({stars,items:{knotgrass:12*stars,puff_feed:6*stars},xp:2800*stars,cup:[20,30,40][stars-1],marks:stars}));
const snapshot=(level,orders)=>({serverNow:0,garden:{progression:{level,inventory:{knotgrass:24,puff_feed:12}}},orders:{unlockLevel:15,orders:[],...orders},flooFrames:{frames:[],worn:null}});

function mount(snap,more={}){
 const host=new Node('div'),calls=[];
 const previous=globalThis.document;
 globalThis.document={getElementById:()=>host,createElement:tag=>new Node(tag),createTextNode:text=>({textContent:text}),body:host};
 const work=createHagridWork({getSnapshot:()=>snap,deliver:async()=>({ok:true}),challenge:async fields=>{calls.push(fields);return {ok:true};},setFrame:async()=>({ok:true}),items:null,notify:()=>{},...more});
 work.open();
 return {dialog:host.children[0],body:host.children[0].children[2],calls,restore:()=>{globalThis.document=previous;}};
}

test('level 170: the hard order offer shows three star buttons; accepting sends the picked stars', async () => {
 const view=mount(snapshot(170,{hard:{unlockLevel:160,marks:12,frameMarks:30,hours:48,open:null,offer:{id:'hard-2026-11-08',tiers}}}));
 try {
  const stars=all(view.body,n=>n.attrs?.['data-hard-stars']);
  assert.equal(stars.length,3);
  assert.match(view.body.textContent,/Đơn khó · 12\/30 dấu/);
  assert.match(labels(view.body),/\+2\.800 XP \| \+1 dấu thử thách \| \+20 điểm Cúp Nhà/);
  stars[2].listeners.click();
  assert.match(labels(view.body),/\+8\.400 XP \| \+3 dấu thử thách \| \+40 điểm Cúp Nhà/);
  assert.equal(all(view.body,n=>n.attrs?.['data-hard-stars']==='3')[0].attrs['aria-pressed'],'true');
  await all(view.body,n=>'data-hard-accept' in (n.attrs||{}))[0].listeners.click();
  assert.deepEqual(view.calls,[{kind:'accept',stars:3}]);
  assert.equal(all(view.body,n=>n.attrs?.['data-milestone']).length,0); // no milestone row below 200
 } finally {view.restore();}
});

test('an open hard order shows its clock and delivers when the barn has the goods', async () => {
 const open={id:'hard-2026-11-08',stars:2,items:{knotgrass:24,puff_feed:12},xp:5600,cup:30,marks:2,acceptedAt:0,deadline:Date.now()+47*3600000+30000};
 const view=mount(snapshot(170,{hard:{unlockLevel:160,marks:12,frameMarks:30,hours:48,open,offer:null}}));
 try {
  assert.match(view.body.textContent,/47:01/);
  assert.match(labels(view.body),/Khẩu phần Quái lùng nhùng: cần 12, có 12/);
  assert.equal(all(view.body,n=>n.attrs?.['data-hard-stars']).length,0);
  await all(view.body,n=>'data-hard-deliver' in (n.attrs||{}))[0].listeners.click();
  assert.deepEqual(view.calls,[{kind:'deliver'}]);
 } finally {view.restore();}
});

// Owner 26/12/2026: the name of a tapped tile sat in the corner toast. It belongs right above the tile: nameTip in mobile-game.mjs
// takes it from the title, for every tile inside .bag-trade.
test('a picture tile names itself in its title and never calls the toast', () => {
 const said=[],view=mount(snapshot(170,{orders:[{id:'o1',items:{knotgrass:30},xp:100,boost:1,cup:10}],hard:{unlockLevel:160,marks:12,frameMarks:30,hours:48,open:null,offer:{id:'h',tiers}}}),{notify:text=>said.push(text)});
 try {
  const tiles=all(view.body,n=>n.className==='bag-trade').flatMap(t=>all(t,n=>/^bag-slot/.test(n.className||'')));
  assert.ok(tiles.length>=8,`${tiles.length} tiles`);
  for(const t of tiles){assert.ok(t.attrs.title);t.listeners.click?.();}
  assert.deepEqual(said,[]);
 } finally {view.restore();}
 const game=readFileSync(new URL('mobile-game.mjs',import.meta.url),'utf8');
 assert.match(game,/addEventListener\('click',e=>\{const t=tileTarget\(e\);if\(t\)showNameTip\(t\);\}\)/);
});

test('level 210: the milestone row (goal, meter, days left or start) and won badges', async () => {
 const hard={unlockLevel:160,marks:12,frameMarks:30,hours:48,open:null,offer:null};
 const ready=mount(snapshot(210,{hard,milestone:{state:'ready',level:200,goal:'duty',target:7,days:7,retryAt:null,won:[]}}));
 try {
  assert.match(ready.body.textContent,/Mốc 200/);
  assert.match(ready.body.textContent,/7 ngày không cây héo/);
  await all(ready.body,n=>'data-milestone-start' in (n.attrs||{}))[0].listeners.click();
  assert.deepEqual(ready.calls,[{kind:'start'}]);
 } finally {ready.restore();}
 const running=mount(snapshot(260,{hard,milestone:{state:'running',level:250,goal:'mood',progress:2,target:3,daysLeft:4,onLeave:false,won:[200]}}));
 try {
  assert.match(running.body.textContent,/2\/3/);
  assert.match(running.body.textContent,/4 ngày/);
  assert.equal(all(running.body,n=>n.attrs?.role==='progressbar').length,1);
  assert.equal(all(running.body,n=>n.className==='work-badge').length,1);
 } finally {running.restore();}
});

test('below level 160 the orders tab has no hard order or milestone', () => {
 const view=mount(snapshot(150,{}));
 try {
  assert.doesNotMatch(view.body.textContent,/Đơn khó|Thử thách mốc/);
 } finally {view.restore();}
});

// The Cúp Nhà tab (owner 25/12/2026, and «Hạng Tận Sức» of level-160 challenges §2D); the món thích on the pet detail.
const cupSnap=(level,tanSuc)=>({serverNow:0,garden:{progression:{level,inventory:{}}},orders:{unlockLevel:15,orders:[]},flooFrames:{frames:[],worn:null},
 houseCup:{unlockLevel:20,weekKey:'2026-11-02',house:'hufflepuff',houseLabel:'Hufflepuff',points:40,today:12,dailyCap:60,rewardMin:20,endsAt:Date.parse('2026-11-09T00:00:00+07:00'),
  board:[{house:'gryffindor',label:'Gryffindor',points:412},{house:'hufflepuff',label:'Hufflepuff',points:388},{house:'ravenclaw',label:'Ravenclaw',points:301},{house:'slytherin',label:'Slytherin',points:276}],
  ...(tanSuc?{tanSuc}:{})}});

const settle=()=>new Promise(done=>setTimeout(done,60));
const drawn=async(dialog)=>{for(let i=0;i<40&&!all(dialog,n=>/Quán quân/.test(n.text||'')).length;i++)await settle();};
test('the Cúp Nhà tab: four glasses in the houses\' own order, a champion under each, the gardens; «Tận Sức» only from level 160', async () => {
 const tanSuc={unlockLevel:160,points:24,wins:0,board:[{house:'hufflepuff',label:'Hufflepuff',points:120},{house:'slytherin',label:'Slytherin',points:74},{house:'gryffindor',label:'Gryffindor',points:40},{house:'ravenclaw',label:'Ravenclaw',points:0}]};
 const g=(uid,house,points,rank,more={})=>({uid,username:uid,house,points,rank,...more});
 const list={champions:{gryffindor:g('ron','gryffindor',90,1),hufflepuff:g('con','hufflepuff',40,2,{me:true})},top:[g('ron','gryffindor',90,1,{gardenName:'Trang trại Hang Sóc'}),g('con','hufflepuff',40,2,{me:true})],me:g('con','hufflepuff',40,2,{me:true})};
 for(const level of [170,90]){
  const visits=[];let asked=0;
  const view=mount(cupSnap(level,level>=160?tanSuc:null),{cupGardens:async()=>{asked++;return {all:list,tanSuc:{champions:{},top:[],me:null}};},cupVisit:uid=>visits.push(uid)}),dialog=view.dialog;
  try {
   all(dialog,n=>n.tag==='button'&&/Cúp Nhà/.test(n.textContent))[0].listeners.click();await drawn(dialog);await settle();
   const houses=()=>all(dialog,n=>/^cup-house/.test(n.className||''));
   assert.deepEqual(houses().map(n=>n.attrs['data-house']),['gryffindor','hufflepuff','ravenclaw','slytherin']);
   assert.match(houses()[0].className,/is-lead/);assert.match(houses()[1].className,/is-mine/);
   assert.match(houses()[0].textContent,/Gryffindor\s+412\s+Quán quân.*ron\s+90/);
   assert.match(houses()[2].textContent,/Quán quân\s+Chưa có/);
   assert.match(dialog.textContent,/Vườn của con/);assert.match(dialog.textContent,/Trang trại Hang Sóc/);
   const links=all(dialog,n=>n.attrs?.['data-cup-visit']);
   assert.deepEqual([...new Set(links.map(n=>n.attrs['data-cup-visit']))],['ron'],'a member never visits the own garden');
   links[0].listeners.click();assert.deepEqual(visits,['ron']);
   const sides=all(dialog,n=>n.attrs?.['data-cup-side']);
   assert.equal(sides.length,level>=160?2:0);
   if(level>=160){sides[1].listeners.click();assert.match(houses()[1].textContent,/Hufflepuff\s+120/);assert.match(dialog.textContent,/Con góp\s+24 điểm/);}
   else assert.doesNotMatch(dialog.textContent,/Tận Sức/);
   assert.equal(asked,1,'the list is not asked for on every redraw');
  } finally {view.restore();}
 }
});

test('the glass: the leader nearly fills it, a house with one point still shows gems, an empty house none', () => {
 assert.equal(glassLevel(2903,2903),.94);
 assert.ok(Math.abs(glassLevel(725,2903)-.94*725/2903)<1e-9);
 assert.equal(glassLevel(1,2903),.06);
 assert.equal(glassLevel(0,2903),0);assert.equal(glassLevel(0,0),0);
 const gems=(house,level)=>{let n=0;const ctx={clearRect(){},fillRect(x,y,w,h){if(y>GLASS.neck+1&&y<=GLASS.bottom&&w*h===1&&HOUSE_GEMS[house].includes(ctx.fillStyle)&&ctx.fillStyle!=='#B7DEE0')n++;}};drawGlass(ctx,house,level);return n;};
 for(const house of Object.keys(HOUSE_GEMS)){
  const steps=[0,.06,.3,.6,.94].map(level=>gems(house,level));
  assert.equal(steps[0],0,house);
  for(let i=1;i<steps.length;i++)assert.ok(steps[i]>steps[i-1],`${house}: ${steps}`);
 }
 for(let y=GLASS.top;y<=GLASS.bottom;y++)assert.ok(glassHalf(y)>=1&&glassHalf(y)<=9,'inside the posts');
});

test('kitchen row: the món thích comes first; the herd shares one barn', async () => {
 const E=await import('./progression-engine.mjs?v=27.1.36'),recipes=E.DB.recipes,feed=E.CREATURE.puffskein.feed;
 const barn={pumpkin:3,oats:3,clover:3},of=favourite=>bestDish(petDishes({recipes,feed,level:560,inventory:barn,favourite}));
 assert.equal(of('clover').recipe.id,'puff_clover');
 assert.equal(of(null).recipe.id,'puff_feed');
 assert.deepEqual(petDishes({recipes,feed,level:9,inventory:barn}).map(d=>d.recipe.id),['puff_feed']);
 const creatures=['puffskein','mooncalf','knarl'].map(species=>({species,meal:null}));
 const plan=herdMeals({E,state:{level:560,inventory:{...barn,beet:3},creatures},favouriteOf:id=>id==='puffskein'?'clover':null});
 assert.deepEqual(plan,{steps:[{action:'craft',recipeId:'puff_clover',batches:1}],fed:1}); // no clover left for Bê Mặt Trăng
 assert.deepEqual(herdMeals({E,state:{level:560,inventory:{},creatures}}),{steps:[],fed:0});
});

test('«Giao» shows it is working from the tap until the server answers; pond feeds have a name', async () => {
 let answer;
 const host=new Node('div'),previous=globalThis.document;
 globalThis.document={getElementById:()=>host,createElement:tag=>new Node(tag),createTextNode:text=>({textContent:text}),body:host};
 const snap=snapshot(40,{orders:[{id:'o1',items:{knotgrass:2,grindylow_feed:1},xp:10,boost:1,cup:10}]});
 snap.garden.progression.inventory.grindylow_feed=1;
 try {
  const work=createHagridWork({getSnapshot:()=>snap,deliver:()=>new Promise(r=>{answer=r;}),challenge:async()=>({ok:true}),setFrame:async()=>({ok:true}),items:null,notify:()=>{}});
  work.open();
  const body=host.children[0].children[2];
  assert.match(labels(body),/Khẩu phần Thủy quái/);
  const button=all(body,n=>n.attrs?.['data-deliver-order']==='o1')[0];
  const done=button.listeners.click();
  assert.equal(button.disabled,true);
  assert.equal(button.attrs['aria-busy'],'true');
  answer({ok:false});await done;
  assert.equal(button.disabled,false);
  assert.equal(button.attrs['aria-busy'],'false');
 } finally {globalThis.document=previous;}
});

test('a slot never limits the height of a picture inside a cropping frame (empty seed bags, 02/01/2027)',()=>{
 const css=readFileSync(new URL('./garden-v27-upgrade.css',import.meta.url),'utf8');
 for(const [,selector] of css.matchAll(/([^{}]*\.bag-slot[^{}]*)\{[^{}]*max-height/g))
  if(/[\s(,]img\b/.test(selector))assert.match(selector,/img:not\(:is\(\.visual-slot,\.sprite-icon,\.item-art-visual\) img\)/);
});

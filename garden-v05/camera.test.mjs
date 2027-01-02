import test from 'node:test';
import assert from 'node:assert/strict';
import {setupCamera} from './camera.mjs';

test('overview fits the entire active garden and zoom-out stops at that frame',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver;
 try {
  for(const [width,height] of [[320,720],[390,844],[667,375],[1280,720]]){
   const b={left:170,top:70,right:2230,bottom:1240};
   let resize;
   const button=()=>({onclick:null,setAttribute(){}}),buttons=new Map();
   const rect=(top,bottom)=>({top,bottom,left:0,right:width,width,height:bottom-top});
   const hud={hidden:false,getClientRects:()=>[1],getBoundingClientRect:()=>rect(8,96)};
   const dock={hidden:false,getClientRects:()=>[1],getBoundingClientRect:()=>rect(height-142,height-10)};
   globalThis.document={querySelectorAll:s=>s.includes('hud')?[hud]:s.includes('playDock')?[dock]:[],getElementById:id=>{if(id==='playDock')return dock;if(!buttons.has(id))buttons.set(id,button());return buttons.get(id);},addEventListener(){}};
   globalThis.ResizeObserver=class{constructor(callback){resize=callback;}observe(){}};
   const viewport={clientWidth:width,clientHeight:height,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width,height}),addEventListener(){},classList:{add(){},remove(){}}};
   const canvas={style:{}};
   const camera=setupCamera({viewport,canvas,map:{width:2560,height:1440,plots:[{col:0,row:0}],creatureSpots:[[0,0]],objects:[],props:[]},iso:()=>[500,500],plotCorners:()=>[],getRenderer:()=>({growthBounds:()=>b}),getSelectedPlot:()=>0,notify(){},onPick(){}});
   camera.overview();
   const initial=JSON.parse(viewport.dataset.camera);
   for(const [x,y] of [[b.left,b.top],[b.right,b.bottom]]){
    assert.ok(x*initial.scale+initial.x>=0&&x*initial.scale+initial.x<=width,'horizontal fit');
    assert.ok(y*initial.scale+initial.y>=96&&y*initial.scale+initial.y<=height-142,'vertical fit');
   }
   camera.zoom(.01);assert.deepEqual(JSON.parse(viewport.dataset.camera),initial,'zoom-out must not shrink below the fitted garden');
   camera.focusPlot(0);assert.deepEqual(JSON.parse(viewport.dataset.camera),initial,'selection keeps the overview');
   camera.focusCreature(0);assert.deepEqual(JSON.parse(viewport.dataset.camera),initial,'creature selection keeps overview');
   camera.zoom(1.25);assert.ok(JSON.parse(viewport.dataset.camera).scale>initial.scale,'explicit zoom-in remains available');
   camera.overview();resize();viewport.clientWidth+=40;resize();
   assert.ok(Number.isFinite(JSON.parse(viewport.dataset.camera).scale));
  }
 } finally {globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

test('dragging a decoration keeps the camera still and a second pointer changes to pinch',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver;
 try{
  const buttons=new Map(),calls={move:0,cancel:0,end:0,pick:0};
  globalThis.document={querySelectorAll:()=>[],getElementById:id=>{if(id==='playDock')return null;if(!buttons.has(id))buttons.set(id,{setAttribute(){}});return buttons.get(id);},addEventListener(){}};
  globalThis.ResizeObserver=class{observe(){}};
  const viewport={clientWidth:800,clientHeight:600,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width:800,height:600}),setPointerCapture(){},addEventListener(){},classList:{add(){},remove(){}}};
  const drag={hit:()=>true,move(){calls.move++;},cancel(){calls.cancel++;},end(){calls.end++;}};
  const camera=setupCamera({viewport,canvas:{style:{}},map:{width:2560,height:1440,objects:[],props:[]},iso:()=>[0,0],getRenderer:()=>({growthBounds:()=>({left:0,top:0,right:2560,bottom:1440})}),onPick:()=>calls.pick++,getDragTarget:()=>drag});
  camera.overview();camera.zoom(2);const before=viewport.dataset.camera;
  const e=(id,x,y,type='pointermove')=>({pointerId:id,clientX:x,clientY:y,button:0,type});
  viewport.onpointerdown(e(1,200,200,'pointerdown'));viewport.onpointermove(e(1,235,225));
  assert.equal(calls.move,1);assert.equal(viewport.dataset.camera,before);
  viewport.onpointerdown(e(2,300,225,'pointerdown'));viewport.onpointermove(e(2,350,225));
  assert.ok(calls.cancel>0);assert.notEqual(viewport.dataset.camera,before,'pinch still zooms while placing');
  viewport.onpointerup(e(2,350,225,'pointerup'));viewport.onpointerup(e(1,235,225,'pointerup'));
  assert.equal(calls.pick,0,'finishing a pinch never activates the garden underneath');
 }finally{globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

test('overview includes expanded scenery on phones and desktop',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver,asked=[];
 try{
  const buttons=new Map();
  globalThis.document={querySelectorAll:()=>[],getElementById:id=>{if(id==='playDock')return null;if(!buttons.has(id))buttons.set(id,{setAttribute(){}});return buttons.get(id);},addEventListener(){}};
  globalThis.ResizeObserver=class{observe(){}};
  for(const width of [600,1200]){
   const viewport={clientWidth:width,clientHeight:600,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width,height:600}),setPointerCapture(){},addEventListener(){},classList:{add(){},remove(){}}};
   const b={left:0,top:0,right:2560,bottom:1440};
   setupCamera({viewport,canvas:{style:{}},map:{width:2560,height:1440,objects:[],props:[]},iso:()=>[0,0],getRenderer:()=>({growthBounds:()=>b,fitBounds:narrow=>{asked.push(narrow);return b;}})}).overview();
  }
  assert.ok(asked.length>0&&asked.every(narrow=>narrow===false));
 }finally{globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

test('a garden corner at the map edge can be dragged out from under the dock',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver;
 try{
  const width=390,height=844,b={left:0,top:0,right:2560,bottom:1440},button=()=>({onclick:null,setAttribute(){}}),buttons=new Map();
  const el=r=>({hidden:false,getClientRects:()=>[1],getBoundingClientRect:()=>r});
  const hud=el({top:8,bottom:96,left:0,right:width,width}),dock=el({top:height-330,bottom:height-10,left:0,right:width,width});
  globalThis.document={querySelectorAll:s=>s.includes('hud')?[hud]:s.includes('playDock')?[dock]:[],getElementById:id=>{if(id==='playDock')return dock;if(!buttons.has(id))buttons.set(id,button());return buttons.get(id);},addEventListener(){}};
  globalThis.ResizeObserver=class{observe(){}};
  const viewport={clientWidth:width,clientHeight:height,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width,height}),addEventListener(){},classList:{add(){},remove(){}}};
  const camera=setupCamera({viewport,canvas:{style:{}},map:{width:2560,height:1440,plots:[{col:0,row:0}],creatureSpots:[[0,0]],objects:[],props:[]},iso:()=>[0,0],plotCorners:()=>[],getRenderer:()=>({growthBounds:()=>b}),getSelectedPlot:()=>0,notify(){},onPick(){}});
  camera.centerAt(2560,1440,2.4);
  const c=JSON.parse(viewport.dataset.camera);
  assert.ok(1440*c.scale+c.y<=height-330,'bottom edge rises above the tall dock');
  assert.ok(2560*c.scale+c.x<=width,'right edge comes into view');
  camera.centerAt(0,0,2.4);
  const d=JSON.parse(viewport.dataset.camera);
  assert.ok(d.y>=96&&d.x>=0,'top edge comes down below the HUD');
 }finally{globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

test('the placing panel never hides the garden edge (ticket #140)',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver;
 try{
  globalThis.ResizeObserver=class{observe(){}};
  for(const [width,height] of [[1396,719],[390,844],[667,375]]){
   const buttons=new Map(),b={left:0,top:0,right:2560,bottom:1440};let bars=[];
   const el=(top,bottom)=>({hidden:false,getClientRects:()=>[1],getBoundingClientRect:()=>({top,bottom,left:0,right:width,width})});
   const hud=el(8,60),dock=el(height-90,height-10),bar=el(height-240,height-10);
   globalThis.document={querySelectorAll:s=>s.includes('hud')?[hud]:s.includes('playDock')?[dock]:s==='.decor-bar'?bars:[],getElementById:id=>{if(id==='playDock')return dock;if(!buttons.has(id))buttons.set(id,{setAttribute(){}});return buttons.get(id);},addEventListener(){}};
   const viewport={clientWidth:width,clientHeight:height,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width,height}),addEventListener(){},classList:{add(){},remove(){}}},at=()=>JSON.parse(viewport.dataset.camera);
   const camera=setupCamera({viewport,canvas:{style:{}},map:{width:2560,height:1440,plots:[{col:0,row:0}],creatureSpots:[[0,0]],objects:[],props:[]},iso:()=>[0,0],plotCorners:()=>[],getRenderer:()=>({growthBounds:()=>b}),getSelectedPlot:()=>0,notify(){},onPick(){}});
   camera.overview();const open=at();
   bars=[bar];camera.refit();
   if(height>400)assert.ok(1440*at().scale+at().y<=height-240,'overview fits above the panel');
   else assert.deepEqual(at(),open,'a phone on its side keeps its overview');
   camera.centerAt(2560,2880,2.4);
   assert.ok(1440*at().scale+at().y<=height-240,'the bottom corner comes out above the panel');
   camera.overview();bars=[];camera.refit();
   assert.deepEqual(at(),open,'closing the panel brings the view back');
  }
 }finally{globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

test('a spin (gnome toss) never reaches a plot tap or pick, held or missed',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver;
 try{
  globalThis.document={querySelectorAll:()=>[],getElementById:()=>({setAttribute(){}}),addEventListener(){}};
  globalThis.ResizeObserver=class{observe(){}};
  for(const held of [true,false]){
   const calls={tap:0,pick:0,end:0};
   const viewport={clientWidth:800,clientHeight:600,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width:800,height:600}),setPointerCapture(){},addEventListener(){},classList:{add(){},remove(){}}};
   const drag={hit:()=>held,move(){},cancel(){},end(){calls.end++;}};
   setupCamera({viewport,canvas:{style:{}},map:{width:2560,height:1440,objects:[],props:[]},iso:()=>[0,0],getRenderer:()=>({growthBounds:()=>({left:0,top:0,right:2560,bottom:1440}),pick:()=>({plot:0})}),onTap:()=>{calls.tap++;return false;},onPick:()=>calls.pick++,getDragTarget:()=>drag});
   const e=(x,y,type='pointermove')=>({pointerId:1,clientX:x,clientY:y,button:0,type});
   viewport.onpointerdown(e(400,300,'pointerdown'));
   for(let i=1;i<=24;i++){const a=i/12*Math.PI;viewport.onpointermove(e(400+30*Math.cos(a)-30,300+30*Math.sin(a)));}
   viewport.onpointerup(e(400,300,'pointerup'));
   assert.deepEqual([calls.tap,calls.pick,calls.end],[0,0,held?1:0],held?'held gnome':'missed gnome');
  }
 }finally{globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

test('a finger on a button joins the pinch when a second one lands, alone it stays a tap (ticket #157)',()=>{
 const oldDocument=globalThis.document,oldObserver=globalThis.ResizeObserver;
 try{
  const buttons=new Map(),on={},captured=[];
  globalThis.document={querySelectorAll:()=>[],getElementById:id=>{if(id==='playDock')return null;if(!buttons.has(id))buttons.set(id,{setAttribute(){}});return buttons.get(id);},addEventListener(){}};
  globalThis.ResizeObserver=class{observe(){}};
  const garden={},viewport={clientWidth:390,clientHeight:844,dataset:{},style:{setProperty(){}},getBoundingClientRect:()=>({top:0,left:0,width:390,height:844}),setPointerCapture:id=>captured.push(id),addEventListener(){},contains:t=>t===garden,classList:{add(){},remove(){}},
   parentElement:{addEventListener:(type,f)=>(on[type]??=[]).push(f)}};
  const camera=setupCamera({viewport,canvas:{style:{}},map:{width:2560,height:1440,objects:[],props:[]},iso:()=>[0,0],getRenderer:()=>({growthBounds:()=>({left:0,top:0,right:2560,bottom:1440})}),onPick(){}});
  camera.overview();camera.zoom(4);
  const button={closest:s=>s.includes('#mainBar')?button:null},panel={closest:()=>null},scale=()=>JSON.parse(viewport.dataset.camera).scale;
  // A press inside the garden reaches the viewport first, then the shell, like in the page.
  const press=(id,x,y,target)=>{const e={pointerId:id,clientX:x,clientY:y,button:0,pointerType:'touch',type:'pointerdown',target};if(target===garden)viewport.onpointerdown(e);on.pointerdown.forEach(f=>f(e));};
  const move=(id,x,y)=>viewport.onpointermove({pointerId:id,clientX:x,clientY:y,type:'pointermove'}),lift=id=>{const e={pointerId:id,clientX:0,clientY:0,type:'pointerup'};viewport.onpointerup(e);on.pointerup.forEach(f=>f(e));};
  for(const [name,first,second] of [['button, then garden',button,garden],['garden, then button',garden,button],['two buttons',button,button]]){
   camera.overview();camera.zoom(4);const before=scale();captured.length=0;
   press(1,150,700,first);assert.deepEqual(captured,first===button?[]:[1],name+': one finger on a button is left to the button');
   press(2,250,700,second);move(1,100,700);move(2,300,700);
   assert.ok(scale()>before*1.5,name+': spreading two fingers zooms in');lift(1);lift(2);
  }
  const before=scale();press(1,150,700,panel);press(2,250,700,panel);move(1,50,700);move(2,350,700);assert.equal(scale(),before,'a panel keeps its own fingers');
 }finally{globalThis.document=oldDocument;globalThis.ResizeObserver=oldObserver;}
});

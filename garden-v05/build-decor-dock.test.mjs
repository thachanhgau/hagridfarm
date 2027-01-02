import test from 'node:test';
import assert from 'node:assert/strict';
import {ownedDecorChoices} from './build-decor-dock.mjs';

test('the decor tray contains owned items only and does not alter a save',()=>{
 const assets=new Map([['one',{id:'one',label:'Đèn'}],['two',{id:'two',label:'Cây'}],['shop',{id:'shop',label:'Chưa mua'}]]);
 const decor={owned:['one','two'],placements:['one',null],positions:{},rotations:{one:'right'}};
 const before=JSON.stringify(decor),rows=ownedDecorChoices(decor,assets);
 assert.deepEqual(rows.map(x=>x.id),['one','two']);
 assert.equal(rows[0].placed,true);assert.equal(rows[0].facing,'right');
 assert.equal(rows[1].placed,false);assert.equal(rows[0].label,'Đèn');
 assert.equal(JSON.stringify(decor),before);
});
test('free placement at zero is placed; unknown art is omitted without deleting ownership',()=>{
 const assets=new Map([['one',{id:'one',label:'Đèn'}]]);
 const rows=ownedDecorChoices({owned:['one','missing'],positions:{one:[0,0]},placements:[]},assets);
 assert.equal(rows[0].placed,true);assert.equal(rows.length,1);
 assert.deepEqual(ownedDecorChoices(undefined,assets),[]);
});
test('garden defaults join the tray with their stash state and facing',async()=>{
 const {defaultDecorRows}=await import('./build-decor-dock.mjs');
 const rows=defaultDecorRows({decorations:['decoration-3'],keepsakes:{puffskein:1,dragon:0}},{hiddenDefaults:['scene:pond']},{'decoration-3':'right'});
 assert.deepEqual(rows.map(r=>[r.id,r.placed,r.facing]),[['scene:pond',false,'default'],['decoration-3',true,'right'],['keepsake:puffskein',true,'default']]);
 assert.ok(rows.every(r=>r.isDefault));
});
test('the tray splits by festival, stored pieces first',async()=>{
 const {decorSetOf,trayOrder,DECOR_SETS}=await import('./build-decor-dock.mjs'),{STORE_CATALOG}=await import('./garden-store-catalog.mjs');
 const set=(id)=>DECOR_SETS.find(([s])=>s===decorSetOf(id))[1];
 assert.deepEqual(['sp_mai_old','sp_mai_old~2','sp_vn_elf_buffalo','sp_vn_gate~2','nx_snitch_wreath','sp_xmas_firebolt','ev_week_tet','decor_cauldron','scene:pond','keepsake:dragon'].map(set),
  ['Mùa xuân','Mùa xuân','Làng quê','Làng quê','Giáng sinh','Giáng sinh','Quà tặng','Của vườn','Của vườn','Của vườn']);
 // A new festival needs its line in DECOR_SETS, or its pieces fall in with the garden's own.
 for(const season of new Set(STORE_CATALOG.map(i=>i.season).filter(Boolean)))assert.ok(DECOR_SETS.some(([s])=>s===season),season);
 assert.deepEqual(trayOrder([{id:'a',placed:true},{id:'b'},{id:'c',placed:true},{id:'d'}]).map(r=>r.id),['b','d','a','c']);
});

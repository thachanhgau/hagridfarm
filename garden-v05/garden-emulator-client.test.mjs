import test from 'node:test';
import assert from 'node:assert/strict';
import {createEmulatorClient, createGardenClient} from './garden-emulator-client.mjs';

test('a lost purchase response retains its id for retry and blocks a different purchase',async()=>{
 const oldFetch=globalThis.fetch,oldLocation=globalThis.location;
 globalThis.location={hostname:'127.0.0.1'};
 const snapshot={garden:{progression:{revision:0}},catalogVersion:'fixture',catalog:[{id:'seed_pumpkin',price:2},{id:'water',price:5}]};
 const requests=[];let loseResponse=true;
 globalThis.fetch=async(url,options)=>{
  const body=JSON.parse(options.body);requests.push({url,body});
  if(url.endsWith('buyHagridGardenSupplies')&&loseResponse){loseResponse=false;throw Error('response lost after server commit');}
  return {json:async()=>({result:snapshot})};
 };
 try{
  const wallet=createEmulatorClient();await wallet.read();
  await assert.rejects(wallet.buy('seed_pumpkin',2),/mã mua được giữ nguyên/);
  await assert.rejects(wallet.buy('water',1),/Giao dịch trước/);
  await wallet.buy('seed_pumpkin',2);
  const buys=requests.filter(r=>r.url.endsWith('buyHagridGardenSupplies'));
  assert.equal(buys.length,2);assert.deepEqual(buys[1].body,buys[0].body);
  assert.equal(buys[0].body.data.quantity,2);assert.equal(buys[0].body.data.expectedTotal,4);
  await wallet.buy('water',1);assert.notEqual(requests.at(-1).body.data.requestId,buys[0].body.data.requestId);
 }finally{globalThis.fetch=oldFetch;globalThis.location=oldLocation;}
});

test('demo wallet refuses a non-local origin',()=>{
 const oldLocation=globalThis.location;globalThis.location={hostname:'hpvn-archive.net'};
 try{assert.throws(()=>createEmulatorClient(),/chỉ mở trên máy local/);}finally{globalThis.location=oldLocation;}
});

test("the kitchen elves' letter outlives an action's answer and goes with the next week's read",async()=>{
 const garden={progression:{revision:0}},answers=[{garden,works:{week:'b'},lastWorks:{week:'a'}},{garden},{garden,works:{week:'c'}}];
 const wallet=createGardenClient(async()=>answers.shift());
 await wallet.read();await wallet.guide('x');
 assert.deepEqual([wallet.snapshot.works.week,wallet.snapshot.lastWorks?.week],['b','a']);
 await wallet.read();assert.equal(wallet.snapshot.lastWorks,undefined);
});

test("the house tree's board and stage outlive an action's answer (phiếu #92)",async()=>{
 const garden={progression:{revision:0}},board=[{house:'gryffindor',points:90}];
 const answers=[{garden,xmas:{yule:{board,stage:2,points:10}}},{garden,xmas:{yule:{points:20}}},{garden,xmas:{yule:{points:30}}},{garden,xmas:null}];
 const wallet=createGardenClient(async()=>answers.shift());
 await wallet.read();await wallet.guide('x');await wallet.guide('y');
 assert.deepEqual(wallet.snapshot.xmas.yule,{points:30,read:{board,stage:2,points:10}});
 await wallet.guide('z');assert.equal(wallet.snapshot.xmas,null);
});

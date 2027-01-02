import {packTotal} from './ui-utils.mjs?v=27.1.38';
const PROJECT='demo-hpvnn-garden', UID='garden-demo-member';
// ?functionsPort=5002: a second Functions emulator beside the shared Firestore/Auth one (one per worktree).
const PORT=/^\d{4,5}$/.test(new URLSearchParams(globalThis.location?.search||'').get('functionsPort')||'')?new URLSearchParams(globalThis.location.search).get('functionsPort'):'5001';
const BASE='http://127.0.0.1:'+PORT+'/'+PROJECT+'/asia-southeast1/';
// This token is an emulator fixture. It is neither an HPVN login nor a production credential.
function fixtureToken(uid){const encode=v=>btoa(JSON.stringify(v)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');const now=Math.floor(Date.now()/1000);return encode({alg:'none',typ:'JWT'})+'.'+encode({iss:'https://securetoken.google.com/'+PROJECT,aud:PROJECT,sub:uid,user_id:uid,iat:now,exp:now+3600,auth_time:now,email:'garden-demo@example.test',email_verified:true,firebase:{sign_in_provider:'password',identities:{email:['garden-demo@example.test']}}})+'.';}
// randomUUID exists only on HTTPS and localhost; a phone on the LAN (plain http) gets the
// same v4 UUID from getRandomValues, which works everywhere.
const requestId=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
// Client side of the garden callables, shared by the emulator and the in-memory fixture.
// Calls run one at a time, so an older response never replaces a newer snapshot. Every
// write carries a requestId; a lost response keeps it, so the retry cannot pay or claim twice.
export function createGardenClient(transport){
 let snapshot=null,pending=null,chain=Promise.resolve();
 const queue=fn=>{const run=chain.then(fn,fn);chain=run.catch(()=>{});return run;};
 // The server leaves out an unchanged catalog when the call carries the hash we hold (catalogHash).
 async function call(name,data){const known=snapshot?.catalogHash;const result=await transport(name,known?{...data,catalogHash:known}:data);if(!result?.garden)throw Error('Phản hồi khu vườn không hợp lệ.');if(result.catalog===undefined&&known&&result.catalogHash===known)result.catalog=snapshot.catalog;if(snapshot?.saleAdmin)result.saleAdmin??=true;if(snapshot&&result.mailUnread===undefined){result.mailUnread=snapshot.mailUnread;result.mailRecent=snapshot.mailRecent;}if(result.works===undefined){result.works=result.receipt?.works?.view??snapshot?.works;if(snapshot?.lastWorks)result.lastWorks=snapshot.lastWorks;if(snapshot?.weekRace)result.weekRace??=snapshot.weekRace;}const yule=result.xmas?.yule;if(yule)yule.read=yule.board?{board:yule.board,stage:yule.stage,points:yule.points}:snapshot?.xmas?.yule?.read;snapshot=result;return snapshot;} // saleAdmin (HPH), mailUnread («Hòm thư cú») and works (Công trình chung; a gift's receipt carries a fresh view), with lastWorks (the kitchen elves' letter) and weekRace («Đua nhà») beside it, come on a read only; so do the house tree's board and stage, kept as yule.read (phiếu #92)
 async function mutate(name,payload){const signature=JSON.stringify({name,payload});if(pending&&pending.signature!==signature)throw Error('Giao dịch trước chưa có kết quả. Hãy thử lại đúng thao tác đó trước.');if(!pending)pending={signature,data:{...payload,requestId:requestId()}};try{const result=await call(name,pending.data);pending=null;return result;}catch(e){if(e.definitive)pending=null;throw e;}}
 const revision=()=>snapshot.garden.progression.revision;
 return {
  get snapshot(){return snapshot;},
  // HPVN's copy of the last snapshot (garden-cache): drawn at once; the boot read, queued first, replaces it before any action.
  seed:s=>{if(snapshot||!s?.garden?.progression)return false;snapshot=s;return true;},
  read:()=>queue(()=>call('getHagridGarden',{})),
  act:command=>queue(()=>mutate('performHagridGardenAction',{...command,expectedRevision:revision()})),
  // Free taps (care, pet, rotate, postcard, shareFloo, startTour): one requestId per tap; they never wait on a lost write.
  // `extra` is {species} for a pet, so the server also counts bonding.
  free:(kind,extra={})=>queue(()=>call('performHagridGardenAction',{...extra,action:'freeAction',kind,expectedRevision:revision(),requestId:requestId()})),
  // «Sổ tay» lesson finished (server guideDone): no revision, so like a free tap it never waits on a lost write.
  guide:lessonId=>queue(()=>call('performHagridGardenAction',{action:'guideDone',lessonId,expectedRevision:revision(),requestId:requestId()})),
  // Duty owl note shown (server duty owlSeen): kept in today's daily doc, no revision, so it never waits on a lost write.
  owl:()=>queue(()=>call('performHagridGardenAction',{action:'duty',kind:'owlSeen',expectedRevision:revision(),requestId:requestId()})),
  // «Khung cảnh» {weather, atmosphere, event} (server setScene): kept with the garden, no revision, like guide.
  scene:scene=>queue(()=>call('performHagridGardenAction',{action:'setScene',scene,expectedRevision:revision(),requestId:requestId()})),
  // «Thăm vườn» (visitHagridGarden): its own answer, never the player's snapshot.
  visit:data=>queue(()=>transport('visitHagridGarden',data)),
  // Garden Floo frame (setHagridFlooFrame): the reply carries the frames; the snapshot keeps them in step.
  frame:frameKey=>queue(async()=>{const r=await transport('setHagridFlooFrame',{frameKey});if(snapshot&&r?.frames)snapshot={...snapshot,flooFrames:{frames:r.frames,worn:r.worn}};return r;}),
  // HPH's in-game ACP (manageHagridGardenSales): its own answer.
  sales:data=>queue(()=>transport('manageHagridGardenSales',data)),
  // «Bảng cân bí» (hagridPumpkinBoard): {week:'this'|'last'} → top 50 + me; its own answer.
  pumpkinBoard:data=>queue(()=>transport('hagridPumpkinBoard',data)),
  // «Chữa cháy» (extinguishHagridGarden): pay Galleons to put a fire out, own garden or the one being visited.
  fireOut:data=>queue(()=>transport('extinguishHagridGarden',{...data,requestId:requestId()})),
  // Quầy chợ bác Hagrid (sellHagridGardenCrops): {cropId: n} and the total the player saw; items null = the one-time xả kho.
  sell:(items,expectedTotal)=>queue(()=>mutate('sellHagridGardenCrops',{items,expectedTotal})),
  // Thương hội (hagridTrade): the board or my offers is its own answer; post/accept/cancel reply with the new snapshot.
  tradeList:data=>queue(()=>transport('hagridTrade',{mode:'list',...data})),
  trade:(mode,fields)=>queue(()=>mutate('hagridTrade',{mode,...fields})),
  buy:(itemId,packages)=>queue(()=>{const item=snapshot.catalog.find(i=>i.id===itemId);if(!item)throw Error('Vật tư chưa mở.');return mutate('buyHagridGardenSupplies',{itemId,quantity:packages,catalogVersion:snapshot.catalogVersion,expectedTotal:packTotal(item,packages)});}),
 };
}
// `client`: the client over the transport (garden-contest.mjs createContestClient for ?contest=…).
export function createEmulatorClient({decorQA=false,client=createGardenClient}={}){
 const uid=decorQA?'garden-decor-browser-qa':UID;
 if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Ví thử nghiệm chỉ mở trên máy local.');
 return client(async(name,data)=>{let response;const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),18000);try{response=await fetch(BASE+name,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+fixtureToken(uid)},body:JSON.stringify({data}),signal:abort.signal});}catch{throw Error('Chưa nhận được phản hồi. Thử lại đúng thao tác để kiểm tra giao dịch; mã mua được giữ nguyên.');}finally{clearTimeout(timer);}const body=await response.json();if(body.error){const e=Error(body.error.message||'Máy chủ từ chối thao tác.');e.definitive=true;e.reason=body.error.details?.reason;e.details=body.error.details||{};throw e;}return body.result;});
}
// Inside HPVN (/phongsinhoatchung/khu-vuon-hagrid) the game runs in an opaque sandbox; the shell
// puts a per-session ticket in the hash and makes each call with the member's own sign-in.
export function hpvnTicket(){return new URLSearchParams(location.hash.slice(1)).get('hpvn-ticket');}
export function createHpvnClient(nonce,makeClient=createGardenClient){
 let seq=0;const waiting=new Map();
 addEventListener('message',event=>{const m=event.data;if(event.source!==parent||m?.channel!=='hpvn-game'||m.nonce!==nonce)return;if(m.event==='floo')client.onFloo?.(m.open===true);const done=waiting.get(m.id);waiting.delete(m.id);done?.(m);});
 const client=makeClient((name,data)=>new Promise((resolve,reject)=>{
  const id='garden-'+(++seq);
  const payload={channel:'hpvn-game',nonce,id,action:'garden',name,data};
  // If the cached iframe boots milliseconds before the host attaches installGameBridge, re-post read-only boot calls at 3.5s & 9s (host dedupes in-flight ids).
  const nudgeTimers=name==='getHagridGarden'?[3500,9000].map(ms=>setTimeout(()=>{if(waiting.has(id))parent.postMessage(payload,'*');},ms)):[];
  const clearAll=()=>{clearTimeout(timer);for(const t of nudgeTimers)clearTimeout(t);};
  // A lost answer keeps the requestId (definitive stays false), so the retry cannot pay twice.
  const timer=setTimeout(()=>{clearAll();waiting.delete(id);reject(Error('Chưa nhận được phản hồi. Thử lại đúng thao tác để kiểm tra giao dịch; mã mua được giữ nguyên.'));},20000);
  waiting.set(id,m=>{clearAll();if('result' in m)return resolve(m.result);const e=Error(m.error||'Máy chủ từ chối thao tác.');e.definitive=m.definitive===true;e.reason=m.reason;e.details=m.details||{};reject(e);});
  parent.postMessage(payload,'*');
 }));
 // Shell requests that are not garden calls (Floo dock): the answer's result, or null if none comes.
 client.host=(action,extra={})=>new Promise(resolve=>{
  const id='host-'+(++seq),timer=setTimeout(()=>{waiting.delete(id);resolve(null);},5000);
  waiting.set(id,m=>{clearTimeout(timer);resolve(m.result??null);});
  parent.postMessage({...extra,channel:'hpvn-game',nonce,id,action},'*');
 });
 return client;
}

import {refreshPremiumControls} from './garden-premium-controls.mjs?v=27.1.34';
import * as liveWallet from './garden-emulator-client.mjs?v=27.1.34';
import {setupPetControls,renderPetCareButtons,petControlState,petIcon} from './pet-controls.mjs?v=27.1.34';
import {openGardenLayout} from './garden-layout-ui.mjs?v=27.1.34';
import {changeDefaultDecorationVisibility} from './default-decor-actions.mjs?v=27.1.34';
import {CREATURE_HOMES_LEVEL,resolveCreatureHomes,spotPoint,swapHome,homeChoices,openCreatureHomes} from './creature-homes.mjs?v=27.1.34';
import {GREENHOUSE_GROUND,openPlot,storedSet} from './stored-buildings.mjs?v=27.1.34';
import {isDefaultDecorHidden,defaultDecorSpot} from './default-decor.mjs?v=27.1.34';
import {setupGardenControls} from './garden-controls-ui.mjs?v=27.1.34';
import {configureGardenStorage,applyGardenReward} from './garden-storage.mjs?v=27.1.34';
import {setupWorkTrays,buildChoice,fillPlotPlan} from './work-trays.mjs?v=27.1.34';
import {createOrchardDock,edgeProgress,harvestText as orchardHarvestText,harvestSummaryText as orchardHarvestSummary,ripeCount as orchardRipeCount} from './garden-orchard-ui.mjs?v=27.1.34';
import {createOrchardShakeModal,createOrchardBrewModal,brewResultText as orchardBrewText} from './garden-orchard-modals.mjs?v=27.1.34';
import {createPondDock,createCastGame,POND_LEVEL,POND_TIERS,pondReceiptText,px as pondPx} from './garden-pond-ui.mjs?v=27.1.34';
import {decorOnGround,decorSpotProblem,groundRect,showDecorationPlacement,showVisualLayoutModal,defaultDecorItem,defaultDecorHome,decorFootprint} from './decor-placement-ui.mjs?v=27.1.34';
import {auditGardenOverlaps,blockingDecorOnGround,planOverlapResolution} from './garden-spatial-registry.mjs?v=27.1.34';
import {decorLabelFor,decorPlaceFields,decorSpot,decorUndoFields,decorFootprintRect,withDecorCopies} from './decor-runtime.mjs?v=27.1.34';
import {setupWizardUI} from './wizard-ui.mjs?v=27.1.34';
import {WIZARD_LAYOUT} from './wizard-scenery.mjs?v=27.1.34';
import {showStore} from './garden-store-ui.mjs?v=27.1.34';
import {setupProfile} from './profile-ui.mjs?v=27.1.34';
import * as E from './progression-engine.mjs?v=27.1.34';
import {createGarden,iso,plotCorners,plotCellPosition,clientToWorld} from './scene-renderer.mjs?v=27.1.34';
import {elfLine,elfShiftText} from './garden-elves.mjs?v=27.1.34';
import {setupCamera} from './camera.mjs?v=27.1.34';
import {createPanels} from './progression-panels.mjs?v=27.1.34';
import {openGardenRenameDialog,cleanGardenName} from './garden-menu-ui.mjs?v=27.1.34';
import {setupMainScreen,openLine,firstShown,countOpenGardenPlots,SOW_ALL_LEVEL} from './main-screen-ui.mjs?v=27.1.34';
import {framePostcardView,POSTCARD_VIEW_RATIO} from './garden-postcard.mjs?v=27.1.34';
import {GARDEN_STAGES,gardenStage} from './garden-growth.mjs?v=27.1.34';
import {mapIdOf,sceneOnMap} from './garden-maps.mjs?v=27.1.34';
import {planRestore,planTidy,showTidyBar,withMoves} from './garden-tidy.mjs?v=27.1.34';
import {$,el,holdImages,releaseImages,closeOnBackdrop,icon,button,num,purse,say,duration,hours,realHours,setServerGrowth,plantingAction,serverRefusal,levelUnlockVisual,visualItemIcon} from './ui-utils.mjs?v=27.1.34';
import {roamPhase} from './garden-roam.mjs?v=27.1.34';
import {setSowWater,waterPer} from './water-crop-art.mjs?v=27.1.34';
import {atmosphereConfig,nextAtmosphereMode,weatherConfig,nextWeatherMode} from './garden-atmosphere.mjs?v=27.1.34';
import {createGardenAudio,comboStep} from './garden-audio.mjs?v=27.1.34';
import {triggerDecorToy,triggerHerdCall,spawnSnowBurst,spawnConfettiBurst,spawnTapFirework} from './garden-toys.mjs?v=27.1.34';
import {createJuice,rewardDeltas} from './garden-juice.mjs?v=27.1.34';
import {createPlaytestLog,deviceContext} from './garden-playtest.mjs?v=27.1.34';
import {TUTORIAL_LINES,TUTORIAL_GUEST,TUTORIAL_PLOT,REPLAY_STEPS,REPLAY_STEP_MS,tutorialEligible,tutorialStart,letterGreeting,SEASON_LETTER,RELEASE_ID,RELEASE_LETTER,loadTutorial,saveTutorial,advanceTutorial} from './garden-tutorial.mjs?v=27.1.34';
import {showHagridLetter} from './hagrid-letter-ui.mjs?v=27.1.34';
import {loadVisualPrefs,saveVisualPrefs,createHpvnBridge,VISUAL_PREFS_STORAGE_KEY} from './hpvn-bridge.mjs?v=27.1.34';
import {QUALITY,pickQuality,lowerQuality,tooSlow,normalizeGraphics} from './graphics-quality.mjs?v=27.1.34';
import {HONOR_GARDENS,buildHonorGardenSnapshot,loadTourProgress,helpHonorGarden} from './garden-tour.mjs?v=27.1.34';
import {evaluateAchievements,selectKeeperTitle,claimAchievementReward,useServerAchievements,ACHIEVEMENTS_STORAGE_KEY} from './garden-achievements.mjs?v=27.1.34';
import {eventConfig,loadEventState,saveEventState,recordFestivalAction,claimEventMilestone,hasClaimableEventMilestone,useServerFestival,useServerBonding,festivalMilestone,evaluateCreatureAffinity,recordCreatureAffinity,claimAffinityGift} from './garden-events.mjs?v=27.1.34';
import {iconButton,pixelIcon,setAction,tanSucMark} from './pixel-icons.mjs?v=27.1.34';
import {dayWeatherChip,weatherChip,weatherOwlText,tiredPlots,seedTiredTag,tiredLabel} from './garden-weather-ui.mjs?v=27.1.34';
import {nextGoal} from './next-goal.mjs?v=27.1.34';
import {openToday} from './garden-today.mjs?v=27.1.34';
import {GUIDE,guideFacts,guideAutoDone,nextLesson} from './garden-guide.mjs?v=27.1.34';
import {createMissions} from './garden-missions-ui.mjs?v=27.1.34';
import {createHagridWork} from './garden-work-ui.mjs?v=27.1.34';
import {openSoilGuide,SOIL_GUIDE} from './garden-soil-guide.mjs?v=27.1.34';
import {buildVisitSnapshot,renderMemberVisits,nextVisit,newHelpers,visitBannerParts,avatarSrc,openMailbox,openGuestbook} from './garden-visits-ui.mjs?v=27.1.34';
import {openGiftSheet,giftChoices,giftLabel,GIFT_LEVEL} from './garden-gift-ui.mjs?v=27.1.34';
import {renderAskTab,openAskSheet,openHelpSheet,openAskGuide,askChoices,askLine,helpToast} from './garden-ask-ui.mjs?v=27.1.34';
import {FIRE_BANNER,fireTimeLeft} from './garden-fire.mjs?v=27.1.34';
import {createFireSheet,fireOutPrice} from './garden-fire-ui.mjs?v=27.1.34';
import {imagePack,runtimeImageUrl} from './runtime-image-url.mjs?v=27.1.34';
import {loadPanelStyles} from './panel-styles.mjs?v=27.1.34';
import {loadOwlQuests,saveOwlQuests,setOwlQuestContext,syncQuestsWithGardenState,recordOwlQuestAction,claimOwlQuest,claimDailyGrandChest,hasClaimableQuest,useServerDaily,allDailyTasks,questAmounts as questAmountsFor} from './garden-quests.mjs?v=27.1.34';
// Owner 21/11/2026: a long press on the garden or on text must not select it or open the browser menu (misclicks);
// typing fields keep both (mobile-game.css allows selection there too).
const typing=e=>e.target.closest?.('input,textarea,[contenteditable]');
for(const type of ['contextmenu','selectstart','dragstart'])document.addEventListener(type,e=>{if(!typing(e))e.preventDefault();});
// One entry for every page: ui-fixture.html sets <html data-wallet="fixture"> to use the
// in-memory sample wallet; any other page with ?wallet=emulator talks to the local emulator.
holdImages();
document.querySelectorAll('[data-px]').forEach(n=>n.replaceWith(pixelIcon(n.dataset.px,Number(n.dataset.scale)||2)));
const fixtureWallet=document.documentElement.dataset.wallet==='fixture';
const {createEmulatorClient,createHpvnClient,hpvnTicket}=fixtureWallet?await import('../qa-v19/fixture-wallet.mjs?v=27.1.34'):liveWallet;
// In HPVN the shell's ticket connects the member's real garden and Gringotts wallet.
const hpvnNonce=!fixtureWallet&&hpvnTicket?.()||null;
// ?contest=xmas2026: the member's contest garden on hagridContest (garden-contest.mjs), loaded only then.
const contestKit=!fixtureWallet&&new URLSearchParams(location.search).has('contest')?await import('./garden-contest.mjs?v=27.1.34'):null;
const contest=contestKit?.contestQuery(location.search)||null;
if(contest)document.documentElement.classList.add('contest-garden');
// The shell already keeps the notch, side and home-bar insets clear, and iOS hands the frame the screen's
// insets as well: a home-screen web app counted the status bar twice and the HUD sat a row low. The
// Floo dock sets the bottom inset back when the frame reaches the home bar.
if(hpvnNonce)for(const side of ['top','left','right','bottom'])document.documentElement.style.setProperty('--host-inset-'+side,'0px');
const TEST_WALLET={connecting:'Đang nối emulator',avatar:'Hồ sơ thành viên trên emulator',retry:'Emulator chưa kết nối · nhấn để thử lại',reconnected:'Đã nối ví thử nghiệm.'};
const WALLET_TEXT=fixtureWallet
 ?{...TEST_WALLET,title:'Dữ liệu mẫu trong bộ nhớ · không lưu',badge:'V24 · Xem thử, không lưu',ready:'V24 · Chạm để khám phá.'}
 :hpvnNonce
  // Owner 16/11/2026: inside HPVN the Gringotts wallet is a given, so joining it shows nothing (no badge, no welcome toast).
  ?{title:'Vườn và ví lưu trên HPVN',badge:'',ready:'',connecting:'Đang nối HPVN',avatar:'Hồ sơ thành viên HPVN',retry:'Chưa nối được HPVN · nhấn để thử lại',reconnected:'Đã nối ví Gringotts.'}
  :{...TEST_WALLET,title:'Đã lưu trên emulator · Galleons mô phỏng',badge:'EMULATOR · Ví Gringotts thử nghiệm',ready:'Đã nối ví Gringotts thử nghiệm. Mua hạt và nước để gieo.'};
// Contest garden: the first toast says what the garden is for and what its own gals buy.
if(contest)WALLET_TEXT.ready=contest.entry?'':'🎄 Vườn dự thi Giáng Sinh: mọi món đã mở, thêm 7.777.777 gals chỉ dùng trong vườn này để mua món trang trí mới. Bày xong thì «Nộp bài dự thi».';
const {DB,CROP,CREATURE}=E,map=window.FARM_SCENE,items=new Map(window.FARM_MOTION.items.map(i=>[i.id,i]));
const authoredSlots={plots:[...map.plots],pens:[...map.pens]},layoutSlots={get plots(){return sceneOnMap(authoredSlots,mapIdOf(state?.layout)).plots;},get pens(){return sceneOnMap(authoredSlots,mapIdOf(state?.layout)).pens;}};
const connected=hpvnNonce!==null||new URLSearchParams(location.search).get('wallet')==='emulator',contestClient=contest?t=>contestKit.createContestClient(t,{entry:contest.entry,demoCover:hpvnNonce?null:'garden_contest/xmas2026/garden-demo-member/emulator-cover.webp'}):undefined,wallet=hpvnNonce?createHpvnClient(hpvnNonce,contestClient):connected?createEmulatorClient({client:contestClient,decorQA:new URLSearchParams(location.search).get('qa')==='1'&&new URLSearchParams(location.search).get('decorQA')==='1'}):null;let walletReady=false;setServerGrowth(connected);
// Phase 4 switch: what the server owns once a wallet is connected. Owl quests, chest, streak,
// free-action caps and festivals come from each response's `daily`/`festival`, bonding from
// `bonding`, achievements from `achievements`. The worn title stays a device preference;
// honour-garden help (frozen) has no server claim, so receiveReward refuses it with a wallet.
const SERVER_OWNS=Object.freeze({daily:connected,bonding:connected,achievements:connected});
const query=new URLSearchParams(location.search),qa=query.get('qa')==='1',prefix=qa?'hagrid-garden-v05-qa':'hagrid-garden-v05';
let session=query.get('lab')==='1'?'lab':'play',key=prefix+'-'+session,state,saveAvailable=true,saveProblem='',selectedPlot=0,seed='pumpkin',species='puffskein',direction='horizontal',line=0,sowCount=3,mode=null,sowing=false,renderer,loaded=false,propsVisible=true,grid=false,busy=false,toastTimer,panels,camera,wizard,workTrays,dockControls,petControls,placeCare=()=>{};
const mainScreen=setupMainScreen();
let gardenStorage;
function selectStorage(){gardenStorage=configureGardenStorage({scope:key,persistent:!connected,legacyKeys:[key,...(!qa&&session==='play'?['hpvn-garden-v23-events','hpvn-garden-v23-affinity','hpvn-garden-v21-owl-quests','hpvn-garden-v22-tour','hpvn-garden-v22-achievements','hpvn-garden-v20-visual-prefs','hpvn-garden-v18-decor-layout']:[])]});}
selectStorage();
const HELPERS_SEEN_KEY='hagrid-helpers-seen'; // newest «Chăm giúp» the host was told about
const SEASON_LETTER_KEY='hagrid-s2-letter'; // bác Hagrid's Season 2 letter was shown on this account
// Monday's works letter (week id) and the won Khung Floo notice: kept by the shell like the season letter, or inside HPVN
// they opened again on every visit (owner 07/12/2026 «thư bác Hagrid tự bật»).
const WORKS_LETTER_KEY='hagrid-works-letter',FRAME_NOTICE_KEY='hpvn-garden-frame-notice';
// «N thư mới» is told when the unread count grows, not on every visit (owner 07/12/2026 «xuất hiện suốt»).
const MAIL_TOLD_KEY='hagrid-mail-told';
// In HPVN the sandbox has no storage and the server keeps no device choices, so the worn title and
// the scene/sound settings lived in memory and a reload lost them: the shell keeps them per member.
if(hpvnNonce&&wallet?.host){
 const DEVICE_PREFS=[ACHIEVEMENTS_STORAGE_KEY,VISUAL_PREFS_STORAGE_KEY,HELPERS_SEEN_KEY,SEASON_LETTER_KEY,WORKS_LETTER_KEY,FRAME_NOTICE_KEY,MAIL_TOLD_KEY],saved=await wallet.host('prefs')||{},set=gardenStorage.setItem;
 for(const k of DEVICE_PREFS)if(typeof saved[k]==='string')set(k,saved[k]);
 gardenStorage.setItem=(k,v)=>{set(k,v);if(DEVICE_PREFS.includes(k))wallet.host('prefs',{values:{[k]:String(v)}});};
}
// Galleons the wallet can spend; local play has no wallet, so builds are never blocked by Galleons there.
const COMPACT_GALLEONS=new Intl.NumberFormat('vi-VN',{notation:'compact',maximumFractionDigits:0});
function getGalleons(){return connected?(walletReady?Number(wallet.snapshot?.wallet?.spendable)||0:0):Infinity;}
function currentSupplies(){return wallet?.snapshot?.garden?.supplies||JSON.parse(gardenStorage.getItem('supplies')||'{"water":0,"boost":0,"seeds":{}}');}
async function receiveReward(claim){
 if(connected){message('Quà này chưa nối máy chủ.',{reason:'server-reward-unavailable',px:'chest'});return {ok:false,reason:'SERVER_REWARD_UNAVAILABLE'};}
 if(!connected&&!saveAvailable){message('Chưa lưu được vườn; hãy xuất bản lưu trước khi nhận quà.');return {ok:false,reason:'SAVE_FAILED'};}
 const actionKey=key;
 const perform=()=>{
  if(actionKey!==key)return {ok:false,reason:'SESSION_CHANGED'};
  let before=JSON.stringify(state),supplyBefore,result;
  try{
   supplyBefore=JSON.stringify(currentSupplies());
   result=gardenStorage.transaction(()=>{
    if(!connected){const raw=gardenStorage.getItem(key);if(raw!==null)state=E.restoreChecked(raw,Date.now());}
    before=JSON.stringify(state);
    const result=claim();
    if(result.ok&&!connected)gardenStorage.setItem(key,JSON.stringify(state));
    if(result.ok)playtest.track('claim');
    return result;
   });
  }catch{
   state=JSON.parse(before);
   if(connected&&supplyBefore){wallet.snapshot.garden.progression=state;wallet.snapshot.garden.supplies=JSON.parse(supplyBefore);}
   message('Không lưu được phần thưởng. Quà chưa bị đánh dấu đã nhận; hãy thử lại.');
   return {ok:false,reason:'SAVE_FAILED'};
  }
  try{if(result.ok)audio.play('levelUp');refresh();panels?.refresh();}
  catch(error){console.error(error);message('Phần thưởng đã lưu. Hãy tải lại trang để cập nhật giao diện.');}
  return result;
 };
 try{return await (navigator.locks?.request?navigator.locks.request('lock-'+actionKey,perform):perform());}
 catch{message('Không khóa được bản lưu; hãy thử nhận quà lại.');return {ok:false,reason:'SAVE_FAILED'};}
}
function touchGardenDay(){
 const touch=()=>saveOwlQuests(loadOwlQuests());
 if(navigator.locks?.request)navigator.locks.request('lock-'+key,touch).catch(()=>{});
 else touch();
}

// A save from an older schema (before the 18/10/2026 resource merge) starts a new garden: open beta starts fresh.
const oldSchema=raw=>{try{return JSON.parse(raw)?.schemaVersion!==DB.schemaVersion;}catch{return false;}};
function loadSession(){saveAvailable=true;saveProblem='';try{const raw=gardenStorage.getItem(key);if(raw!==null&&oldSchema(raw)){state=E.newGame(Date.now());gardenStorage.setItem(key,JSON.stringify(state));}else state=raw===null?E.newGame(Date.now()):E.restoreChecked(raw,Date.now());}catch{state=E.newGame(Date.now());saveAvailable=false;saveProblem='Không đọc được bản lưu. Bản cũ được giữ nguyên; phiên này chỉ chơi tạm.';}}
const persistentLocks=Boolean(navigator.locks?.request);
function checkSaveSupport(){if(!persistentLocks){saveAvailable=false;saveProblem='Trình duyệt chưa hỗ trợ khóa bản lưu. Phiên này chỉ lưu tạm; hãy xuất bản lưu trước khi đóng.';}}
if(connected){state=E.newGame(Date.now());session='emulator';}else{loadSession();checkSaveSupport();}
// Owl quests are picked from what this garden can do today.
function syncQuestContext(){setOwlQuestContext({level:state.level,hasCreature:state.creatures.length>0,feedItem:CREATURE[state.creatures[0]?.species]?.feed});}
syncQuestContext();
// Anonymous playtest log: only with ?playtest=1 on a local garden, and always visible to the player.
const playtest=createPlaytestLog({enabled:query.get('playtest')==='1'&&!connected,context:{...deviceContext(),newGarden:tutorialEligible(state),session}});
if(playtest.enabled){document.body.append(el('div',{class:'playtest-badge',role:'status',text:'● Đang ghi thử nghiệm ẩn danh'}));document.addEventListener('visibilitychange',()=>playtest.track(document.hidden?'hidden':'visible'));addEventListener('pagehide',()=>playtest.track('session_end'));}
function exportPlaytest(){const blob=new Blob([playtest.exportJson()],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a',{href:url,download:'hagrid-playtest-'+playtest.session.id+'.json'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const savedPrefs=loadVisualPrefs();
const audio=createGardenAudio({initialEnabled:savedPrefs.soundEnabled});
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
let motionEnabled=savedPrefs.motionEnabled,autoZoom=savedPrefs.autoZoom;
// Mức đồ họa (tải nhẹ Đợt 5): «auto» picks from the device, then the first 3 s of drawing may step it down.
const deviceQuality=()=>pickQuality({memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,mobile:(innerWidth||1280)<=820||matchMedia('(pointer:coarse)').matches});
let graphicsPref=normalizeGraphics(savedPrefs.graphics),graphicsLevel=graphicsPref==='auto'?deviceQuality():graphicsPref,graphicsSamples=graphicsPref==='auto'?[]:null,graphicsStart=0;
function sampleGraphics(ms,t){graphicsStart||=t;graphicsSamples.push(ms);if(t-graphicsStart<3000)return;if(tooSlow(graphicsSamples)&&graphicsLevel!=='low'){graphicsLevel=lowerQuality(graphicsLevel);renderer?.setGraphics?.(graphicsLevel);graphicsSamples=[];graphicsStart=0;}else graphicsSamples=null;}
function setGraphics(value){graphicsPref=normalizeGraphics(value);graphicsLevel=graphicsPref==='auto'?deviceQuality():graphicsPref;graphicsSamples=graphicsPref==='auto'?[]:null;graphicsStart=0;renderer?.setGraphics?.(graphicsLevel);persistPrefs();draw();}
// HPVN keeps its loading veil until the first frame with the garden's ground ('shown'): the empty field, then the
// objects on the bare backdrop, then the ground read as a shake on entry (owner 17/11/2026 «nối ví gây lắc»).
let gardenShown=false;propsVisible=savedPrefs.propsVisible;grid=savedPrefs.grid;let gardenName=savedPrefs.gardenName,plotNames=savedPrefs.plotNames;
function syncMotionPreference(){document.body.classList.toggle('motion-paused',!motionEnabled||motionMedia.matches);}
syncMotionPreference();
motionMedia.addEventListener('change',()=>{syncMotionPreference();draw();panels?.refresh();});
let tidyView=null,mapTap=null,decorAssets=withDecorCopies(new Map()),previewDecoration=null,previewLayout=null,lastGardenStage=null,activeTourSnapshot=null;
let localDecorRotations={...savedPrefs.storeRotations},earnedDecorRotations={...savedPrefs.earnedRotations},creatureFacings={...savedPrefs.creatureFacings},creatureCoats={...savedPrefs.creatureCoats};
let atmosphereMode=query.get('atmo')||savedPrefs.atmosphereMode||'day';
// Owner 07/12/2026: the contest garden starts in snow (a member's own pick, kept in its scene, still wins).
let weatherMode=query.get('weather')||(contest?'snow':savedPrefs.weatherMode)||'clear';
let eventMode=query.get('event')||savedPrefs.eventMode||loadEventState().activeEventId||'event_halloween';
function persistPrefs(){saveVisualPrefs({storeRotations:localDecorRotations,earnedRotations:earnedDecorRotations,creatureFacings,creatureCoats,atmosphereMode,weatherMode,eventMode,soundEnabled:audio.enabled,motionEnabled,propsVisible,grid,gardenName,plotNames,autoZoom,graphics:graphicsPref});pushScene();}
// With a wallet the scene is kept with the garden (server setScene): a reload or another device opens it and visitors see it.
// The device copy above stays the fallback offline; ?atmo/?weather/?event (QA) win over the server for this load only.
let sentScene='';const sceneQuery=['atmo','weather','event'].some(k=>query.has(k));
function pushScene(){if(!connected||!walletReady||!wallet?.scene||sceneQuery)return;const scene={weather:weatherMode,atmosphere:atmosphereMode,event:eventMode},key=JSON.stringify(scene);if(key===sentScene)return;sentScene=key;wallet.scene(scene).catch(e=>{sentScene='';console.warn('Chưa lưu được khung cảnh',e);});}
function adoptServerScene(){const s=wallet?.snapshot?.garden?.decorations?.scene;if(sceneQuery)return;if(!s)return pushScene();atmosphereMode=atmosphereConfig(s.atmosphere).id;weatherMode=weatherConfig(s.weather).id;eventMode=eventConfig(s.event).id;if(weatherMode==='snow'&&!winterKit)loadWinterKit();sentScene=JSON.stringify({weather:weatherMode,atmosphere:atmosphereMode,event:eventMode});persistPrefs();syncHudV20Buttons();}
function currentDecorations(){if(activeTourSnapshot)return activeTourSnapshot.decorations;const base=wallet?.snapshot?.garden?.decorations;if(!base)return undefined;// With a wallet the server stores each item's facing (placeDecoration `facing`); it wins over the device copy.
 return {...base,rotations:{...localDecorRotations,...(base.rotations||{})}};}
function currentCreatureFacings(){if(activeTourSnapshot)return activeTourSnapshot.creatureFacings;return {...(state?.creatureFacings||{}),...creatureFacings};}
// 25.0 S3: winter by the VN calendar (QA: ?winterDate=2026-12-15); rare coats are worn only while unlocked.
// 25.0 S3: garden-winter.mjs loads after the first frame (outside Dec–Feb 5 s later, after the dock's images); winter and rare coats show from then on (QA ?winterDate=2026-12-15).
// 25.0 S6 friends: 10 s after the first frame, off the LCP path
let friendsKit=null;const loadFriendsKit=()=>import('./garden-friends.mjs?v=27.1.34').then(m=>{friendsKit=m;}).catch(()=>{});
// 25.0 S7 «Gia tinh đón đông» + V27.2 «Mùa Đông Rừng Cấm 2026»: imported once server sends `xmas`.
let xmasKit=null,xmasLoading=false,xmasCare=null;const syncXmas=()=>{const v=connected&&walletReady&&(wallet.snapshot?.xmas||activeTourSnapshot?.visit?.xmas);if(!v)return;if(!xmasKit){if(!xmasLoading){xmasLoading=true;import('./garden-xmas.mjs?v=27.1.34').then(m=>{xmasKit=m;syncXmas();}).catch(()=>{xmasLoading=false;});}return;}xmasCare?.sync();const own=wallet.snapshot?.xmas;const nudge=own?xmasKit.xmasNudge(own):'',key='hagrid-xmas-nudge';if(nudge&&localStorage.getItem(key)!==wallet.snapshot.dayKey+nudge){localStorage.setItem(key,wallet.snapshot.dayKey+nudge);message(nudge);}};
const openXmas=()=>{if(!xmasKit){import('./garden-xmas.mjs?v=27.1.34').then(m=>{xmasKit=m;openXmas();}).catch(weakNet);return;}xmasCare??=xmasKit.createXmasCare({getSnapshot:()=>(connected&&walletReady?wallet.snapshot:null),act:serverClaim,notify:message,onAudio:k=>audio.play(k),onPostcard:stamped=>{if(hpvnNonce){shareToFloo(stamped);}else{const a=document.createElement('a');a.download='buu-thiep-noel-2026.png';a.href=stamped.toDataURL('image/png');a.click();message('Đã lưu Bưu thiếp Mùa Đông Rừng Cấm 2026!');}}});xmasCare.open();};
async function tapOwnSnowman(){if(!connected||!walletReady||busy)return;const sm=wallet.snapshot?.xmas?.fest?.snowman;if(sm?.pattedToday){audio.play('snow');openXmas();return;}const res=await serverClaim({action:'xmas',kind:'snowman'});if(res?.ok&&res.receipt?.xmas){const r=res.receipt.xmas;audio.play('snow');spawnSnowBurst(iso(19,1));message(`⛄ Đắp Người Tuyết bậc ${r.stage}/5! +${r.gift.water}💧 +${r.cup} điểm Cúp${r.crackerEarned?' · +1 Pháo Nổ!':''}`);}}
async function tapFriendSnowman(){const t=activeTourSnapshot?.tour;if(!t?.member||busy)return;busy=true;try{const res=await wallet.visit({hostUid:t.uid,snowman:true});adoptVisit(res);audio.play('snow');spawnSnowBurst(iso(19,1));message(`⛄ Đã đắp phụ Người Tuyết cho ${t.ownerName} (bậc ${res.snowman.hostStage}/5)! +${res.snowman.visitorGift.water}💧 +${res.snowman.visitorGift.flakes} Bông tuyết`);}catch(e){showRefusal(e);}finally{busy=false;}}
// «Cỏ sau mưa» (server garden-grass-core): a tuft on up to three bare plots, +1 Nước tưới each. The weeds are the ones under a ma lùm.
var grassKit=null,grassKitLoading=false; // var: draw() may run before this line
function currentGrass(){return !activeTourSnapshot&&connected&&walletReady&&wallet.snapshot?.grass||[];}
function grassRender(){const plots=currentGrass();if(!plots.length)return null;if(!grassKit){if(!grassKitLoading){grassKitLoading=true;import('./garden-duty-art.mjs?v=27.1.34').then(m=>{grassKit=m;draw();}).catch(()=>{grassKitLoading=false;});}return null;}return {kit:grassKit,plots};}
async function tapGrass(plotIndex){const r=await serverClaim({action:'grass',plotIndex},'harvest');if(r.ok)message('Nhổ cỏ, +1 Nước tưới',{px:'water'});}
async function tapSnowdrift(slot){if(!connected||!walletReady||busy)return;const res=await serverClaim({action:'xmas',kind:'snowdrift',slot});if(res?.ok&&res.receipt?.xmas){const r=res.receipt.xmas;const spots=[[8,2],[11.5,2],[14,2]];audio.play('snow');spawnSnowBurst(iso(...(spots[slot]||[11.5,2])));message(`❄ Gom đống tuyết (${r.today}/${r.cap}): +1 Bông tuyết +${r.water}💧${r.crackerEarned?' · Tặng thêm +1 Pháo Nổ Phù Thủy!':''}`);}}
async function tapSantaGnome(){if(!connected||!walletReady||busy)return;const res=await serverClaim({action:'xmas',kind:'santaGnome'});if(res?.ok&&res.receipt?.xmas){const r=res.receipt.xmas;audio.play('cracker');spawnConfettiBurst(iso(10,1.5));message(`🎅 Bắt gọn Ma Lùm Mũ Noel! +4 Bí ngô, +4 Cúc, +3 Dâu, +1 Pháo Nổ & +${r.cup} điểm Cúp!`);}}
function callHerdWhistle(){if(activeTourSnapshot)return;audio.play('whistle');renderer?.cheerAllElves?.();const actors=renderer?.herdActors?.()||{creatures:[],elves:[]};for(const c of actors.creatures)renderer?.animate?.('care',{species:c.species});const counts=triggerHerdCall(actors);if(counts.creatures+counts.elves===0){message('🎵 Chưa có thú hoặc gia tinh ngoài vườn để gọi.');return;}message(`🎵 Còi bạc vang lên! ${counts.creatures} sinh vật${counts.elves?` & ${counts.elves} gia tinh`:''} nhảy múa vẫy chào!`);}
function tapSkyFirework(clientX,clientY){if(activeTourSnapshot||!connected||!walletReady||!wallet.snapshot?.xmas?.newYear)return false;if(new Date(Date.now()+252e5).getUTCHours()<18)return false;const xy=renderer?.toWorld?.(clientX,clientY);if(!xy)return false;audio.play('cracker');spawnTapFirework(xy,wallet.snapshot?.xmas?.fest?.snowman?.house||wallet.snapshot?.houseCup?.house||'default');return true;}
let winterKit=null;const loadWinterKit=()=>import('./garden-winter.mjs?v=27.1.34').then(m=>{winterKit=m;if(loaded)draw();}).catch(()=>{});
// Snow or winter: imported now, beside the first server read, so the first frame already has it (a ground built without it was thrown away, 16/11/2026).
// Its pictures' pack is asked for with it, not a round trip later (gói ảnh, 24/12/2026).
const winterSoon=weatherMode==='snow'||Boolean(query.get('winterDate'))||new Date(Date.now()+252e5).getUTCMonth()%11<2;if(winterSoon){loadWinterKit();imagePack('environment/winter/hut-snow.png');}
// Owner 07/12/2026: the contest garden lies under full snow from day one, not the calendar's growing cover.
const currentWinter=()=>{const w=winterKit?.winterFor(Date.now(),query.get('winterDate'))||null;return contest&&w?.active?{...w,depth:1}:w;};
function currentCreatureCoats(){return activeTourSnapshot||!winterKit?{}:winterKit.wornCoats(creatureCoats,currentCreatureAffinities(),currentWinter());}
function cycleCreatureCoat(sp=species){if(activeTourSnapshot||!winterKit)return;const a=currentCreatureAffinities()[sp];const r=winterKit.cycleCoat(creatureCoats,sp,a?.level,currentWinter(),a?.coat);creatureCoats=r.coats;persistPrefs();audio.play('rotate');draw();message(r.text);}
function currentAffinitySummary(){return evaluateCreatureAffinity(activeTourSnapshot?activeTourSnapshot.state:state);}
function currentCreatureAffinities(){const s=currentAffinitySummary();return Object.fromEntries(s.entries.map(e=>[e.species,{level:e.level,title:e.title,badge:e.badge,hearts:e.hearts,xp:e.xp,coat:moodOf(e.species)?.coat||0}]));}
// 25.0 S4: the server's mood view of one creature (garden-mood-core), null offline or while touring.
// Creatures on their «Thả rông» hour: species → {until, now, hide}; see garden-roam.mjs.
const roamHides={};
function roamRender(){
 const all=!activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.mood?.creatures:null,now=Date.now()+serverOffset,out=new Map();
 for(const [sp,m] of Object.entries(all||{})){if(!m.roamUntil||E.CREATURE[sp]?.habitat)continue;
  const hiding=roamPhase(m.roamUntil,now)==='hide'&&loadWeekKit();
  out.set(sp,{until:m.roamUntil,now,...(hiding?{hide:(map,stage,st,decorations,index)=>{const key=JSON.stringify([m.roamUntil,stage?.id,st.plots?.length,st.layout,decorations?.placements,decorations?.positions]);
   if(roamHides[sp]?.key!==key){const taken=currentWeek()?.spot,spot=(Math.floor(m.roamUntil/864e5)+index*5)%12;
    roamHides[sp]={key,at:weekKit.hiddenSpot(spot===taken?(spot+1)%12:spot,stage,(c,r)=>decorSpotProblem(c,r,{map,stage,state:st,decorations,itemId:'week_hidden',footprint:[1,1]}))};}
   return roamHides[sp].at;}}:{})});}
 return out.size?out:null;}
/** A tap on a creature whose hour is over brings it home (server tendCreature 'roam'); true when the tap is used up. */
async function roamHome(sp){const until=moodOf(sp)?.roamUntil;if(!until||Date.now()+serverOffset<until)return false;
 const r=await serverClaim({action:'tendCreature',species:sp,kind:'roam'},'care');
 if(r.ok&&r.receipt?.tend){const {tendText}=await import('./garden-mood-ui.mjs?v=27.1.34');message(tendText(r.receipt.tend,s=>E.CREATURE[s]?.label||s));petControls?.refresh();draw();}return true;}
function moodOf(sp){return connected&&walletReady&&!activeTourSnapshot?wallet.snapshot?.mood?.creatures?.[sp]||null:null;}
function getAchievementExtra(){const prog=loadTourProgress();const evState=loadEventState();return {decorations:wallet?.snapshot?.garden?.decorations,helpedGardensCount:prog.helpedIds.length,eventPoints:evState.points};}
function currentKeeperTitle(){const summary=evaluateAchievements(state,getAchievementExtra());return summary.activeTitle;}
function setDefaultDecorVisibility(id,visible){return changeDefaultDecorationVisibility({map,iso,getState:()=>state,getStage:()=>renderer?.growthStage?.(),getDecorations:currentDecorations,assetOf:id=>decorAssets.get(id),run,notify:message},id,visible);}
function rotateEarnedDecoration(id){if(activeTourSnapshot)return;const cur=(earnedDecorRotations[id]||state?.decorationRotations?.[id])==='right'?'right':'default';const next=cur==='right'?'default':'right';earnedDecorRotations={...(state?.decorationRotations||{}),...earnedDecorRotations,[id]:next};if(state)state.decorationRotations=earnedDecorRotations;persistPrefs();audio.play('rotate');recordFestivalAction('rotate');freeTap('rotate');wizard?.recordQuestAction?.('rotate');syncHudV20Buttons();draw();const entry=DB.decorations.find(d=>d.id===id);message(`Đã xoay ${entry?.label||id} sang ${next==='right'?'Góc nhìn qua phải ↗':'Góc hiện tại ↖'}.`);}
function rotateCreatureFacing(speciesId=species){if(activeTourSnapshot)return;const cur=currentCreatureFacings()[speciesId]==='right'?'right':'default';const next=cur==='right'?'default':'right';creatureFacings={...currentCreatureFacings(),[speciesId]:next};if(state)state.creatureFacings=creatureFacings;persistPrefs();audio.play('rotate');recordFestivalAction('rotate');freeTap('rotate');wizard?.recordQuestAction?.('rotate');syncHudV20Buttons();draw();const entry=CREATURE[speciesId];message(`Đã đổi hướng ${entry?.label||speciesId} sang ${next==='right'?'Góc nhìn qua phải ↗':'Góc chuẩn ↖'}.`);}
function setAtmosphere(mode){atmosphereMode=atmosphereConfig(mode).id;persistPrefs();audio.play('owl');syncHudV20Buttons();draw();return atmosphereMode;}
function setWeather(mode){const next=weatherConfig(mode).id;if(next!==weatherMode){weatherMode=next;if(next==='snow'&&!winterKit)loadWinterKit();persistPrefs();audio.play('owl');recordOwlQuestAction('weatherChange',1);syncHudV20Buttons();draw();}return weatherMode;}
function cycleAtmosphere(){return setAtmosphere(nextAtmosphereMode(atmosphereMode));}
function cycleWeather(){return setWeather(nextWeatherMode(weatherMode));}
// One festival at a time, picked by the calendar (core-design.md): the theme below only dresses the scene,
// so it earns no festival points and sends no freeAction, with or without a wallet.
function setEventScene(mode){eventMode=eventConfig(mode).id;const evState=loadEventState();evState.activeEventId=eventMode;saveEventState(evState);persistPrefs();syncHudV20Buttons();draw();return eventMode;}
function applyEventTheme(cfg){const target=eventConfig(cfg?.id||eventMode);eventMode=target.id;atmosphereMode=target.recommendedAtmosphere||'night';weatherMode=target.recommendedWeather||'autumn';if(weatherMode==='snow'&&!winterKit)loadWinterKit();const evState=loadEventState();evState.activeEventId=target.id;saveEventState(evState);persistPrefs();audio.play('owl');syncHudV20Buttons();draw();message('Đã đổi cảnh lễ hội.');return {eventMode,atmosphereMode,weatherMode};}
function toggleAudio(){const on=audio.toggle();persistPrefs();syncHudV20Buttons();if(on)audio.play('care');message(on?'🔊 Đã bật âm thanh khu vườn.':'🔇 Đã tắt âm thanh khu vườn.');return on;}
const logical=()=>E.nowFor(state,Date.now()),chosen=()=>E.lineCells(direction,line),sowCells=()=>{const p=state.plots[selectedPlot],t=logical();return sowCount===3?[...chosen()]:chosen().filter(i=>!p.slots[i]&&!(p.cooldowns[i]>t)).slice(0,sowCount);},owned=id=>state.creatures.find(e=>e.species===id);
const labels=Object.fromEntries(DB.crops.map(c=>[c.id,c.label]));Object.assign(labels,{insects:'Côn trùng',fish:'Cá nhỏ',goldfish:'Cá vàng',apple:'Táo',pear:'Lê',plum:'Mận',elf_hat:'Nón len gia tinh',elf_sock:'Vớ len gia tinh'});DB.animals.forEach(a=>{labels[a.feed]='Khẩu phần '+a.label;labels['produce_'+a.id]=a.produce;});
function message(text,refusal=null,action=null){const prefix=/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u.exec(String(text??''))?.[0];if(prefix){refusal??={px:prefix.includes('💧')?'water':prefix.includes('🦉')?'owl':prefix.includes('🎁')?'chest':prefix.includes('🔥')?'care':'check'};text=String(text).slice(prefix.length);}playtest.track('toast',{text:String(text||'')});const t=$('toast');const iconNode=refusal?el('span',{class:'toast-badge','aria-hidden':'true'},[refusalIcon(refusal)]):null;const copyNode=el('span',{class:'toast-text',text:String(text??'')});t.replaceChildren(...(iconNode?[iconNode]:[]),copyNode,...(action?[toastAction(action)]:[]));t.classList.toggle('has-action',Boolean(action));t.classList.toggle('has-icon',Boolean(iconNode));if(refusal?.reason)t.dataset.reason=refusal.reason;else delete t.dataset.reason;toastHost();t.classList.add('visible');placeToast();clearTimeout(toastTimer);toastTimer=setTimeout(()=>{const box=$('toast');box.classList.remove('visible');if(box.matches?.(':popover-open'))try{box.hidePopover();}catch{}},5000);}
// A panel whose code did not load (weak network): the tap did nothing (phiếu #97: the rooster goal, then «Bậc trách nhiệm»).
// Safari keeps a failed load until the page reloads, so the toast offers that. An opener asks need(load…Kit()); drawing does not.
function weakNet(){message('Mạng yếu nên bảng này chưa mở được.',null,{label:'Tải lại',run:()=>location.reload()});}
function need(kit){if(!kit)weakNet();return kit;}
addEventListener('unhandledrejection',e=>{if(/\bimport(ed|ing)\b/i.test(e.reason?.message||''))weakNet();});
const hpvnBridge=createHpvnBridge({getState:()=>state,getStage:()=>renderer?.growthStage?.(),getAtmosphere:()=>atmosphereConfig(atmosphereMode),getWeather:()=>weatherConfig(weatherMode),getEvent:()=>eventConfig(eventMode),getKeeperTitle:()=>currentKeeperTitle().badge,onSetAtmosphere:m=>{atmosphereMode=atmosphereConfig(m).id;persistPrefs();syncHudV20Buttons();draw();},onSetWeather:m=>{weatherMode=weatherConfig(m).id;if(weatherMode==='snow'&&!winterKit)loadWinterKit();persistPrefs();syncHudV20Buttons();draw();},onSetEvent:m=>{setEventScene(m);},onStartTour:id=>startTour(id),onStopTour:()=>stopTour(),notify:message});
// Audit J (owner 05/11/2026): a free tap counts once the thing happened. ponytail: the server cannot see these three; a forged request still counts.
function countTap(kind){recordFestivalAction(kind);freeTap(kind);recordOwlQuestAction(kind,1);syncHudV20Buttons();}
// «Khoe vườn» (owner 09/11/2026): the postcard goes as a tiny WebP (640 px, q 0.55) instead of the long line.
// iOS canvases cannot write WebP: the PNG they give is turned into WebP by Floo's upload.
async function postcardWebp(card){if(!card?.getContext)return null;const w=640,c=document.createElement('canvas');c.width=w;c.height=Math.round(card.height*w/card.width);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(card,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r(b),'image/webp',0.55));}
function shareToFloo(card){audio.play('owl');return (hpvnNonce?postcardWebp(card).catch(()=>null):Promise.resolve(null)).then(image=>hpvnBridge.shareGardenToFloo({state,stage:renderer?.growthStage?.(),atmosphere:atmosphereConfig(atmosphereMode),weather:weatherConfig(weatherMode),event:eventConfig(eventMode),keeperTitle:currentKeeperTitle().badge,totalAffinity:currentAffinitySummary().totalAffinityLevels,sendToFloo:wallet?.host?text=>{if(flooDocked){panels.close();setMode(null);}return wallet.host('floo-share',image?{text:'',image}:{text});}:null,image})).then(r=>{if(r?.floo||r?.copied)countTap('shareFloo');return r;});}
let customPostcardShot=null;
const customNameKey=()=>`hagrid.garden.customName:${wallet?.snapshot?.profile?.username||session}`;
function readLocalGardenName(){try{return cleanGardenName(gardenStorage.getItem(customNameKey())||'');}catch{return '';}}
function writeLocalGardenName(name){try{if(name)gardenStorage.setItem(customNameKey(),name);else gardenStorage.removeItem(customNameKey());}catch{}}
function getOwnGardenName(){const sv=connected&&walletReady&&typeof wallet?.snapshot?.gardenName==='string'?cleanGardenName(wallet.snapshot.gardenName):'';return sv||readLocalGardenName();}
function activeGardenName(){return activeTourSnapshot?(activeTourSnapshot.tour?.gardenName||''):getOwnGardenName();}
function syncGardenTitleReadout(){const stage=renderer?.growthStage?.();const nm=activeGardenName();if($('gardenStageName'))$('gardenStageName').textContent=nm||stage?.name||'Khu Vườn Hagrid';}
async function saveCustomGardenName(nextRaw){
 const clean=cleanGardenName(nextRaw);
 const doneText=clean?`Đã đặt tên khu vườn: «${clean}».`:'Đã đưa tên khu vườn về mặc định.';
 if(connected&&walletReady){
  if(busy)throw Error('Đang xử lý thao tác khác, thử lại sau giây lát.');
  busy=true;
  try{
   const before=state;
   await wallet.act({action:'renameGarden',name:clean});
   writeLocalGardenName(clean);
   acceptWallet(before,'',false);
   syncGardenTitleReadout();
   panels?.invalidatePostcard?.();
   panels?.refresh?.();
   message(doneText);
   return true;
  }catch(e){
   if(e?.reason==='unknown-action'||/không được hỗ trợ/i.test(String(e?.message||''))){
    writeLocalGardenName(clean);
    syncGardenTitleReadout();
    panels?.invalidatePostcard?.();
    panels?.refresh?.();
    message(clean?`Đã đặt tên «${clean}» (xem trước trên máy này · sẽ lưu máy chủ sau khi phát hành API mới).`:'Đã đưa tên khu vườn về mặc định trên máy này.');
    return true;
   }
   throw e;
  }finally{busy=false;}
 }
 writeLocalGardenName(clean);
 syncGardenTitleReadout();
 panels?.invalidatePostcard?.();
 panels?.refresh?.();
 message(doneText);
 return true;
}
function openRenameGarden(){
 if(activeTourSnapshot){message('Chỉ đặt tên được cho khu vườn của chính mình.');return;}
 openGardenRenameDialog({currentName:getOwnGardenName(),stageName:renderer?.growthStage?.()?.name||'Khu Vườn Hagrid',onSave:saveCustomGardenName});
}
function postcardPresets(){
 const stage=renderer?.growthStage?.();
 const hut=map.objects?.find(o=>o.id==='hut');
 const list=[{label:'Toàn cảnh',move:()=>camera?.overview()}];
 if(hut)list.push({label:'Lều Hagrid',move:()=>{const [x,y]=iso(hut.col,hut.row);camera?.centerAt(x,y-20,1.25);}});
 list.push({label:'Thửa cây',move:()=>camera?.focusPlot(selectedPlot)});
 if((state?.level||1)>=30)list.push({label:'Vườn Bí',move:()=>focusPumpkinYard()});
 if(stage?.pond)list.push({label:'Bờ hồ',move:()=>{const [x,y]=iso(14,15.5);camera?.centerAt(x,y-20,1.15);}});
 return list;
}
async function capturePostcardRect(rect){
 const {captureView,centeredFrame}=contestKit||await import('./garden-contest.mjs?v=27.1.34');
 draw();
 const vp=$('cameraViewport'),world=$('world');
 if(!vp||!world)return null;
 let frame=rect;
 if(!frame){
  const vr=vp.getBoundingClientRect(),f=centeredFrame(vr.width,vr.height,POSTCARD_VIEW_RATIO);
  frame={...f,left:vr.left+f.left,top:vr.top+f.top};
 }
 return captureView(vp,world,frame);
}
async function pickPostcardAngle(){
 panels?.close?.();
 const rect=await framePostcardView({
  presets:postcardPresets(),
  onJump:move=>camera?.glide?.(move,420),
  onZoom:factor=>camera?.zoom?.(factor),
 });
 if(rect){
  try{
   const shot=await capturePostcardRect(rect);
   if(shot){
    customPostcardShot={canvas:shot,label:'Góc tự chọn trên vườn'};
    audio.play('owl');
    message('Đã chụp góc vườn yêu thích! Bấm «Khoe lên Mạng Floo» hoặc «Lưu ảnh PNG».');
   }
  }catch{message('Không chụp được góc vừa chọn; thử lại nhé.');}
 }
 panels?.invalidatePostcard?.();
 panels?.show?.('postcard');
}
async function snapCurrentPostcardAngle(){
 try{
  const shot=await capturePostcardRect(null);
  if(!shot)return null;
  customPostcardShot={canvas:shot,label:'Góc camera hiện tại'};
  audio.play('owl');
  return customPostcardShot;
 }catch{message('Không chụp được góc hiện tại; thử lại nhé.');return null;}
}
function resetPostcardAngle(){customPostcardShot=null;}
function openPostcard(){return panels?.show('postcard');}
// Called when the Bưu thiếp tab of Hồ sơ opens; null until the scene is drawn.
function postcardOptions(){if(!loaded)return null;audio.play('owl');draw();return {onSaved:()=>countTap('postcard'),canvas:$('world'),shotCanvas:customPostcardShot?.canvas||null,shotLabel:customPostcardShot?.label||'',state:{...(activeTourSnapshot?.state||state),decorations:currentDecorations()||state.decorations},stage:renderer?.growthStage?.(),atmosphere:atmosphereConfig(activeTourSnapshot?.atmosphereMode||atmosphereMode),weather:weatherConfig(activeTourSnapshot?.weatherMode||weatherMode),event:eventConfig(activeTourSnapshot?.eventMode||eventMode),playerName:activeTourSnapshot?activeTourSnapshot.tour.ownerName:($('playerName')?.textContent||'Người làm vườn'),gardenName:activeGardenName(),keeperTitle:activeTourSnapshot?activeTourSnapshot.tour.keeperTitle:currentKeeperTitle().badge,totalAffinity:currentAffinitySummary().totalAffinityLevels,onPickAngle:pickPostcardAngle,onSnapCurrent:snapCurrentPostcardAngle,onResetAngle:resetPostcardAngle,onRenameGarden:activeTourSnapshot?null:openRenameGarden,onShareFloo:shareToFloo,notify:message};}
function toastAction({label,run}){const b=document.createElement('button');b.type='button';b.className='toast-action';b.textContent=label;b.onclick=()=>{const box=$('toast');box.classList.remove('visible');if(box.matches?.(':popover-open'))try{box.hidePopover();}catch{}run();};return b;}
// One confirmed decoration change (place, move, turn, stash) can be undone once from its toast.
function offerDecorUndo(prior,itemId,text){const undo=decorUndoFields(prior,currentDecorations(),itemId);message(text,null,undo&&{label:'Hoàn tác',run:()=>undoDecor(undo)});}
async function undoDecor(fields){if(busy)return;busy=true;try{const before=state;localDecorRotations[fields.itemId]=fields.facing;persistPrefs();await wallet.act({action:'placeDecoration',...fields});acceptWallet(before,'Đã hoàn tác đồ trang trí.',false);draw();}catch(e){showRefusal(e);}finally{busy=false;}}
// «Cất hết» (owner 18/11/2026, level 130): every placed decoration back to the store in one server action; the toast's
// «Hoàn tác» sends the old layout back (`restore`), refused once anything was placed since.
async function storeAllDecor(restore){if(!connected||!walletReady||busy||activeTourSnapshot)return;busy=true;const old=structuredClone(wallet.snapshot.garden.decorations),before=state;try{await wallet.act({action:'storeAllDecorations',...(restore?{restore}:{})});acceptWallet(before,'',false);draw();if(restore){message('Đã bày lại như cũ.');return;}const hid=new Set(old.hiddenDefaults||[]),back={placements:old.placements,...(old.positions?{positions:old.positions}:{}),shown:(wallet.snapshot.garden.decorations.hiddenDefaults||[]).filter(id=>!hid.has(id))};message('Đã cất hết đồ trang trí vào kho.',null,{label:'Hoàn tác',run:()=>storeAllDecor(back)});}catch(e){showRefusal(e);}finally{busy=false;panels?.refresh();}}
function refusalIcon(r){const n=r.item?icon(items,r.item,3,20):pixelIcon(r.px||'more',1);n.classList.add('toast-icon');return n;}
// Server refusals, icon first: which crop is missing, how many Galleons short (ui-utils serverRefusal).
// «Nhờ bác» on (owner 20/11/2026: tapped by mistake, every order refused): the refusal carries «Về vườn».
function showRefusal(e){const r=serverRefusal(e,{labels,modelText:code=>errorMessages[code]});message(r.text,r,r.reason==='garden-on-leave'?{label:'Về vườn',run:comeHome}:null);}
async function comeHome(){const res=await serverClaim({action:'duty',kind:'leave',days:0},null);if(res.ok)message('🏡 Con về vườn rồi, làm tiếp nhé.');}
function syncDaily(){const s=wallet?.snapshot;if(!s)return;if(SERVER_OWNS.daily&&s.daily){useServerDaily(s.daily);useServerFestival(s);}if(SERVER_OWNS.bonding&&s.bonding)useServerBonding(s);if(SERVER_OWNS.achievements&&s.achievements)useServerAchievements(s.achievements);}
// Free taps count on the server (caps, festival points); local play counts them in recordFestivalAction.
function freeTap(kind,extra={}){if(!SERVER_OWNS.daily||!walletReady)return Promise.resolve(null);return wallet.free(kind,extra).then(snap=>{syncDaily();syncHudV20Buttons();wizard?.refresh?.();missions?.sync?.();refresh();return snap;}).catch(e=>{if(extra.species)showRefusal(e);return null;});}
// Owl quest, chest and festival claims: one server command each; `busy` drops a double tap and the
// client keeps the requestId of a lost response, so neither can claim twice.
async function serverClaim(command,sound='levelUp'){
 if(!walletReady||busy){message('Đang chờ thao tác trước xong, chạm lại sau giây lát.');return {ok:false,reason:'BUSY'};}
 busy=true;
 try{const before=state;const snap=await wallet.act(command);syncClock();acceptWallet(before,'');guideEvent(command.action);if(sound)audio.play(sound);return {ok:true,reward:snap.receipt?.reward||{},receipt:snap.receipt};}
 catch(e){if(e.definitive){try{await wallet.read();acceptWallet(state,'',false);}catch{}}showRefusal(e);return {ok:false,reason:e.reason||'SERVER_ERROR'};}
 finally{busy=false;}
}
function grantOwlReward(reward){
 const supplies=currentSupplies();
 applyGardenReward(state.inventory,supplies,reward);
 if(!connected)gardenStorage.setItem('supplies',JSON.stringify(supplies));
 if(reward.eventPoints)recordFestivalAction('dailyChest',reward.eventPoints);
}

function startTour(tourId='tour_sprout'){
 flooBurst();
 activeTourSnapshot=buildHonorGardenSnapshot(tourId,E,Date.now());
 audio.play('owl');
 recordFestivalAction('startTour');
 freeTap('startTour');
 recordOwlQuestAction('startTour',1);
 syncTourBanner();
 syncHudV20Buttons();
 camera?.overview();
 draw();
 message(`🧭 Đang tham quan: ${activeTourSnapshot.tour.title} của ${activeTourSnapshot.tour.ownerName}!`);
 return activeTourSnapshot.tour.id;
}
// A member's garden (server visitHagridGarden): drawn in the tour mode, read only.
// `queue` (the panel's list, helpable first) lets the banner's ‹ › walk garden after garden (owner 01/11/2026).
let visitQueue=[];
// Floo travel between gardens: a green flame burst over the view (CSS, off with reduced motion).
const flooFlash=el('div',{id:'flooFlash',class:'floo-flash','aria-hidden':'true'});
$('gameShell')?.append(flooFlash);
function flooBurst(){flooFlash.classList.remove('go');void flooFlash.offsetWidth;flooFlash.classList.add('go');}
async function startVisit(hostUid,queue=null){
 if(!walletReady||busy)return;if(queue)visitQueue=queue;busy=true;flooBurst();
 try{const res=await wallet.visit({hostUid});activeTourSnapshot=buildVisitSnapshot(res.visit);activeTourSnapshot.helpsLeft=res.helpsLeft;}catch(e){showRefusal(e);return;}finally{busy=false;}
 audio.play('owl');syncXmas();syncTourBanner();syncHudV20Buttons();camera?.overview();draw();
 // 25.0 S4: creatures that learned tricks perform for the visitor; the toast only counts them (owner 21/11/2026: the
 // full list of every trick was too long to read).
 const f=activeTourSnapshot.visit.fire,shows=f?[]:Object.keys(activeTourSnapshot.visit.tricks||{});
 for(const sp of shows)renderer?.animate('care',{species:sp});
 message(f?`🔥 Vườn của ${activeTourSnapshot.tour.ownerName} đang chìm trong biển lửa.`:`🧭 Đang thăm vườn của ${activeTourSnapshot.tour.ownerName}${shows.length?` · ${shows.length} sinh vật biểu diễn chào con`:''}.`);
}
function moveVisit(dir){const t=activeTourSnapshot?.tour;const next=t&&nextVisit(visitQueue,t.uid,dir);if(next)startVisit(next.uid);}
async function helpVisit(){
 const t=activeTourSnapshot?.tour;if(!t?.member||busy)return;busy=true;
 try{const res=await wallet.visit({hostUid:t.uid,help:true});const left=res.helpsLeft;activeTourSnapshot=buildVisitSnapshot(res.visit);activeTourSnapshot.helpsLeft=left;
  // Water every plot that has a crop growing, then fly on to the next garden that can still be helped.
  (activeTourSnapshot.state?.plots||[]).forEach((plot,i)=>{const cells=(plot?.slots||[]).map((x,c)=>x?c:-1).filter(c=>c>=0);if(cells.length)renderer?.animate?.('water',{plot:i,cells});});
  await wallet.read();acceptWallet(state,'',false);
  const row=visitQueue.find(v=>v.uid===t.uid);if(row)row.helped=true;
  const next=left>0?nextVisit(visitQueue,t.uid,1):null,onward=next&&!next.helped&&next.growing>0;
  message(`🤝 Đã chăm giúp ${t.ownerName} · ${res.reward.label}${onward?` · bay sang vườn ${next.username||'kế tiếp'}…`:left>0?'':' · hết lượt hôm nay'}`);
  if(onward)setTimeout(()=>{if(activeTourSnapshot?.tour?.uid===t.uid)startVisit(next.uid);},1700);}
 catch(e){showRefusal(e);}finally{busy=false;syncTourBanner();draw();}
}
// ♥ and «Sổ lưu bút» on a member's garden (owner 21/11/2026): the reply's visit replaces the one on screen.
function adoptVisit(res){if(activeTourSnapshot?.tour?.uid===res?.visit?.uid)activeTourSnapshot.visit=res.visit;syncTourBanner();}
async function likeVisit(){
 const t=activeTourSnapshot?.tour;if(!t?.member||busy)return;busy=true;
 try{adoptVisit(await wallet.visit({hostUid:t.uid,like:true}));audio.play('care');message(`♥ Đã thả tim vườn của ${t.ownerName}`);}catch(e){showRefusal(e);}finally{busy=false;}
}
function guestbookVisit(){
 const t=activeTourSnapshot?.tour;if(!t?.member)return;
 openGuestbook({visit:activeTourSnapshot.visit,send:async text=>{const res=await wallet.visit({hostUid:t.uid,note:text});adoptVisit(res);audio.play('owl');return res.visit;}});
}
function openMail(){
 guideEvent('panel:mail');openMailbox({call:d=>wallet.visit(d),onVisit:state.level>=10?uid=>startVisit(uid):null,onRead:()=>{if(wallet?.snapshot)wallet.snapshot.mailUnread=0;},
  giftLabel:id=>giftLabel(id,labels),onGift:state.level>=GIFT_LEVEL?(uid,name)=>giftTo(uid,name):null,
  onClaimed:async()=>{audio.play('owl');await wallet.read();acceptWallet(state,'',false);syncHudV20Buttons();draw();}});
}
// «Tặng đồ» (owner 21/11/2026): the server takes the item from Kho at once; the friend gets it with «Nhận» in Hòm thư cú.
function giftTo(uid,name='Thành viên'){
 if(!walletReady)return;
 openGiftSheet({toName:name,choices:giftChoices(state.inventory,currentSupplies().seeds),items,labels,send:async({item,qty,note})=>{
  const res=await wallet.visit({hostUid:uid,gift:{item,qty},...(note?{note}:{})});adoptVisit(res);
  await wallet.read();acceptWallet(state,'',false);audio.play('owl');syncHudV20Buttons();draw();
  message(`🦉 Đã gửi ${num(qty)} ${giftLabel(item,labels)} cho ${name}`);guideEvent('gift');}});
}
// «Cú nhờ việc» (Section 3, 22/11/2026): the «Nhờ giúp» tab and «Giúp» on the visit card; items go by the Tặng đồ owl.
const askLabel=id=>giftLabel(id,labels);
function askTab(res,reload){return renderAskTab(res,{items,label:askLabel,have:id=>state.inventory?.[id]||0,guide:openAskGuide,
 post:()=>openAskSheet({choices:askChoices(state.inventory,DB.crops.filter(c=>c.level<=state.level).map(c=>c.id),wallet.snapshot?.orders),items,label:askLabel,max:res?.askRules?.qtyMax,orders:wallet.snapshot?.orders,
  send:async ask=>{await wallet.visit({ask});audio.play('owl');guideEvent('ask');reload();}}),
 help:(row,ask)=>helpAsk(row.uid,row.username||'Thành viên',ask,reload)});}
function helpAsk(uid,name,ask,after){
 if(!walletReady)return;
 openHelpSheet({name,ask,have:state.inventory?.[ask.item]||0,items,label:askLabel,send:async qty=>{
  const res=await wallet.visit({hostUid:uid,askId:ask.id,qty});adoptVisit(res);
  await wallet.read();acceptWallet(state,'',false);audio.play('owl');syncHudV20Buttons();draw();
  message(helpToast(res.help,name,askLabel));guideEvent('ask');after?.();}});
}
// Thương hội (owner 21/11/2026): the reply of a post, accept or cancel is the new snapshot, adopted like any wallet write.
function openTrade(){import('./garden-trade-ui.mjs?v=27.1.34').then(m=>{if(document.querySelector('.trade-sheet[open]'))return;m.openTradeHall({client:wallet,snapshot:()=>wallet.snapshot,items,labels,onChanged:()=>{acceptWallet(state,'',false);audio.play('buy');}});guideEvent('panel:trade');}).catch(()=>message('Chưa mở được Thương hội. Con thử lại sau giây lát.'));}
function stopTour(){
 if(!activeTourSnapshot||activeTourSnapshot.tour.contest)return;
 flooBurst();
 activeTourSnapshot=null;visitQueue=[];customPostcardShot=null;
 audio.play('care');
 syncTourBanner();
 syncGardenTitleReadout();
 camera?.overview();
 refresh();
 message('🏡 Đã trở về khu vườn của con.');
}
async function helpTour(tourId=activeTourSnapshot?.tour?.id||'tour_sprout'){
 const res=await receiveReward(()=>{const result=helpHonorGarden(tourId,{onReward:grantOwlReward});if(result.ok){recordFestivalAction('helpTour');recordOwlQuestAction('helpTour',1);}return result;});
 if(res.ok){
  renderer?.animate?.('care',{plot:0,cells:[0,1,2]});
  syncTourBanner();
  syncKeeperTitleBadge();
  syncHudV20Buttons();
  message(`🤝 Đã phụ chăm sóc vườn của ${res.tour.ownerName}! Nhận ${res.reward.label}.`);
 }else if(res.alreadyHelped){
  message(`Con đã phụ chăm sóc vườn của ${res.tour.ownerName} hôm nay rồi.`);
 }
 return res;
}
function handleSelectTitle(achId){
 const res=selectKeeperTitle(achId,{state,extra:getAchievementExtra()});
 if(res.ok){audio.play('levelUp');syncKeeperTitleBadge();message(`🎖 Đã đeo danh hiệu [${res.title.badge}]!`);}
 return res;
}
async function handleClaimAchievement(achId){
 if(SERVER_OWNS.achievements){const ach=evaluateAchievements(state).items.find(i=>i.id===achId);const res=await serverClaim({action:'claimAchievement',achievementId:achId});if(res.ok){syncKeeperTitleBadge();message(`🎁 Đã nhận thưởng thành tựu [${ach?.badge||achId}]: ${res.reward.label}!`);}return {...res,achievement:ach};}
 const res=await receiveReward(()=>claimAchievementReward(achId,{state,extra:getAchievementExtra(),onReward:grantOwlReward}));
 if(res.ok){syncKeeperTitleBadge();message(`🎁 Đã nhận thưởng thành tựu [${res.achievement.badge}]: ${res.reward.label}!`);}
 return res;
}
async function handleClaimEventMilestone(mId){
 const res=SERVER_OWNS.daily?await serverClaim({action:'claimFestival',milestoneKey:mId}):await receiveReward(()=>claimEventMilestone(mId,{onGrantReward:grantOwlReward}));
 if(res.ok){syncHudV20Buttons();message(`🎃 Đã nhận mốc lễ hội [${festivalMilestone(mId)?.title||mId}]: ${res.reward.label}!`);
  // The secret present carries Hagrid's letter: sealed envelope, then the parchment.
  const letter=res.reward.letter;if(letter){showHagridLetter({greeting:letter.greeting,mode:'gift',letter});}}
 return res;
}
async function handleClaimDailyQuest(qId){
 if(SERVER_OWNS.daily){const quest=allDailyTasks(loadOwlQuests()).find(q=>q.id===qId);const res=await serverClaim({action:'claimQuest',questId:qId});if(res.ok){syncHudV20Buttons();wizard?.refresh?.();message(`🦉 Đã nhận thưởng nhiệm vụ [${quest?.title||qId}]: ${res.reward.label}!`);}return {...res,quest};}
 const res=await receiveReward(()=>{const result=claimOwlQuest(qId,{onGrantReward:grantOwlReward});if(result.ok)recordFestivalAction('questClaim');return result;});
 if(res.ok){syncHudV20Buttons();wizard?.refresh?.();message(`🦉 Đã nhận thưởng nhiệm vụ [${res.quest.title}]: ${res.reward.label}!`);}
 return res;
}
async function handleClaimBonusChest(){
 const res=await serverClaim({action:'claimChest',chest:'bonus'});
 if(res.ok){syncHudV20Buttons();wizard?.refresh?.();message(`🎁 Đã mở Rương Bác Hagrid: ${res.reward.label}!`);}
 return res;
}
async function handleClaimGrandChest(){
 if(SERVER_OWNS.daily){const res=await serverClaim({action:'claimChest'});if(res.ok){syncHudV20Buttons();wizard?.refresh?.();message(`🎁 Đã mở Rương Cú Vàng Hàng Ngày: ${res.reward.label}!`);}return res;}
 const res=await receiveReward(()=>claimDailyGrandChest({onGrantReward:grantOwlReward}));
 if(res.ok){syncHudV20Buttons();wizard?.refresh?.();message(`🎁 Đã mở Rương Cú Vàng Hàng Ngày: ${res.reward.label}!`);}
 return res;
}
function handlePetCreature(speciesId=species){
 if(activeTourSnapshot||!state.creatures.some(cr=>cr.species===speciesId))return {ok:false,reason:'NOT_ADOPTED'};
 audio.play('care');
 guideEvent('pet');
 // With a wallet the pet names its creature, so the server counts bonding (3 per creature a day) and the free tap together.
 if(SERVER_OWNS.bonding){renderer?.animate('care',{species:speciesId});return freeTap('pet',{species:speciesId}).then(snap=>{if(snap?.receipt?.mealSped)acceptWallet(state,'',false);const b=snap?.receipt?.bonding?.[0];if(!b)return null;const card=snap.bonding?.creatures?.find(c=>c.species===speciesId),name=CREATURE[speciesId]?.label||speciesId;if(b.capped)message(`🤚 ${name} đã đủ vuốt ve hôm nay.`);else if(b.leveledUp){audio.play('levelUp');message(`💖 ${name} đã lên cấp gắn kết ${card?.badge||'Cấp '+b.level} (${card?.title||''})! Mở Chăm bé để nhận quà.`);}else message(`🤚 Đã vuốt ve ${name} · Điểm gắn kết +${b.gain} (${card?.badge||'Cấp '+b.level}).`);draw();panels?.refresh();return b;});}
 const affRes=recordCreatureAffinity(speciesId,'pet',gardenStorage,state);
 recordFestivalAction('pet');
 freeTap('pet');
 wizard?.recordQuestAction?.('pet');
 renderer?.animate('care',{species:speciesId});
 syncHudV20Buttons();
 draw();
 const labelName=CREATURE[speciesId]?.label||speciesId;
 if(affRes?.capped){
  message(`🤚 ${labelName} đã đủ vuốt ve hôm nay.`);
 }else if(affRes?.leveledUp){
  audio.play('levelUp');
  message(`💖 ${labelName} đã lên cấp gắn kết ${affRes.info.badge} (${affRes.info.title})! Mở Chăm bé để nhận quà.`);
 }else{
  message(`🤚 Đã vuốt ve ${labelName} · Điểm gắn kết +${affRes?.gain||12} (${affRes?.info?.badge||'🌱 Cấp 1'}).`);
 }
 return affRes;
}
// «Vuốt cả đàn»: every petting left today in one server call (freeAction pet, herd).
async function handlePetHerd(){
 if(activeTourSnapshot||!state.creatures.length)return;
 audio.play('care');guideEvent('pet');renderer?.animate('care',{});
 if(!SERVER_OWNS.bonding){for(const e of currentAffinitySummary().entries)for(let i=e.petsLeftToday;i>0;i--)recordCreatureAffinity(e.species,'pet',gardenStorage,state);draw();return;}
 const snap=await freeTap('pet',{herd:true}),bonds=snap?.receipt?.bonding;
 if(!bonds)return;
 if(snap.receipt.mealSped)acceptWallet(state,'',false);
 const up=bonds.filter(b=>b.leveledUp).length;
 if(up)audio.play('levelUp');
 message(`💖 Đã vuốt ve ${bonds.length} con${up?` · ${up} con lên cấp gắn kết`:''}.`);
}
async function handleClaimAffinityGift(giftId){
 if(giftId==='all'){const res=await serverClaim({action:'claimBondGift',giftId});if(res.ok){syncHudV20Buttons();draw();message(`💝 Đã nhận ${res.receipt.gifts} phần quà gắn kết.`);}return res;}
 if(SERVER_OWNS.bonding){const [sp,lv]=String(giftId).split(':lv');const res=await serverClaim({action:'claimBondGift',giftId});if(res.ok){syncHudV20Buttons();draw();message(`💝 Đã nhận quà gắn kết Cấp ${lv} từ ${CREATURE[sp]?.label||sp}: ${res.reward.label}!`);}return {...res,gift:{giftId,species:sp,level:Number(lv)}};}
 const res=await receiveReward(()=>claimAffinityGift(giftId,{gameState:state,onGrantReward:grantOwlReward}));
 if(res.ok){syncHudV20Buttons();draw();const spName=CREATURE[res.gift.species]?.label||res.gift.species;message(`💝 Đã nhận quà gắn kết Cấp ${res.gift.level} từ ${spName}: ${res.reward.label}!`);}
 return res;
}
const tourBanner=el('section',{id:'tourBanner',class:'tour-banner',hidden:true});
$('gameShell')?.append(tourBanner);
// Phones: the visit card sits at the bottom, one row when collapsed; it carries Floo while the shell docks it.
let visitCollapsed=false,flooDocked=false,flooOpen=false;
// Full-screen Floo leaves only the dock on screen. A window opening by itself (a letter, a level-up) would cover it and lock Floo open: it waits here.
const afterFloo=[];
const toggleVisitCard=()=>{visitCollapsed=!visitCollapsed;syncTourBanner();syncFlooDock();};
const visitFloo=async()=>{if(!visitCollapsed){visitCollapsed=true;syncTourBanner();await syncFlooDock();}wallet.host('floo-open');};
// like the dock: any other button on the card closes docked Floo
tourBanner.addEventListener('click',e=>{if(flooDocked&&e.target.closest?.('button:not(.visit-floo)'))wallet.host('floo-close');},true);
// The tour banner and the toast share one spot; while visiting the toast drops below the banner (not below the phone's bottom card).
// A modal dialog sits in the top layer above #gameShell: the toast re-enters the top layer as a popover, so it
// lands above every open dialog. No popover (iOS 16): it moves into the last open modal, back when that closes.
function toastHost(){const t=$('toast');if(!t)return;if(t.showPopover){t.popover||='manual';if(t.matches(':popover-open'))t.hidePopover();t.showPopover();return;}
 const host=[...document.querySelectorAll('dialog[open]')].filter(d=>d.matches(':modal')).pop()||$('gameShell');if(host&&t.parentNode!==host)host.append(t);}
document.addEventListener('close',()=>{if(!HTMLElement.prototype.showPopover)setTimeout(toastHost);},true);
function placeToast(){const b=[$('tourBanner'),$('fireNotice')].find(x=>x&&!x.hidden),r=b?b.getBoundingClientRect():null;$('toast').style.top=r&&r.height&&r.top<innerHeight/2?Math.round(r.bottom+8)+'px':'';}
// «Đốt vườn» (owner 01/11/2026): the fire of the garden on screen (a visited one, else the player's own) while it burns.
function currentFire(){const f=activeTourSnapshot?activeTourSnapshot.visit?.fire:wallet?.snapshot?.fire;return f&&f.until>Date.now()?f:null;}
const fireNotice=el('section',{id:'fireNotice',class:'fire-notice',hidden:true,role:'status'});
$('gameShell')?.append(fireNotice);
function syncFireNotice(){const f=!activeTourSnapshot&&currentFire();document.body.classList.toggle('garden-burning',Boolean(currentFire()));fireNotice.hidden=!f;queueMicrotask(placeToast);if(!f)return;
 fireNotice.style.setProperty('--fire-banner',`url("${runtimeImageUrl(FIRE_BANNER)}")`);
 fireNotice.replaceChildren(el('div',{class:'fire-notice-copy'},[el('strong',{text:'Vườn đang chìm trong biển lửa'}),el('small',{text:[`còn ${fireTimeLeft(f.until)}`,f.burned?`${f.burned} cây đã cháy`:null].filter(Boolean).join(' · ')})]),
  fireOutButton(f,null));}
setInterval(()=>{if(!document.hidden)syncFireNotice();},30000);
// «Bậc trách nhiệm» (25.0 S5, garden-duty-core): consequences on the scene, a chip with the nearest clock (or what
// needs doing), the panel on tap. Hagrid's letter once; an owl note at most once a day; the PSHC badge reads
// localStorage hpvn.hagridDuty (no push, no Firestore read).
let dutyPanel=null,owlShown='';
const dutyChip=button('',()=>openDuty(),{id:'dutyChip',class:'duty-chip',hidden:true,'aria-label':'Bậc trách nhiệm'});
// Level 200+ weather week (server garden-soil-core): a status chip beside the duty chip, one owl note a week.
const weatherChipEl=el('div',{id:'weatherChip',class:'weather-chip',role:'img',hidden:true});
$('gameShell')?.append(el('div',{class:'hud-chips'},[dutyChip,weatherChipEl]));
let weatherOwl='';
function currentSoil(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.soil:null;}
function currentDayWeather(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.dayWeather:null;}
function syncWeather(){const w=!activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.weather:null,week=weatherChip(w,Date.now()),day=dayWeatherChip(currentDayWeather()),chip=week&&!week.soon?week:day||week;weatherChipEl.hidden=!chip;if(!chip)return;
 weatherChipEl.classList.toggle('is-soon',chip.soon);weatherChipEl.setAttribute('aria-label',chip.aria);weatherChipEl.title=chip.title;weatherChipEl.replaceChildren(pixelIcon(chip.icon,1),el('span',{text:chip.text}));
 if(chip!==week)return;const key=String(w.start);let seen=weatherOwl;try{seen=localStorage.getItem('hagrid-weather-owl')||seen;}catch{}
 if(seen!==key){weatherOwl=key;try{localStorage.setItem('hagrid-weather-owl',key);}catch{}audio.play('owl');queueMicrotask(()=>message(weatherOwlText(w),{px:'owl'}));}} // after the wallet's own toast in acceptWallet
function currentDuty(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.duty:null;}
// The scene art (garden-duty-art) is imported only once a garden has the duty tier (25.0 speed budget).
let dutyKit=null,dutyKitLoading=false;
function dutyRender(){const d=currentDuty();if(!d?.on)return null;if(!dutyKit){if(!dutyKitLoading){dutyKitLoading=true;import('./garden-duty-art.mjs?v=27.1.34').then(m=>{dutyKit=m;draw();}).catch(()=>{dutyKitLoading=false;});}return null;}return {kit:dutyKit,wilt:new Set((d.wilted||[]).map(w=>w.plot+':'+w.slot)),dead:new Map((d.dead||[]).map(x=>[x.plot+':'+x.slot,x.species])),sick:new Set((d.sick||[]).map(s=>s.species)),gnomes:(d.gnomes||[]).map(g=>g.plot).filter(p=>!gnomeHidden.has('duty:'+p))};}
const dutyUi=()=>import('./garden-duty-ui.mjs?v=27.1.34');
// Season 2 «Tài năng sinh vật» (garden-skills-ui, loaded after the first wallet accept): pen and plot marks, the lines
// for passive skills that ran since the last snapshot, bác Hagrid's season letter once.
let skillsKit=null,skillsLoading=false,lastSkills=null,skillMarks=null,skillMarksAt=0;
function syncSkills(){
 const snap=wallet?.snapshot;if(!snap?.skills)return;
 if(!skillsKit){if(!skillsLoading){skillsLoading=true;import('./garden-skills-ui.mjs?v=27.1.34').then(m=>{skillsKit=m;syncSkills();draw();}).catch(()=>{skillsLoading=false;});}return;}
const runs=skillsKit.passiveRuns({skills:lastSkills},snap);lastSkills=snap.skills;skillMarksAt=0;
 for(const [sp] of runs)renderer?.animate('care',{species:sp});
 if(runs.length)setTimeout(()=>message('✨ '+runs.map(r=>r[1]).join(' ')),1400);
 seasonLetter();
}
// The release letter: once per account (server «Sổ tay» list keeps RELEASE_ID), from level 5, after the tutorial, in my own
// garden, never on top of another dialog. A brand-new garden skips it: it starts on this version anyway.
function releaseLetter(){
 if(contest||!connected||!walletReady||activeTourSnapshot||(state?.level||1)<5||guideDoneSet().has(RELEASE_ID))return; // the contest garden keeps no guide marks: these letters are the main garden's (owner 07/12/2026)
 if(!tutorialChecked||(tutorial&&tutorial!=='done')||document.querySelector('dialog[open]')){clearTimeout(releaseLetter.timer);releaseLetter.timer=setTimeout(releaseLetter,4000);return;}
 markGuide(RELEASE_ID);showHagridLetter({greeting:'Con thân mến!',mode:'gift',letter:RELEASE_LETTER});
}
// Once a creature can have a skill, after the tutorial (setupTutorial waits for the art, so check again later).
// The seen mark also goes in the account's guide list: a device's own flag alone showed it again on every new browser
// or phone (owner 07/12/2026 «xuất hiện suốt»).
const SEASON_GUIDE_ID='s2-letter';
function seasonLetter(){
 if(contest||!skillsKit||!wallet?.snapshot?.skills?.creatures.length||connected&&!walletReady)return;
 const seen=guideDoneSet().has(SEASON_GUIDE_ID);
 if(gardenStorage.getItem(SEASON_LETTER_KEY)){if(!seen)markGuide(SEASON_GUIDE_ID);return;}
 if(seen)return void gardenStorage.setItem(SEASON_LETTER_KEY,'1');
 if(!tutorialChecked||(tutorial&&tutorial!=='done')){clearTimeout(seasonLetter.timer);seasonLetter.timer=setTimeout(seasonLetter,4000);return;}
 gardenStorage.setItem(SEASON_LETTER_KEY,'1');markGuide(SEASON_GUIDE_ID);setTimeout(()=>showHagridLetter({greeting:letterGreeting(letterName()),mode:'gift',letter:SEASON_LETTER}),1200);
}
// ponytail: marks recomputed at most once a minute (Kneazle's 3-hour window), or after a snapshot or a skill.
function currentSkillMarks(){if(activeTourSnapshot||!skillsKit||!connected||!walletReady)return null;const now=Date.now();if(now-skillMarksAt>60000){skillMarks=skillsKit.sceneMarks(wallet.snapshot,now);skillMarksAt=now;}return skillMarks;}
async function openDuty(){if(!currentDuty())return;dutyPanel??=(await dutyUi()).createDutyPanel({getSnapshot:()=>wallet.snapshot,act:serverClaim,notify:message,labelOf:s=>E.CREATURE[s]?.label||s});dutyPanel.open();}
function dutyTap(plot){const d=currentDuty(),kind=d?.gnomes?.some(g=>g.plot===plot)?'gnome':d?.dead?.some(x=>x.plot===plot)?'clear':null;if(!kind)return false;if(kind==='gnome'){gnomeHint();return true;}
 serverClaim({action:'duty',kind,plotIndex:plot}).then(r=>{if(!r.ok)return;const x=r.receipt?.duty||{};audio.play('care');message(`Đã dọn ${x.cleared} gốc khô ở thửa ${plot+1}.`);});return true;}
// Mở rộng 2 A «Dọn ma lùm»: press-hold a toss gnome (snapshot.gnome, level 15+) or a duty gnome (level 130+), swing it
// round, let go. The server gets only {action:'gnome', slot} / the duty claim; metres, combo and best stay here.
var gnomeKit=null,gnomeKitLoading=false,gnomeHeld=null,gnomeFlights=[],gnomeHidden=new Set(),gnomeMemo={}; // var: draw() may run before this line
function currentGnome(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.gnome||null:null;}
function gnomeRender(){const v=currentGnome();if(!v&&!currentDuty()?.gnomes?.length)return null;if(!gnomeKit){if(!gnomeKitLoading){gnomeKitLoading=true;import('./garden-gnome.mjs?v=27.1.34').then(m=>{gnomeKit=m;draw();}).catch(()=>{gnomeKitLoading=false;});}return null;}
 const now=performance.now(),skip=new Set([...gnomeHidden].filter(k=>k.startsWith('toss:')).map(k=>+k.slice(5)));gnomeFlights=gnomeFlights.filter(f=>now<f.t0+f.dur);
 const sprites=gnomeFlights.map(f=>{const k=(now-f.t0)/f.dur;return {file:f.file,xy:gnomeKit.arcPoint(f.from,f.to,k,f.peak),flip:Math.floor(k*8)%2===1};});
 if(gnomeHeld?.at)sprites.push({file:gnomeHeld.file,xy:gnomeHeld.at,flip:false});
 return {kit:gnomeKit,spots:gnomeKit.gnomeSpots(v,Date.now()+serverOffset,skip),sprites};}
const gnomeBusy=()=>!!gnomeHeld||gnomeFlights.length>0;
function gnomeHint(){message('Giữ con ma lùm, kéo tay quay một vòng rồi thả để ném nó qua hàng rào.',null,currentGnome()?{label:'Hướng dẫn',run:()=>gnomeKit?.openGnomeBook(currentGnome(),'guide')}:null);}
const gnomeDrag={
 hit(x,y){if(!gnomeKit||activeTourSnapshot)return false;const g=renderer?.gnomeAt?.(x,y);if(!g)return false;
  const duty=g.key.startsWith('duty:'),slot=duty?null:currentGnome()?.slots?.find(s=>s.slot===g.slot);
  gnomeHeld={...g,duty,file:duty?gnomeKit.DUTY_FLY_FILE:gnomeKit.gnomeFile(slot?.rare||'gnome_common','fly'),swing:gnomeKit.createSwing(g.xy),at:null};gnomeHidden.add(g.key);return true;},
 move(x,y){if(!gnomeHeld)return;const p=renderer.toWorld(x,y);gnomeHeld.at=[Math.round(p[0]),Math.round(p[1])+20];gnomeHeld.swing.move(p[0],p[1],performance.now());},
 cancel(){if(gnomeHeld)gnomeHidden.delete(gnomeHeld.key);gnomeHeld=null;draw();},
 end(){const g=gnomeHeld;if(!g)return;gnomeHeld=null;const {metres}=g.swing.release(performance.now());
  if(!metres){gnomeHidden.delete(g.key);gnomeHint();draw();return;}
  const from=g.at||g.xy,w=renderer?.map?.width||1000;gnomeFlights.push({file:g.file,from,to:[from[0]<w/2?-80:w+80,from[1]-140],peak:60+metres*2,t0:performance.now(),dur:700+metres*10});
  const score=gnomeKit.scoreThrow(metres,Date.now(),gnomeMemo),line=gnomeKit.throwText(score);audio.play('care');
  const claim=g.duty?{action:'duty',kind:'gnome',plotIndex:g.plot}:g.key==='pumpkin'?{action:'pumpkin',care:'gnome'}:{action:'gnome',slot:g.slot};
  serverClaim(claim,null).then(r=>{gnomeHidden.delete(g.key);if(!r.ok){draw();return;}
   if(g.duty){const x=r.receipt?.duty||{};message(`${line}${x.ate?` · nó đã ăn ${x.ate} cây`:''}.`);return;}
   if(g.key==='pumpkin'){message(`${line} · ${pumpkinKit?.pumpkinReceiptText(r.receipt?.pumpkin)||''}`);return;}
   message(line+gnomeKit.gnomeReceiptText(r.receipt?.gnome),null,{label:'Sổ ma lùm',run:()=>gnomeKit.openGnomeBook(currentGnome())});});},
};
function syncDuty(){syncWeather();const d=currentDuty(),now=Date.now(),tile=$('dutyButton');tile.hidden=!d?.on;dutyPanel?.sync();if(!d?.on){dutyChip.hidden=true;return;}
 const c=d.clocks||{},next=Math.min(...[c.wilt,c.dies,c.gnome,c.sick?.at,c.forest?.at,c.fire].filter(t=>t>now));
 const todo=(d.dead?.length?1:0)+(d.gnomes?.length||0)+(d.sick?.length||0)+(d.fled?.length||0),today=new Date(now+7*3600000).toISOString().slice(0,10);
 dutyChip.hidden=d.leave||!todo&&!(next-now<24*3600000);
 dutyChip.classList.toggle('is-alert',todo>0&&!d.leave);
 tile.querySelector('b').textContent=d.leave?'':todo?String(todo):Number.isFinite(next)?duration(next-now).split(' ')[0]:'';
 dutyChip.replaceChildren(pixelIcon(d.leave?'book':todo?'heart':'clock',1),el('span',{text:d.leave?'Bác Hagrid trông vườn':todo?`${todo} việc cần làm`:Number.isFinite(next)?duration(next-now):'Vườn yên ổn'}));
 const soon=todo>0||next-now<6*3600000;
 try{localStorage.setItem('hpvn.hagridDuty',String(d.leave?0:soon?now:Number.isFinite(next)?next-6*3600000:0));
  // Once a VN day on every device: the server keeps the day (duty.owlDay); localStorage only for an older server.
  const owlDay='owlDay' in d?d.owlDay:localStorage.getItem('hagrid-duty-owl');
  if(soon&&!d.leave&&owlDay!==today&&owlShown!==today){owlShown=today;localStorage.setItem('hagrid-duty-owl',today);if('owlDay' in d)wallet.owl?.().catch(()=>{});audio.play('owl');message(todo?`🦉 Thư cú: vườn có ${todo} việc cần con ngay.`:`🦉 Thư cú: còn ${duration(next-now)} là vườn gặp chuyện.`,null,{label:'Xem',run:openDuty});}
 }catch{}}
// Mở rộng 2 B «Bí rợ bự chảng» (snapshot.pumpkin, level 30+): dedicated Vườn Bí Rợ bay west of Hagrid's hut opens the
// care box; the day's gnome on it throws like Part A and sends {action:'pumpkin', care:'gnome'}. Visiting: «Cổ vũ».
var pumpkinKit=null,pumpkinKitLoading=false; // var: draw() may run before this line
function currentPumpkin(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.pumpkin||null:null;}
function pumpkinRender(){const host=activeTourSnapshot?.visit?.pumpkin,v=currentPumpkin();if(!host&&!v)return null;
 if(!pumpkinKit){if(!pumpkinKitLoading){pumpkinKitLoading=true;import('./garden-pumpkin.mjs?v=27.1.34').then(m=>{pumpkinKit=m;draw();}).catch(()=>{pumpkinKitLoading=false;});}return null;}
 if(host)return {kit:pumpkinKit,kg:host.kg,cracked:host.cracked,gnome:false,place:pumpkinPlace};
 const p=v.pumpkin,careDue=!!p&&!v.weighed&&!p.cracked&&(p.today?.length||0)<4;
 return {kit:pumpkinKit,kg:p?p.kg:null,cracked:!!p?.cracked,weighed:!!v.weighed,claim:Boolean(v.claimWeek),careDue,gnome:!!p&&!v.weighed&&!p.cracked&&!p.today?.includes('gnome')&&!gnomeHidden.has('pumpkin'),place:pumpkinPlace};}
let pumpkinPatchAt=null;
function pumpkinPlace(){return pumpkinPatchAt=pumpkinKit.PUMPKIN_PATCH;}
// Section 4 «Công trình chung» + «Thẻ tem cú» (snapshot.works on a read and after a gift; snapshot.stamps always): the week's
// finished parts stand beside the hut in every garden (the viewer's own week, also on a visit); a tap opens the frame.
var worksKit=null,worksKitLoading=false; // var: draw() may run before this line
function loadWorksKit(){if(!worksKit&&!worksKitLoading){worksKitLoading=true;import('./garden-works.mjs?v=27.1.34').then(m=>{worksKit=m;draw();}).catch(()=>{worksKitLoading=false;});}return worksKit;}
const currentWorks=()=>connected&&walletReady?wallet.snapshot?.works||null:null,currentStamps=()=>connected&&walletReady?wallet.snapshot?.stamps||null:null;
let worksSpotKey='',worksSpotAt=[];
// A part is about 120 × 110 native px on screen: reject a spot whose drawn box overlaps Hagrid, Fang or the owl post, so it
// never stands cramped right behind or in front of them (owner review 22/11). X = (c − r)·32, Y = (c + r)·16.
const WORKS_SCENERY=Object.values(WIZARD_LAYOUT).filter(w=>w.id!=='greenhouse').map(w=>{const x=(w.col-w.row)*32,y=(w.col+w.row)*16,b=w.bounds;return [x+b.left,y+b.top,x+b.right,y+b.bottom];});
const worksByScenery=(col,row)=>{const x=(col-row)*32,y=(col+row+1)*16;return WORKS_SCENERY.some(([l,t,r,btm])=>x-64<r&&l<x+64&&y-104<btm&&t<y+20);};
function worksRender(){const v=currentWorks();if(!v?.tier||!loadWorksKit())return null;
 return {kit:worksKit,files:worksKit.worksFiles(v.project.id,v.tier),place:(map,stage,st,decorations)=>{const pk=[...(pumpkinPatchAt?[pumpkinPatchAt]:[]),...mysteryCoop()],key=JSON.stringify([v.tier,stage?.id,st.plots?.length,decorations?.placements,decorations?.positions,pk]);
  if(key!==worksSpotKey){worksSpotKey=key;worksSpotAt=worksKit.worksSpots(Math.min(3,v.tier),(c,r)=>worksByScenery(c-1,r-1)?'busy':decorSpotProblem(c,r,{map,stage,state:st,decorations,itemId:'works_part',footprint:[2,2]}),pk);}return worksSpotAt;}};}
let worksBox=null;
function openWorksBox(tab){if(!need(loadWorksKit())||(!currentWorks()&&!currentStamps()))return;audio.play('care');
 worksBox=worksKit.openWorks({view:currentWorks,stamps:currentStamps,items,inventory:()=>state.inventory||{},now:()=>Date.now()+serverOffset,letter:()=>{const v=currentWorks();if(v)showHagridLetter(worksKit.worksLetter(v));},
  send:c=>serverClaim({action:'works',...c},'care').then(r=>{if(r.ok){message(worksKit.worksReceiptText(r.receipt?.works));if(r.receipt?.works?.reward?.decor)audio.play('levelUp');draw();}return r;})},tab);}
// Section 5 «Khách quý ghé vườn» (snapshot.guests; a visit carries visit.guest while the host's visitor is in): the visitor
// stands on a free 2×2 near the hut; a tap shows a small scene and records a page (server: once a VN day, own and friend).
var guestKit=null,guestKitLoading=false; // var: draw() may run before this line
function loadGuestKit(){if(!guestKit&&!guestKitLoading){guestKitLoading=true;import('./garden-guests.mjs?v=27.1.34').then(m=>{guestKit=m;draw();}).catch(()=>{guestKitLoading=false;});}return guestKit;}
function currentGuests(){return connected&&walletReady?wallet.snapshot?.guests||null:null;}
var guestSpotKey='',guestSpotAt=null,guestBowedAt=0;
function guestWho(){const now=Date.now()+serverOffset;if(activeTourSnapshot){const g=activeTourSnapshot.tour?.member&&activeTourSnapshot.visit?.guest;return g&&now<g.until?g.who:null;}
 const v=currentGuests();return v&&now>=v.today.from&&now<v.today.until?v.today.who:null;}
function guestRender(){const who=guestWho();if(!who||!loadGuestKit())return null;
 return {...guestKit.guestSprite(who,who==='buckbeak'&&Date.now()-guestBowedAt<600_000),place:(map,stage,st,decorations)=>{const taken=[...(pumpkinPatchAt?[pumpkinPatchAt]:[]),...worksSpotAt,...mysteryCoop()],key=JSON.stringify([stage?.id,st.plots?.length,st.layout,decorations?.placements,decorations?.positions,taken]);
  if(key!==guestSpotKey){guestSpotKey=key;const free=(c,r)=>decorSpotProblem(c,r,{map,stage,state:st,decorations,itemId:'guest_visitor',footprint:[2,2]}),behind=mysteryCoop().length?guestKit.guestSpot(free,taken,guestKit.GUEST_BEHIND):null;
   guestSpotAt=behind?.col===guestKit.GUEST_BEHIND.col&&behind.row===guestKit.GUEST_BEHIND.row?behind:guestKit.guestSpot(free,taken);}return guestSpotAt;}};}
function openGuestBook(){if(!need(loadGuestKit())||!currentGuests())return;audio.play('care');guestKit.openGuestBook({frame:flooFrame,view:currentGuests,now:()=>Date.now()+serverOffset});}
async function guestTap(){const who=guestWho();if(!who||!need(loadGuestKit()))return;audio.play('owl');
 const mine=currentGuests(),host=activeTourSnapshot?.tour?.uid;
 const meet=host?async()=>{if(busy)return null;busy=true;try{const res=await wallet.visit({hostUid:host,guest:true});if(wallet.snapshot)wallet.snapshot.guests=res.guest.view;adoptVisit(res);const t=guestKit.guestReceiptText(res.guest);if(t)message(t);return res.guest;}catch(e){showRefusal(e);return null;}finally{busy=false;}}
  :()=>serverClaim({action:'guest'},'care').then(r=>{if(!r.ok)return null;const t=guestKit.guestReceiptText(r.receipt?.guest);if(t)message(t);if(r.receipt?.guest?.framed)audio.play('levelUp');draw();return r.receipt?.guest||null;});
 const scene=guestKit.openGuestScene({who,meet:()=>{if(who==='buckbeak'){guestBowedAt=Date.now();draw();}return meet();},met:host?!!mine?.friendMet:!!mine?.today?.met,pages:mine?.pages||[],book:openGuestBook});
 guideEvent('guest');return scene;}
// «Ai vặn cổ gà của bác Hagrid?» (snapshot.mystery, garden-mystery-ui): the henhouse by the cottage opens «Sổ điều tra»; a
// clue the server calls ready lies on the grass until it is picked up. While bác Hagrid is away he is not drawn.
var mysteryKit=null,mysteryKitLoading=false,mysterySpotsKey='',mysterySpotsAt=null,mysteryReady=null,mysteryBook=null; // var: draw() may run before this line
function currentMystery(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.mystery||null:null;}
function mysteryCoop(){return currentMystery()&&mysterySpotsAt?.coop?[mysterySpotsAt.coop]:[];}
function loadMysteryKit(){if(!mysteryKit&&!mysteryKitLoading){mysteryKitLoading=true;import('./garden-mystery-ui.mjs?v=27.1.34').then(m=>{mysteryKit=m;draw();}).catch(()=>{mysteryKitLoading=false;});}return mysteryKit;}
function mysteryRender(){const v=currentMystery();if(!v||v.opensAt)return null;const kit=loadMysteryKit(),scene=kit?.mysteryScene(v);
 return {away:v.away,kit,scene,place:(map,stage,st,decorations)=>{const pk=pumpkinPatchAt?[pumpkinPatchAt]:[],key=JSON.stringify([scene.clue,scene.ginny,stage?.id,st.plots?.length,st.layout,decorations?.placements,decorations?.positions,pk]);
  if(key!==mysterySpotsKey){mysterySpotsKey=key;mysterySpotsAt=kit.mysterySpots(scene,(c,r,n)=>decorSpotProblem(c,r,{map,stage,state:st,decorations,itemId:'mystery',footprint:[n,n]}),pk);}return mysterySpotsAt;}};}
/** After every answer from the server: say so once when a clue has just come up, and redraw the open notebook. */
function syncMystery(){const v=currentMystery();if(!v||v.opensAt)return;loadMysteryKit();const ready=v.clue?.ready===true;if(ready&&mysteryReady===false)message('Con Fang tìm ra dấu mới!',{px:'paw'});mysteryReady=ready;mysteryBook?.refresh();}
const mysteryAct=async command=>command.op==='read'&&busy?null:serverClaim({action:'mystery',...command},command.op==='open'||command.op==='look'?'care':null).then(r=>{const done=r.ok&&r.receipt?.mystery||null;if(done?.right)audio.play('levelUp');draw();return done;});
function openMystery(){const v=currentMystery();if(!v||v.opensAt||!need(loadMysteryKit())||mysteryBook?.dialog.open)return;audio.play('care');
 const found=r=>mysteryKit.showClue(r,openMystery);
 mysteryBook=mysteryKit.openNotebook({view:currentMystery,act:mysteryAct,letter:showHagridLetter,found,go:route=>followRoute(route,route==='creature'?(owned(species)?species:state.creatures[0]?.species||species):undefined),
  toClue:()=>{const at=mysterySpotsAt?.clue||mysterySpotsAt?.ginny;if(!at)return false;const [x,y]=iso(...at);camera?.centerAt(x,y,1);return true;}});}
/** A tap on one of the story's things: a clue is picked up, Ginny and the henhouse open the notebook, the rooster crows. */
async function mysteryTap(what){const v=currentMystery(),scene=mysteryKit?.mysteryScene(v);if(!scene||busy)return;
 if(what==='rooster'){audio.play('care');renderer?.cheerElf?.('mystery-rooster');renderer?.say?.('mystery-rooster',v.rooster?`Ò ó o o! Ta là ${v.rooster}!`:'Ò ó o o!');return;}
 if(what==='clue'||(what==='ginny'&&scene.meets)){const r=await mysteryAct({op:'look'});if(r)mysteryKit.showClue(r,openMystery);return;}
 openMystery();}
// «Tuần lễ của bác Hagrid» (snapshot.week, garden-week-ui): the tab in the mission dialog and, in a «Săn tìm» week, the day's
// creature hiding on the player's own map.
var weekKit=null,weekKitLoading=false,hiddenKey='',hiddenAt=null; // var: draw() may run before this line
const currentWeek=()=>connected&&walletReady?wallet.snapshot?.week||null:null;
function loadWeekKit(){if(!weekKit&&!weekKitLoading&&currentWeek()){weekKitLoading=true;import('./garden-week-ui.mjs?v=27.1.34').then(m=>{weekKit=m;missions.sync();draw();}).catch(()=>{weekKitLoading=false;});}return weekKit;}
function hiddenRender(){const v=currentWeek();if(activeTourSnapshot||!Number.isInteger(v?.spot)||!loadWeekKit()||weekKit.weekStale(v,Date.now()+serverOffset))return null;
 return {species:v.id,art:weekKit.hiddenArt(v.id),place:(map,stage,st,decorations)=>{const key=JSON.stringify([v.week,v.day,v.spot,stage?.id,st.plots?.length,st.layout,decorations?.placements,decorations?.positions]);
  if(key!==hiddenKey){hiddenKey=key;hiddenAt=weekKit.hiddenSpot(v.spot,stage,(c,r)=>decorSpotProblem(c,r,{map,stage,state:st,decorations,itemId:'week_hidden',footprint:[1,1]}));}return hiddenAt;}};}
const weekAct=command=>serverClaim({action:'week',week:currentWeek()?.week,...command},command.op==='claimTask'?'care':'levelUp').then(r=>{if(!r.ok)return r;
 const done=r.receipt?.week;message(weekKit.weekReceiptText(done,currentWeek()));if(done?.closing)showHagridLetter(weekKit.closingLetter(done.closing));draw();return r;});
// «Sổ Việc Rừng Cấm» and «Nhà kính số ba» (snapshot.book, snapshot.greenhouse; plan 24/12/2026 part E).
var bookKit=null,bookKitLoading=false,greenhouseKit=null,greenhouseBox=null;
const currentBook=()=>connected&&walletReady?wallet.snapshot?.book||null:null,currentGreenhouse=()=>connected&&walletReady?wallet.snapshot?.greenhouse||null:null;
function loadBookKit(){if(!bookKit&&!bookKitLoading&&currentBook()){bookKitLoading=true;import('./garden-book-ui.mjs?v=27.1.34').then(m=>{bookKit=m;missions.sync();}).catch(()=>{bookKitLoading=false;});}return bookKit;}
const bookAct=command=>serverClaim({action:'book',...command},command.op==='gold'?'levelUp':'care').then(r=>{if(!r.ok)return r;
 const done=r.receipt?.book,text=bookKit.bookReceiptText(done);if(text)message(text);
 if(done?.op==='read'){showHagridLetter({...bookKit.chapterLetter(done),onDone:()=>showHagridLetter(bookKit.sceneLetter(done))});return r;}
 if(done?.scene)showHagridLetter(bookKit.sceneLetter(done));draw();return r;});
const bookPanel={kit:loadBookKit,act:bookAct,ctx:more=>({...more,items,level:state.level,spendable:getGalleons(),letter:showHagridLetter,openGreenhouse,
 greenhouseLabel:id=>id.startsWith('gh_')?currentGreenhouse()?.crops?.find(c=>c.id===id)?.label||id:null,
 greenhouseIcon:(id,size)=>{const trait=id.startsWith('gh_')&&currentGreenhouse()?.crops?.find(c=>c.id===id)?.trait;return trait?bookKit.bookImage(trait,size):null;}})};
const greenhouseMemory={get(k){try{return JSON.parse(localStorage.getItem(`hagrid-${k}`));}catch{return null;}},set(k,v){try{localStorage.setItem(`hagrid-${k}`,JSON.stringify(v));}catch{}}};
function openGreenhouse(){if(!currentGreenhouse()||activeTourSnapshot)return false;
 (greenhouseKit?Promise.resolve(greenhouseKit):import('./garden-greenhouse-ui.mjs?v=27.1.34')).then(m=>{greenhouseKit=m;if(document.querySelector('.greenhouse-dialog'))return;audio.play('care');
  greenhouseBox=m.openGreenhouse({view:currentGreenhouse,now:()=>Date.now()+serverOffset,night:()=>atmosphereMode==='night',level:()=>state.level,spendable:getGalleons,letter:showHagridLetter,memory:greenhouseMemory,
   send:c=>serverClaim({action:'greenhouse',...c},c.op==='harvest'?'harvest':'care').then(r=>{if(r.ok)message(m.greenhouseReceiptText({...c,...r.receipt?.greenhouse},currentGreenhouse()));return r;})});
 }).catch(()=>message('Chưa mở được nhà kính. Con thử lại sau giây lát.'));return true;}
function weekGo(route,id){if(route==='contracts'){openEndgame('contracts');return;}
 if(route==='hidden'){ // somewhere on this screen, off its middle: in the whole garden on a phone it is a few pixels under the signs
  if(hiddenAt){const n=currentWeek().spot,[x,y]=iso(hiddenAt.col,hiddenAt.row);camera?.centerAt(x+(n%2?110:-110),y+(n%3-1)*70,1);}else camera?.overview();
  message(`Có một ${weekKit.hiddenName(currentWeek()?.id)} đang trốn quanh đây.`);return;}followRoute(route,id);}
const weekPanel={kit:loadWeekKit,act:weekAct,ctx:({act,leave})=>({items,act,letter:showHagridLetter,inventory:()=>state.inventory||{},works:currentWorks,race:()=>wallet.snapshot?.weekRace,house:()=>wallet.snapshot?.houseCup?.house,level:state.level,now:Date.now()+serverOffset,
 creature:(id,size)=>icon(items,id,3,size),go:(route,id)=>{leave();weekGo(route,id);}})};
// Monday's letter: once a week per member, after the garden shows. In a themed week it is the theme's (one letter, not two).
// The first action of the week stamps it; after that the letter stays in the frame («Thư»). The kitchen elves' letter about
// last week (snapshot.lastWorks), or the result of last week's «Đua nhà» (snapshot.weekRace), comes before it, once an
// account: its seen mark is a guide mark, kept by the server.
function syncWorksLetter(){
 const v=currentWorks();if(!v||!loaded||activeTourSnapshot)return;
 const race=wallet.snapshot?.weekRace,ran=race?.over&&race.n>0,last=wallet.snapshot?.lastWorks||(ran?race:null),mark=last&&`${ran?'race':'kitchen'}-${last.week}`,news=Boolean(last)&&!guideDoneSet().has(mark);
 const own=worksWeek.fresh&&gardenStorage.getItem(WORKS_LETTER_KEY)!==v.week;
 if(!news&&!own)return;
 if(!loadWorksKit()||(news&&ran&&!loadWeekKit()))return void setTimeout(syncWorksLetter,800);
 loadWeekKit();if(worksLetterDue)return;worksLetterDue=true;
 const week=()=>own&&showHagridLetter(weekKit&&currentWeek()?weekKit.weekLetter(currentWeek()):worksKit.worksLetter(v));
 setTimeout(()=>{
  worksLetterDue=false;if(document.querySelector('dialog[open]'))return; // another letter is open: wait for the next sync
  if(own)gardenStorage.setItem(WORKS_LETTER_KEY,v.week);
  if(!news)return week();
  markGuide(mark);showHagridLetter({...(ran?weekKit.raceLetter(race):worksKit.elvesLetter(last)),onDone:week});
 },2400);
}
let worksLetterDue=false,worksWeek={};
// Decided on the first read of the week, before an automatic action (setScene on boot) stamps the day.
function noteWorksWeek(){const week=currentWorks()?.week;if(week&&worksWeek.week!==week)worksWeek={week,fresh:!(currentStamps()?.count>0)};}
const pumpkinGnomeHint=()=>message('Giữ con ma lùm đang lảng vảng cạnh bồn bí, kéo tay quay một vòng rồi thả để đuổi nó.');
// Khung Floo where it is won (Bí rợ box, Sổ khách quý): the same setHagridFlooFrame as the list in «Việc của bác Hagrid».
const flooFrame={state:key=>{const v=wallet?.snapshot?.flooFrames,f=v?.frames?.find(x=>x.key===key);return f?{unlocked:!!f.unlocked,worn:v.worn===key,label:f.label}:null;},
 wear:async(key,on)=>{try{const r=await wallet.frame(on?key:null);if(r?.ok)message(on?'Đã đeo khung trên Mạng Floo.':'Đã tháo khung Floo.');return r;}catch(e){showRefusal(e);return {ok:false};}}};
// A won Khung Floo (Bí rợ, Sổ khách quý) while none of them is worn: a letter with «Đeo ngay», once per member, after the
// tutorial and the release letter, never over another dialog (owner 22/11: easy to see, one tap to wear).
function frameNotice(){const v=wallet?.snapshot?.flooFrames;if(!connected||!walletReady||activeTourSnapshot||!v||gardenStorage.getItem(FRAME_NOTICE_KEY))return;
 const won=v.frames.filter(f=>f.unlocked&&['pumpkin','guest'].includes(f.kind));if(!won.length||won.some(f=>f.key===v.worn))return;
 if(!tutorialChecked||(tutorial&&tutorial!=='done')||document.querySelector('dialog[open]')){clearTimeout(frameNotice.timer);frameNotice.timer=setTimeout(frameNotice,4000);return;}
 gardenStorage.setItem(FRAME_NOTICE_KEY,'1');const f=won[0],d=el('dialog',{class:'owl-letter frame-notice','aria-label':'Khung Floo mới'}),close=()=>{d.close();d.remove();};
 d.append(el('h2',{text:'Khung Floo mới'}),el('div',{class:'frame-notice-bubble','data-frame':f.key,'aria-hidden':'true'},[el('strong',{text:letterName()||'Con'}),el('span',{text:'Chào cả nhà Mạng Floo!'})]),el('p',{text:`Con đã có ${f.label}. Đeo lên để cả Mạng Floo cùng thấy.`}),
  button('Đeo ngay',()=>{close();flooFrame.wear(f.key,true);},{class:'primary'}),button('Để sau',close,{class:'frame-notice-later'}));
 d.addEventListener('cancel',e=>{e.preventDefault();close();});closeOnBackdrop(d,close);document.body.append(d);d.showModal();}
function focusPumpkinYard(){const xy=iso(-8.5,6.5);camera?.centerAt?.(xy[0],xy[1]-20,Math.max(1.15,camera?.scale?.()||1.15));}
function openPumpkinBox(tab){const view=currentPumpkin();if(!view){message(connected?'Vườn Bí Rợ bự chảng mở từ cấp 30 — mỗi tuần gieo một hạt bí cạnh chòi bác Hagrid.':'Vườn Bí Rợ bự chảng dành cho thành viên HPVN từ cấp 30.');return;}
 if(!pumpkinKit){import('./garden-pumpkin.mjs?v=27.1.34').then(m=>{pumpkinKit=m;draw();openPumpkinBox(tab);}).catch(weakNet);return;}
 audio.play('care');
 pumpkinKit.openPumpkin({items,frame:flooFrame,view,getView:currentPumpkin,dayKey:new Date(Date.now()+serverOffset+7*3600000).toISOString().slice(0,10),inventory:()=>state.inventory,
  claim:c=>serverClaim(c,'care').then(async r=>{if(r.ok)message(pumpkinKit.pumpkinReceiptText(r.receipt?.pumpkin));if(r.ok&&c.care==='claim')await wallet.frame('hagrid-bi-ro').catch(()=>null);/* the weekly frame goes on as it is won */draw();return r;}),board:d=>wallet.pumpkinBoard(d),cheer:target=>serverClaim({action:'pumpkin',care:'cheer',target},'care').then(r=>{if(r.ok)message(pumpkinKit.pumpkinReceiptText(r.receipt?.pumpkin));return r;}),admin:!!wallet?.snapshot?.saleAdmin,gnome:pumpkinGnomeHint},tab);}
function pumpkinVisitTap(){const p=activeTourSnapshot?.visit?.pumpkin,t=activeTourSnapshot?.tour;if(!t)return;
 if(!p){message(`Vườn của ${t.ownerName} tuần này chưa trồng Bí rợ bự chảng.`);return;}
 if(!pumpkinKit)return;
 const cheer=()=>serverClaim({action:'pumpkin',care:'cheer',target:t.uid},'care').then(r=>{if(!r.ok)return;p.cheered=true;p.cheers=r.receipt?.pumpkin?.cheers??p.cheers+1;message(pumpkinKit.pumpkinReceiptText(r.receipt?.pumpkin));});
 message(`Bí của ${t.ownerName} nặng ${pumpkinKit.kgText(p.kg)}${p.cracked?' · đã nứt':''} · ${p.cheers||0} lượt cổ vũ${p.cheered?' · hôm nay bạn đã cổ vũ':''}.`,null,p.cheered?null:{label:'Cổ vũ',run:cheer});}
// Mở rộng 2 C «Hồ sâu về đêm» (snapshot.nightPond once the pond is dug): the visitors come from the VN clock
// (garden-night-pond nightSchedule, same as the server); a tap sends {action:'nightPond', visit}. Visiting: the host's
// visitors (visit.nightPond, host), no gift.
var nightKit=null,nightKitLoading=false,nightHidden=new Set(); // var: draw() may run before this line
function currentNight(){return activeTourSnapshot?activeTourSnapshot.visit?.nightPond||null:connected&&walletReady?wallet.snapshot?.nightPond||null:null;}
function loadNightKit(){if(!nightKit&&!nightKitLoading){nightKitLoading=true;import('./garden-night-pond.mjs?v=27.1.34').then(m=>{nightKit=m;draw();}).catch(()=>{nightKitLoading=false;});}return nightKit;}
function nightRender(){const v=currentNight();if(!v||!loadNightKit())return null;return {kit:nightKit,visitors:nightKit.visitorsHere(v,Date.now()+serverOffset,nightHidden)};}
// Mở rộng 2 D «Kệ kỷ vật» (snapshot.shelf from level 50): the server owns the six slots (only things the garden has,
// fence #77); the game draws them in the placed shelf's cubbies and sends {action:'shelf', slots}. Outside build mode a
// tap on the shelf opens it. Visiting: the host's shelf (visit.shelf), read only.
var shelfKit=null,shelfKitLoading=false; // var: draw() may run before this line
function currentShelf(){const v=activeTourSnapshot?activeTourSnapshot.visit?.shelf||null:connected&&walletReady?wallet.snapshot?.shelf||null:null;return v?.unlocked?v:null;}
function loadShelfKit(){if(!shelfKit&&!shelfKitLoading){shelfKitLoading=true;import('./garden-shelf.mjs?v=27.1.34').then(m=>{shelfKit=m;draw();}).catch(()=>{shelfKitLoading=false;});}return shelfKit;}
function shelfRender(){const v=currentShelf();if(!v||!loadShelfKit())return null;return {kit:shelfKit,view:v};}
function openShelf(){const v=currentShelf();if(!v||!need(loadShelfKit()))return;const host=!!activeTourSnapshot;audio.play('care');
 shelfKit.openShelf(v,{readonly:host,title:host?`Kệ kỷ vật của ${activeTourSnapshot.tour.ownerName}`:'Kệ kỷ vật',decorAsset:id=>decorAssets.get(id),
  save:async slots=>{const r=await serverClaim({action:'shelf',slots},null);if(!r.ok){if(r.reason==='BUSY')message('Đang chờ thao tác trước xong, chạm lại sau.');return currentShelf()?.slots||null;}draw();message(shelfKit.shelfReceiptText(slots));return currentShelf()?.slots||null;}});}
function openNightPond(tab){if(!need(loadNightKit())||!currentNight())return;nightKit.openNightPond(currentNight(),Date.now()+serverOffset,tab);}
function nightTap(cell){const v=currentNight();if(!v||!nightKit)return;audio.play('care');const name=nightKit.VISITORS[cell.visitor]?.name||'Khách hồ',guide={label:'Hướng dẫn',run:()=>openNightPond('guide')};
 if(activeTourSnapshot){message(`${name} đang ghé hồ của ${activeTourSnapshot.tour.ownerName}. Chỉ chủ vườn được nhận quà.`,null,guide);return;}
 if(!nightKit.giftsLeft(v,Date.now()+serverOffset)){message(`${name} đang ghé hồ. Đêm nay đã nhận đủ ${v.perNight} món quà.`,null,guide);return;}
 nightHidden.add(cell.id);draw();
 serverClaim({action:'nightPond',visit:cell.id},null).then(r=>{nightHidden.delete(cell.id);draw();if(r.ok)message(nightKit.nightReceiptText(r.receipt?.nightPond),null,{label:'Đêm nay',run:()=>openNightPond()});});}
// After VN midnight yesterday's toss gnomes hide at once (gnomeSpots); re-read the garden once for today's schedule and week task.
var gnomeReadDay=null;
function gnomeRollover(){const now=Date.now()+serverOffset,day=new Date(now+7*3600000).toISOString().slice(0,10);
 const stale=at=>Boolean(gnomeKit?.gnomeViewStale(currentGnome(),at)||weekKit?.weekStale(currentWeek(),at));
 if(busy||gnomeBusy()||gnomeReadDay===day||!stale(now))return;gnomeReadDay=day;
 // The read also fixes serverOffset (a fast device clock): latch the day only while the server still sends a stale view.
 wallet.read().then(()=>{syncClock();
  if(!stale(Date.now()+serverOffset))gnomeReadDay=null;acceptWallet(state,'',false);draw();}).catch(()=>{gnomeReadDay=null;});}
setInterval(()=>{if(!document.hidden){syncDuty();gnomeRollover();if(nightKit&&currentNight())draw();}},60000);
// «Chữa cháy» (owner 01/11/2026): the owner or a visitor pays Galleons (10 G per hour left) to put the fire out.
function fireOutButton(f,hostUid){const price=fireOutPrice(f.until);return button(`💧 Dập lửa · ${price} G`,()=>fireOut(hostUid,price),{class:'primary fire-out','data-fire-out':hostUid||'self'});}
async function fireOut(hostUid,price){
 if(busy)return;busy=true;
 try{const r=await wallet.fireOut({...(hostUid?{hostUid}:{}),expectedPrice:price});audio.play('care');
  await wallet.read();acceptWallet(state,'',false);
  if(hostUid){const row=visitQueue.find(v=>v.uid===hostUid);if(row)delete row.fire;busy=false;await startVisit(hostUid);}
  message(`💧 Đã dập lửa · −${r.price} G`);}
 catch(e){showRefusal(e);}finally{busy=false;syncFireNotice();draw();}
}
// HPH burns the garden being visited straight from the banner (no ACP trip).
const fireSheet=createFireSheet({call:data=>wallet.sales(data),notify:message,onDone:()=>{const t=activeTourSnapshot?.tour;if(t?.member){const row=visitQueue.find(v=>v.uid===t.uid);if(row)row.fire='visual';startVisit(t.uid);}},host:$('gameShell')||document.body});
function visitFireButtons(t,v){const f=v.fire&&v.fire.until>Date.now()?v.fire:null,out=[];
 if(f)out.push(fireOutButton(f,t.uid));
 if(wallet?.snapshot?.saleAdmin)out.push(button(f?'Đốt lại':'Đốt vườn',()=>fireSheet.open({username:t.ownerName,burning:Boolean(f)}),{class:'acp-fire','data-burn-garden':t.uid}));
 return out;}
// The host is told who «Chăm giúp» their garden (server `helpers`, today's), once per helper.
let helpersSeenAt=Number(gardenStorage.getItem(HELPERS_SEEN_KEY))||0;
// «Hòm thư cú»: one toast a page load while letters wait (getHagridGarden `mailUnread`).
let mailTold=false;
function syncMail(text){const n=wallet?.snapshot?.mailUnread||0,told=Number(gardenStorage.getItem(MAIL_TOLD_KEY))||0;if(!walletReady)return;if(n!==told)gardenStorage.setItem(MAIL_TOLD_KEY,String(n));if(mailTold||n<=told)return;mailTold=true;setTimeout(()=>message(`✉ ${n} thư mới trong Hòm thư cú`),text?9000:4800);}
function syncHelpers(text){noteWorksWeek();if(!loaded)return;syncMail(text);syncWorksLetter();releaseLetter();frameNotice();const o=wallet?.snapshot?.fireOut,uid=wallet?.snapshot?.uid;if(o&&o.at>helpersSeenAt&&o.uid!==uid){helpersSeenAt=o.at;gardenStorage.setItem(HELPERS_SEEN_KEY,String(o.at));setTimeout(()=>message(`💧 ${o.name} đã bỏ ${o.price} G dập lửa vườn con`),text?5200:900);return;}const n=newHelpers(wallet?.snapshot?.helpers,helpersSeenAt);if(!n)return;helpersSeenAt=n.seenAt;gardenStorage.setItem(HELPERS_SEEN_KEY,String(n.seenAt));setTimeout(()=>{audio.play("owl");message(n.text);},text?5200:900);}
function syncTourBanner(){
 // While touring the dock would act on the player's own garden, so it steps aside.
 document.body.classList.toggle('touring',Boolean(activeTourSnapshot));syncFireNotice();
 const visitCard={collapsed:visitCollapsed,onToggle:toggleVisitCard,onFloo:flooDocked?visitFloo:null};
 queueMicrotask(placeToast);
 if(!activeTourSnapshot){tourBanner.hidden=true;return;}
 if(mode)setMode(null);else mainScreen.foldMore();
 if(activeTourSnapshot.tour.contest){tourBanner.hidden=false;tourBanner.classList.add('is-member','is-contest');tourBanner.classList.remove('is-fire','is-collapsed');tourBanner.replaceChildren(...contestKit.contestBannerParts(activeTourSnapshot.tour,{locked:!contest.entry}));return;}
 if(activeTourSnapshot.tour.member){const t=activeTourSnapshot.tour,v=activeTourSnapshot.visit,left=activeTourSnapshot.helpsLeft??0;tourBanner.hidden=false;
  tourBanner.classList.add('is-member');tourBanner.classList.toggle('is-fire',Boolean(currentFire()));tourBanner.classList.toggle('is-collapsed',visitCollapsed);
  tourBanner.replaceChildren(...visitBannerParts({tour:t,visit:v,helpsLeft:left,queue:visitQueue,onHelp:helpVisit,onMove:moveVisit,onJump:uid=>startVisit(uid),onHome:stopTour,onLike:likeVisit,onGuestbook:guestbookVisit,onGift:state.level>=GIFT_LEVEL?()=>giftTo(t.uid,t.ownerName):null,onAsk:state.level>=GIFT_LEVEL?a=>helpAsk(t.uid,t.ownerName,a):null,askText:a=>askLine(a,askLabel),fireButtons:visitFireButtons(t,v),...visitCard}));return;}
 tourBanner.classList.remove('is-member','is-fire');
 // Vườn danh dự: the same banner as members' gardens (owner 01/11/2026), the honor gardens as its run.
 const t=activeTourSnapshot.tour,prog=loadTourProgress(),helped=prog.helpedIds.includes(t.id);
 const honorQueue=HONOR_GARDENS.map(g=>({uid:g.id,username:g.ownerName,initialOf:g.ownerName.replace(/^Giáo sư /,''),level:g.level,helped:prog.helpedIds.includes(g.id),growing:1}));
 const moveHonor=dir=>{const at=HONOR_GARDENS.findIndex(g=>g.id===t.id),n=HONOR_GARDENS.length;startTour(HONOR_GARDENS[(at+dir+n)%n].id);};
 tourBanner.hidden=false;tourBanner.classList.add('is-member');tourBanner.classList.remove('is-fire');tourBanner.classList.toggle('is-collapsed',visitCollapsed);
 tourBanner.replaceChildren(...visitBannerParts({tour:{uid:t.id,ownerName:t.ownerName,initialOf:t.ownerName.replace(/^Giáo sư /,''),level:t.level},visit:{helped,hostHelpsLeft:1},helpsLeft:helped?0:1,queue:honorQueue,
  onHelp:()=>helpTour(t.id),onMove:moveHonor,onJump:id=>startTour(id),onHome:stopTour,...visitCard}));
}
const keeperTitleBtn=button('',()=>panels?.show('achievements'),{id:'keeperTitleButton',class:'hud-keeper-title',title:'Hồ sơ'});
$('levelButton')?.after(keeperTitleBtn);
function syncKeeperTitleBadge(){const t=currentKeeperTitle();keeperTitleBtn.textContent=t.badge;keeperTitleBtn.dataset.titleId=t.id;}
syncKeeperTitleBadge();
const eventBtn=$('eventButton'),sceneryBtn=$('sceneryButton');eventBtn.onclick=()=>panels?.show('events');sceneryBtn.onclick=()=>panels?.show('scenery');
// Only the explicit embedded host owns these shortcuts; standalone keeps them.
eventBtn.hidden=sceneryBtn.hidden=window.self!==window.top&&query.get('sceneControls')==='host';
document.body.classList.toggle('host-scene-controls',eventBtn.hidden);
function syncHudV20Buttons(){
 const hasClaim=hasClaimableEventMilestone();
 eventBtn.classList.toggle('has-claimable',hasClaim);
 eventBtn.title=hasClaim?'Lễ hội · Có quà':'Lễ hội';
 eventBtn.dataset.event=eventMode;
 sceneryBtn.dataset.weather=weatherMode;
 sceneryBtn.title=weatherConfig(weatherMode).shortLabel+' · '+atmosphereConfig(atmosphereMode).shortLabel;
}

syncHudV20Buttons();
function save(){if(connected||!saveAvailable)return;try{gardenStorage.setItem(key,JSON.stringify(state));}catch{saveAvailable=false;saveProblem='Không lưu được. Hãy xuất bản lưu trong menu trước khi đóng trang.';message(saveProblem);}}
const errorMessages={OCCUPIED_SLOT:'Ô đã chọn đang có cây.',COOLDOWN:'Ô vừa nhổ còn khóa tới thời điểm cây cũ chín.',TYPE_CAP:'Mỗi thửa chỉ có tối đa 3 loại cây.',IMMATURE:'Cây còn đang lớn.',EMPTY_SLOT:'Trong phần chọn có ô trống.',NO_MATURE_CROPS:'Chưa có cây chín để gặt.',LOCKED_CROP:'Cây này chưa mở ở cấp hiện tại.',LOCKED_CREATURE:'Loài này chưa mở ở cấp hiện tại.',HOUSING_FULL:'Hãy xây hoặc nhận chuồng mới để có chỗ nuôi.',ALREADY_ADOPTED:'Loài này đã có trong vườn.',MEAL_IN_PROGRESS:'Hãy đợi bữa ăn xong và nhận kết quả trước.',NOT_ADOPTED:'Loài này chưa có trong vườn.',NOT_READY:'Chưa có kết quả hoàn tất để nhận.',LOCKED_RECIPE:'Công thức này chưa mở.',STATION_BUSY:'Cơ sở này đang bận. Nhận mẻ hoặc công trình cũ trước.',TIMED_BATCH_LIMIT:'Côn trùng và cá chỉ chạy một mẻ mỗi lần.',LOCKED_EXPANSION:'Chưa đủ cấp để mở công trình này.',ALREADY_BUILT:'Công trình đã được xây.',ALREADY_QUEUED:'Công trình này đang xây.',PREREQUISITE:'Cần hoàn thành công trình trước đó cùng loại.',ALREADY_OWNED:'Mẫu trang trí này đã có.',LOCKED_DECORATION:'Chưa mở mẫu trang trí này.',INVALID_BATCHES:'Số mẻ chưa hợp lệ.'};
function describeError(e){if(e.code==='MISSING_RESOURCE'){const id=Object.keys(labels).find(id=>e.message.includes(id));return 'Chưa đủ '+(labels[id]||'nguyên liệu')+'. Xem số lượng trong Kho và Chế biến.';}return errorMessages[e.code]||'Thao tác chưa thực hiện được: '+e.message;}
let combo=null;
function comboPlay(kind){combo=comboStep(combo,kind,performance.now());audio.play(kind,{pitch:combo.pitch});}
const juiceLayer=el('div',{id:'juiceLayer','aria-hidden':'true'});document.body.append(juiceLayer);
const juice=createJuice({layer:juiceLayer,items,reducedMotion:()=>document.body.classList.contains('motion-paused')});
function worldToClient([x,y]){const r=$('world').getBoundingClientRect();return [r.left+x*r.width/map.width,r.top+y*r.height/map.height];} // map units: a sharp screen draws the canvas with more pixels than the map has
function decorMenu(id){const b=renderer?.decorBox?.(id);if(!b)return false;const [left,top]=worldToClient([b.l,b.t]),[right,bottom]=worldToClient([b.l+b.w,b.t+b.h]);return workTrays.decorMenu(id,{left,top,bottom,width:right-left});}
function eventPoint(ev){const scene=renderer?.map||map;if(!ev)return null;let p=null;if(ev.plot!==undefined&&scene.plots[ev.plot]){const cells=ev.cells?.length?ev.cells:[4];p=iso(...plotCellPosition(scene.plots[ev.plot],cells[Math.floor(cells.length/2)]));}else if(ev.creatureIndex!==undefined&&scene.creatureSpots[ev.creatureIndex])p=iso(...scene.creatureSpots[ev.creatureIndex]);if(!p)return null;const [x,y]=worldToClient(p);return [x,y-40];}
// Rewards fly from where they happened: items to Kho, XP to the level badge.
function showRewards(before,after,events=[]){
 if(!before||!after)return;
 const source=eventPoint(events.find(e=>e.kind==='harvest'||e.kind==='claim'))||eventPoint(events[0]);
 const size=1+(combo&&performance.now()-combo.at<COMBO_SHOW_MS?combo.step:0)*0.08;
 rewardDeltas(before,after).slice(0,3).forEach((r,i)=>juice.chip({amount:r.amount,id:r.id,from:source,target:firstShown('inventoryButton','suppliesButton'),delay:i*120,size}));
 const xp=after.xp-before.xp;if(xp>0)juice.chip({amount:xp,label:'XP',from:source,target:$('levelButton'),delay:200,size});
}
const COMBO_SHOW_MS=600;
function playCommandSound(command,beforeState=state){const act=command?.action;if(act)playtest.track('action',{action:act});if(act==='plant'||act==='replant'||act==='plantAll')comboPlay('plant');else if(act==='harvest')comboPlay('harvest');else if(act==='feed'||act==='claimAnimals')comboPlay('care');else if(act==='moveBuilding'||act==='placeDecoration')audio.play('rotate');else audio.play('care');if(act){guideEvent(act);if(act==='craft')guideEvent('craft:'+command.recipeId);recordFestivalAction(act==='plantAll'?'plant':act);if(act==='adopt'||act==='feed'||act==='claimAnimals')recordCreatureAffinity(command.species||species,act,gardenStorage,beforeState);for(const [type,amount] of questAmounts(act,command,beforeState))wizard?.recordQuestAction?.(type,amount);syncHudV20Buttons();}}
// Quests count real work (garden-quests.mjs questAmounts): cells, harvests, batches, meals.
function questAmounts(act,command,before){return questAmountsFor(act,before,connected?wallet?.snapshot?.garden?.progression||state:state,command);}

function activeDynamicObstacles(){
 const out=[];
 for(const P of worksSpotAt||[])if(P)out.push({id:`works:${P.col}:${P.row}`,layer:4,kind:'works',label:'Công trình chung',reason:'Đang có Công trình chung ở đây.',rect:{c0:P.col-0.5,c1:P.col+P.cols-0.5,r0:P.row-0.5,r1:P.row+P.rows-0.5}});
 if(guestSpotAt&&guestWho())out.push({id:'guest:today',layer:4,kind:'guest',label:'Khách quý',reason:'Khách quý đang đứng ở đây.',rect:{c0:guestSpotAt.col-0.5,c1:guestSpotAt.col+guestSpotAt.cols-0.5,r0:guestSpotAt.row-0.5,r1:guestSpotAt.row+guestSpotAt.rows-0.5}});
 return out;
}
function currentOverlaps(){
 if(activeTourSnapshot||!loaded||!renderer?.growthStage?.())return [];
 return auditGardenOverlaps({map,stage:renderer.growthStage(),state,decorations:currentDecorations(),assetOf:id=>decorAssets.get(id)});
}
async function resolveGardenOverlaps(resolveMode='relocate'){
 if(!connected||!walletReady||busy)return;
 const conflicts=currentOverlaps();
 if(!conflicts.length){message('Khu vườn không có món trang trí nào bị đè hay vướng.');return;}
 const moves=planOverlapResolution({conflicts,map,stage:renderer?.growthStage?.(),state,decorations:currentDecorations(),mode:resolveMode,assetOf:id=>decorAssets.get(id)})
  .map(({itemId,isDefault,to,facing})=>({itemId,isDefault,to,...(facing!==undefined?{facing}:{})}));
 busy=true;
 try{
  const before=state;
  const res=await wallet.act({action:'resolveOverlaps',moves});
  const s=res?.receipt?.spatial||{};
  const summary=[s.relocated?`dời ${s.relocated} món sang chỗ trống`:'',s.stashed?`cất ${s.stashed} món vào kho`:''].filter(Boolean).join(', ');
  audio.play('rotate');
  acceptWallet(before,summary?`Đã sắp xếp lại gọn gàng: ${summary}.`:'Đã sắp xếp lại đồ trang trí.');
 }catch(e){showRefusal(e);}finally{busy=false;workTrays?.refresh(mode);draw();}
}

// «Bày gọn» (Đại tu Đợt 4): the whole garden is drawn on the new map with every move made, on this screen only, until the
// member presses the button; the old arrangement stays on the server and «Trả về như cũ» shows its own preview the same way.
const tidyOp=()=>!connected||!walletReady||contest||activeTourSnapshot?null:mapIdOf(state?.layout)==='classic'?'tidy':wallet.snapshot.garden.layoutBackup?'restore':null;
function openTidy(){
 const op=tidyOp();if(!op||busy||tidyView||!renderer)return;
 const {layoutBackup:backup}=wallet.snapshot.garden,decorations=currentDecorations();
 const layout=op==='tidy'?{plots:state.layout.plots.map((_,i)=>i),pens:state.layout.pens.map((_,i)=>i),map:'l'}:backup.layout;
 const scene=renderer.sceneFor(layout),next={...state,layout},stage=gardenStage(next,scene);
 const plan=(op==='tidy'?planTidy:planRestore)({scene,stage,state:next,decorations,backup,assetOf:id=>decorAssets.get(id)});
 const show=view=>{tidyView=view;mapTap=view&&(()=>{});draw();camera.overview();};
 showTidyBar({op,plan,onClose:()=>show(null),onConfirm:async()=>{
  if(busy)throw Error('Đang xử lý thao tác khác.');
  busy=true;
  try{
   const before=state;await wallet.act({action:'tidyGarden',op,moves:plan.moves});
   audio.play('rotate');acceptWallet(before,'',false);
   if(op==='tidy')message('Đã bày gọn vườn.',null,{label:'Trả về như cũ',run:openTidy});else message('Đã trả vườn về như cũ.');
  }finally{busy=false;}
 }});
 show({state:next,decorations:withMoves(plan.decorations??decorations,plan.moves)});
}

async function run(action,text='Đã hoàn tất.',command=null){
 // A plot or pen is never built, moved, or brought back onto a bought decoration or moved default;
 // offer 1-tap atomic stashing of blocking decorations so players never have to hunt for them manually.
 const back=command?.action==='storeBuilding'&&!command.stored?command.buildingId:null,id=command?.action==='build'?command.expansionId:back;
 const ground=id?(/^plot_(\d+)$/.test(id)?['plot',map.plots[id.slice(5)-1]]:['pen',map.pens.find(p=>p.id===id)]):command?.action==='moveBuilding'?[command.kind,layoutSlots[command.kind==='plot'?'plots':'pens'][command.targetSlot]]:null;
 const targetRect=back==='greenhouse'?GREENHOUSE_GROUND:ground?.[1]?groundRect(ground[0],ground[1],map):null;
 const blockers=targetRect&&!command?.autoStashBlocking?blockingDecorOnGround(targetRect,currentDecorations(),{state,assetOf:k=>decorAssets.get(k)}):[];
 if(blockers.length){
  const names=blockers.slice(0,3).map(b=>b.label).join(', ')+(blockers.length>3?` (+${blockers.length-3})`:'');
  const verb=command.action==='build'?'xây':back?'bày lại':'chuyển công trình tới';
  const clearAndContinue=connected?{label:`Cất ${blockers.length} món & tiếp tục`,run:async()=>{
   if(back){await run(action,text,{...command,autoStashBlocking:true});return;}
   if(busy||!walletReady)return;
   busy=true;
   try{
    const before=state;
    await wallet.act({action:'resolveOverlaps',moves:blockers.map(b=>({itemId:b.id,isDefault:b.isDefault,to:null}))});
    acceptWallet(before,'',false);
   }catch(e){showRefusal(e);busy=false;return;}
   busy=false;
   await run(action,text,command);
  }}:null;
  message(`Nền này đang có ${names}. Dời ra khỏi nền trước khi ${verb}.`,null,clearAndContinue);
  return;
 }
 if(connected){if(!walletReady||busy)return;if(!command){message('Thao tác này chỉ dành cho phiên thử trên thiết bị.');return;}busy=true;petControls?.refresh();try{const before=state;await wallet.act(command);playCommandSound(command,before);acceptWallet(before,tutorial?'':text);}catch(e){if(e.definitive){try{await wallet.read();acceptWallet(state,'',false);}catch{}}showRefusal(e);}finally{busy=false;workTrays?.refresh(mode);wizard?.refresh?.();petControls?.refresh();}return;}
 if(busy)return;busy=true;
 const actionKey=key;
 const perform=()=>{if(actionKey!==key)return;try{if(saveAvailable){const raw=gardenStorage.getItem(key);if(raw!==null)state=E.restoreChecked(raw,Date.now());}
 const before=state,after=action(state);if(!after||after.revision===before.revision){playtest.track('action_blocked');message('Không có mục nào đủ điều kiện. Các mục đang bận hoặc thiếu nguyên liệu được giữ nguyên.');return;}
 state=after;playCommandSound(command,before);const juiceEvents=renderer?.react?.(before,after)||[];save();refresh();showRewards(before,after,juiceEvents);if(state.level>before.level)celebrate(before.level,state.level);if(autoZoom&&after.creatures.length>before.creatures.length)camera.focusCreature(after.creatures.length-1);panels?.refresh();const xp=state.xp-before.xp;if(!tutorial)message(text+(xp>0?' +'+num(xp)+' XP.':''));}
 catch(e){playtest.track('action_error',{code:e?.code||'ERR'});message(describeError(e));}};
 try{if(navigator.locks?.request)await navigator.locks.request('lock-'+actionKey,perform);else perform();}finally{busy=false;workTrays?.refresh(mode);wizard?.refresh?.();petControls?.refresh();}
}
function switchSession(next,level){if(connected)return;session=next;key=prefix+'-'+session;selectStorage();if(next==='lab'&&level!==undefined){state=E.testProfile(level,Date.now());saveAvailable=true;saveProblem='';checkSaveSupport();save();}else{loadSession();checkSaveSupport();}const url=new URL(location.href);if(next==='lab')url.searchParams.set('lab','1');else url.searchParams.delete('lab');history.replaceState(null,'',url);location.reload();}
function exportSave(){const blob=new Blob([JSON.stringify(connected?{kind:'garden-emulator-recovery',capturedAt:new Date().toISOString(),snapshot:wallet.snapshot}:state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a',{href:url,download:'hagrid-v05-'+session+'-level-'+state.level+'.json'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function selectCrop(id){seed=id;setMode('plant',true);$('seedTray').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});}
// «Dời chuồng» (level 130): land creatures and the spot each stands on (creature-homes.mjs, same rule as the renderer).
function creatureHomesView(){const land=state.creatures.filter(e=>!E.CREATURE[e.species]?.habitat),stored=storedSet(currentDecorations()),built=new Set((state.built||[]).map(id=>String(typeof id==='object'?id?.id:id)).filter(id=>!stored.has(id)));return {land,built,spots:resolveCreatureHomes(land,currentDecorations()?.creatureHomes,{built})};}
const canArrangeHomes=()=>connected&&walletReady&&!activeTourSnapshot&&state.level>=CREATURE_HOMES_LEVEL&&creatureHomesView().land.length>0;
const canMoveHome=sp=>canArrangeHomes()&&!E.CREATURE[sp]?.habitat&&state.creatures.some(e=>e.species===sp);
function openCreatureHome(sp=species){
 const targetSp=sp&&canMoveHome(sp)?sp:null;
 if(!canArrangeHomes())return;
 const labelOf=s=>CREATURE[s]?.label||s;
 const view=()=>{const v=creatureHomesView();return {v,groups:homeChoices(v.land,v.spots,{built:v.built}),current:targetSp?v.spots[v.land.findIndex(e=>e.species===targetSp)]:-1};};
 openCreatureHomes({el,closeOnBackdrop,iconButton,portrait:s=>petIcon(items,s,40),labelOf,species:targetSp,view,save:async(homes,changed)=>{
  for(let i=0;i<40&&(busy||!walletReady);i++)await new Promise(r=>setTimeout(r,150));
  const beforeRev=state.revision;
  await run(null,`Đã lưu sắp xếp chuồng thú (${changed} vị trí).`,{action:'setCreatureHomes',homes});
  const saved=currentDecorations()?.creatureHomes;
  const ok=Boolean(saved&&Object.entries(homes).every(([k,v])=>saved[k]===v))||state.revision!==beforeRev;
  if(ok&&autoZoom&&targetSp&&Number.isInteger(homes[targetSp]))camera.focusCreature(spotPoint(map,homes[targetSp]));
  return ok;
 }});
}
function selectCreature(id){species=id;petControls?.select(id);setMode('creature');const v=creatureHomesView(),i=v.land.findIndex(e=>e.species===id);if(autoZoom&&i>=0)camera.focusCreature(spotPoint(map,v.spots[i]));$('creatureTray').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});}
function focusPlot(index){selectedPlot=index;setMode(null);camera.focusPlot(index);}
// «Gieo»: the chosen row when it is free, else the first free row of this plot, else of the garden.
function openSow(){
 const now=logical(),stored=storedSet(currentDecorations()),rows=direction==='diagonal'?2:3,free=i=>stored.has('plot_'+(i+1))?-1:openLine(state.plots[i],direction,rows,sowCount,now,E,i===selectedPlot?line:0);
 const at=[selectedPlot,...state.plots.keys()].find(i=>free(i)>=0),moved=at!==undefined&&at!==selectedPlot;
 if(at!==undefined){line=free(at);selectedPlot=at;}
 setMode('plant',true);if(moved)camera.focusPlot(at);else camera.reveal(selectedPlot);
}
// A row was sown: on to the next free row of the plot, or fold the tray when the plot is full.
function afterSow(before){
 if(mode!=='plant'||state.revision===before)return;
 const next=openLine(state.plots[selectedPlot],direction,direction==='diagonal'?2:3,sowCount,logical(),E,line);
 if(next<0||tutorial)setMode(null);else{line=next;sowing=true;refresh();}
}
// One thing at the bottom of the screen: the bar, a tray (`next`) or «Thêm» (main-screen-ui.mjs). null folds the tray.
function setMode(next,sow=false){
 mode=next;sowing=sow;const herd=next==='creature'||next==='craft'&&state.level>=DB.animals[0].level;$('playDock').classList.toggle('pet-mode',herd); // Nuôi and Chế biến share one row of tabs (owner 25/12/2026)
 $('playDock').dataset.tray=next||'';if(next)guideEvent('mode:'+next,false);
 mainScreen.show(next?'tray':'garden');$('trayDone').hidden=next==='plant';
 for(const [id,value] of Object.entries({plantDock:'plant',creatureDock:'creature',craftDock:'craft',buildDock:'build',pondDock:'pond',orchardDock:'orchard'}))$(id).hidden=next!==value;
 refresh();
 const trayId={plant:'seedTray',creature:'creatureTray',craft:'craftTray',build:'buildTray'}[next];$(trayId)?.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function makeTray(container,collection,select){for(const c of collection){const b=button('',()=>select(c.id),{'data-id':c.id,'aria-label':c.label});b.title=c.label;b.append(icon(items,c.id,3,40),el('span',{class:'lock',text:'Cấp '+c.level}),el('span',{class:'owned',text:'✓',hidden:true}));if(container.id==='seedTray')b.replaceChildren(icon(items,c.id,3,40),el('span',{class:'seed-label',text:c.label}),el('span',{class:'seed-tired',hidden:true,'aria-hidden':'true'}),el('span',{class:'seed-count',hidden:!connected,'aria-hidden':'true'}));container.append(b);}}
// a seed tapped at 0 opens a small buy popup for that seed, not the whole store (owner 13/11/2026)
const openSeedStore=ids=>openStore('seed',document.activeElement,[].concat(ids).map(id=>'seed_'+id)); // one seed, or the seeds a «Trồng nhanh» lacks
makeTray($('seedTray'),DB.crops,id=>{selectCrop(id);if(connected&&wallet?.snapshot&&!(wallet.snapshot.garden?.supplies?.seeds?.[id]>0))openSeedStore(id);});
// Item names (owner 13/11/2026): tray items and cost chips are icon-only — a mouse hover or a touch shows the name above the icon.
// So do the picture tiles of a trade, today's festival counts and the reward chips (owner 26/12/2026: the name sat in the toast, far from the tile).
const nameTip=el('div',{class:'name-tip',role:'tooltip',style:'display:none'});const hideNameTip=()=>{nameTip.style.display='none';};$('gameShell').append(nameTip);let nameTipTimer=0; // style, not `hidden`/class: the body observers (☰ placement) must not fire on every hover
const tipTarget=e=>e.target.closest?.('#playDock :is(.dock-cost,.item-tray:not(.pond-tray) button)'); // the Hồ caption names the tapped item; a tip there covered «Câu»
const tileTarget=e=>{const t=e.target.closest?.(':is(.bag-trade,.v24-event-stats) .bag-slot,.reward-chip:is([title],[data-tip]),.reward-chips');return t&&(t.matches('.bag-slot')||!t.closest('button'))?t:null;};
const showNameTip=t=>{if(t.title){t.dataset.tip=t.title;t.removeAttribute('title');}const text=t.dataset.tip;if(!text)return; // the native title would show a second tooltip
 const host=t.closest('dialog')||$('gameShell');if(nameTip.parentNode!==host)host.append(nameTip); // an open dialog covers everything outside it, and Safari cuts the tip at its edge
 nameTip.textContent=text;nameTip.style.display='';const r=t.getBoundingClientRect(),box=host.getBoundingClientRect(),w=nameTip.offsetWidth;
 const left=Math.round(Math.min(Math.max(box.left+6,r.left+r.width/2-w/2),box.right-w-6));nameTip.style.left=left+'px';nameTip.style.setProperty('--at',Math.round(r.left+r.width/2-left)+'px');nameTip.style.top=Math.round(Math.max(6,r.top-nameTip.offsetHeight-6))+'px';
 clearTimeout(nameTipTimer);nameTipTimer=setTimeout(hideNameTip,Math.max(2000,text.length*80));};
$('gameShell').addEventListener('pointerover',e=>{const t=e.pointerType==='mouse'&&(tipTarget(e)||tileTarget(e));if(t)showNameTip(t);});
$('gameShell').addEventListener('pointerout',e=>{const t=e.pointerType==='mouse'&&(tipTarget(e)||tileTarget(e));if(t&&!t.contains(e.relatedTarget))hideNameTip();});
$('playDock').addEventListener('pointerdown',e=>{const t=e.pointerType!=='mouse'&&tipTarget(e);if(t)showNameTip(t);});
$('gameShell').addEventListener('click',e=>{const t=tileTarget(e);if(t)showNameTip(t);}); // not pointerdown: windows scroll
$('gameShell').addEventListener('scroll',hideNameTip,true);

function makeLines(){$('lineButtons').replaceChildren();for(let i=0;i<(direction==='diagonal'?2:3);i++)$('lineButtons').append(button(direction==='diagonal'?(i?'↙':'↘'):String(i+1),()=>{line=i;refresh();},{'aria-label':(direction==='diagonal'?'Đường chéo ':'Hàng ')+(i+1)}));}
for(const b of $('directionButtons').children)b.onclick=()=>{direction=b.dataset.direction;line=Math.min(line,direction==='diagonal'?1:2);makeLines();refresh();};makeLines();
// Owner 06/11/2026: sow one, two or three cells; 1–2 take the free cells of the chosen line.
for(const b of $('sowCountButtons').children)b.onclick=()=>{sowCount=Number(b.dataset.count);refresh();};
// First three minutes (garden-tutorial.mjs). Only a brand-new garden plays it (with a wallet:
// the server's revision 0); local progress is saved per step and never repeats. A replay
// (Hồ sơ) walks the same lines on a timer, saves nothing and runs no game action.
let tutorial=null,guestFed=false,tutorialTimer=0,replay=false,tutorialChecked=false;
const tutorialSkip=button('Bỏ qua',()=>{if(!replay)playtest.track('tutorial_skip',{step:tutorial});finishTutorial(true);},{class:'tutorial-skip',hidden:true,'aria-label':'Bỏ qua hướng dẫn'});
$('gameShell')?.append(tutorialSkip);
// Runs once the scene is drawn and, with a wallet, once the server's garden has arrived.
function setupTutorial(){
 if(tutorialChecked||session==='lab'||!loaded||(connected&&!walletReady))return false;
 tutorialChecked=true;
 const step=tutorialStart(state,{saved:qa&&query.get('tutorial')==='1'?null:loadTutorial(gardenStorage),connected});
 if(step==='done'){saveTutorial(gardenStorage,'done');return false;}
 enterTutorial(step);return true;
}
function letterName(){return connected?wallet?.snapshot?.profile?.username:$('playerName')?.textContent;}
function openHagridLetter(mode='keepsake'){panels?.close();return showHagridLetter({greeting:letterGreeting(letterName()),mode,onDone:mode==='welcome'?()=>{if(tutorial==='letter')enterTutorial('intro');}:null});}
function replayTutorial(){if(tutorial&&!replay)return;finishTutorial(true);replay=true;enterTutorial('letter');}
function tutorialFacts(){const slots=state.plots[TUTORIAL_PLOT]?.slots||[],now=logical(),planted=slots.some(Boolean);return {planted,mature:slots.some(e=>e&&E.growth(e,now).mature),harvested:!planted&&(state.inventory?.pumpkin||0)>0};}
// Glow the first of the given buttons that is actually on screen (the crop card swaps Gieo for Gặt).
function pulse(...ids){document.querySelectorAll('.tutorial-pulse').forEach(n=>n.classList.remove('tutorial-pulse'));const n=ids.map(id=>$(id)).find(b=>b&&b.getClientRects().length&&!b.closest('[hidden]'));n?.classList.add('tutorial-pulse');}
function enterTutorial(step){
 clearTimeout(tutorialTimer);tutorial=replay?step:saveTutorial(gardenStorage,step);document.body.dataset.tutorial=step;if(!replay)playtest.track('tutorial_step',{step});tutorialSkip.hidden=false;pulse(null);
 // Short landscape screens: the preselected pumpkin needs no seed row, and the feed step needs the scene itself.
 const short=matchMedia('(max-height:450px) and (orientation:landscape)').matches;document.body.classList.toggle('tutorial-compact',short);
 if(step==='letter')openHagridLetter('welcome');
 else if(step==='intro'){camera?.overview();camera?.glide?.(frameHagridAndPlot,1600);renderer?.greet?.();tutorialTimer=setTimeout(()=>enterTutorial('plant'),replay?REPLAY_STEP_MS:2600);}
 else if(step==='plant'){selectedPlot=TUTORIAL_PLOT;seed='pumpkin';line=0;setMode('plant',true);requestAnimationFrame(()=>{pulse('plantButton','contextAction');if(short)camera?.glide?.(frameHagridAndPlot,500);});}
 else if(step==='grow'){if(replay)waterTutorialPlot();else tutorialTimer=setTimeout(rushTutorialCrops,900);}
 else if(step==='harvest'){selectedPlot=TUTORIAL_PLOT;line=0;setMode('plant');requestAnimationFrame(()=>{pulse('contextAction','plantButton');if(short)camera?.glide?.(frameHagridAndPlot,500);});}
 else if(step==='feed'){guestFed=false;setMode(null);camera?.glide?.(()=>{const [x,y]=iso(TUTORIAL_GUEST.col,TUTORIAL_GUEST.row);frameHagridWith([[x-40,y-60],[x+40,y+20]]);},1100);}
 else if(step==='owl'){tutorialTimer=setTimeout(()=>{wizard?.openLetter?.('owl');finishTutorial();},1500);}
 // A replay moves on by itself; the real tutorial waits for the player's own plant, harvest and feed.
 const next=replay&&step!=='intro'&&REPLAY_STEPS[REPLAY_STEPS.indexOf(step)+1];
 if(next)tutorialTimer=setTimeout(()=>enterTutorial(next),REPLAY_STEP_MS);
 draw();
}
// Keep Hagrid, his speech bubble and the first plot in view on any screen size.
function frameHagrid(){const [hx,hy]=iso(-2,8);camera.centerAt(hx+40,hy-50,1.6);}
function frameHagridAndPlot(){const scene=renderer?.map||map;frameHagridWith(plotCorners(scene.plots[TUTORIAL_PLOT],scene));}
function frameHagridWith(pts){const [hx,hy]=iso(-2,8),xs=[hx-60,hx+60,...pts.map(q=>q[0])],ys=[hy-130,...pts.map(q=>q[1]),hy+12];camera.frameWorld({left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)+20});}
// Hagrid's tutorial line lives in screen space (fixed 13 px text) and follows his head.
const tutorialBubble=el('div',{class:'tutorial-bubble',role:'status','aria-live':'polite',hidden:true});document.body.append(tutorialBubble);
// Panels stay open to the player mid-tutorial; Hagrid's line and the skip chip step aside
// while one covers the garden (they sit above the popover layer) and come back when it closes.
const tutorialCovered=()=>!$('panel')?.hidden||Boolean(document.querySelector('.store-overlay,.level-celebration:not([hidden]),dialog[open]'));
function placeTutorialBubble(){guideCard.hidden=!guideLesson||tutorialCovered()||Boolean(activeTourSnapshot);if(!guideCard.hidden){const top=mainScreen.top();guideCard.style.bottom=Math.max(8,innerHeight-top+8)+'px';}const covered=Boolean(tutorial)&&tutorialCovered();document.body.classList.toggle('tutorial-covered',covered);const line=tutorial&&!activeTourSnapshot&&!covered?TUTORIAL_LINES[tutorial]:null;if(!line){tutorialBubble.hidden=true;return;}if(tutorialBubble.textContent!==line)tutorialBubble.textContent=line;tutorialBubble.hidden=false;const [x,y]=worldToClient(iso(-2,8)),c=$('world'),k=c.getBoundingClientRect().width/map.width,b=tutorialBubble.getBoundingClientRect(),hud=Math.max(0,...[...document.querySelectorAll('.hud button')].map(e=>e.getBoundingClientRect().bottom));const left=Math.min(Math.max(8,x-22),innerWidth-b.width-8),top=Math.max(hud+6,y-118*k-b.height);tutorialBubble.style.transform=`translate(${Math.round(left)}px,${Math.round(top)}px)`;tutorialBubble.style.setProperty('--tail',Math.round(Math.min(Math.max(10,x-left-4),b.width-16))+'px');}
// «Sổ tay bác Hagrid» (garden-guide.mjs): after the tutorial, one lesson at a time up to level 20.
// Finished ids: the server's garden.tutorial.guide with a wallet, this device's storage without.
const guideEv=new Set(),guideLocal=new Set();let guideLesson=null;
function guideDoneSet(){let saved=[];if(connected)saved=wallet?.snapshot?.garden?.tutorial?.guide||[];else{try{saved=JSON.parse(gardenStorage.getItem('guide')||'[]');}catch{}}return new Set([...saved,...guideLocal]);}
function markGuide(id){if(guideLocal.has(id))return;guideLocal.add(id);if(connected){if(walletReady)wallet.guide(id).catch(()=>{});}else{try{gardenStorage.setItem('guide',JSON.stringify([...guideDoneSet()]));}catch{}}}
function guideEvent(key,sync=true){guideEv.add(key);if(sync)queueMicrotask(syncGuide);}
function guidePulse(selectors){document.querySelectorAll('.tutorial-pulse').forEach(n=>n.classList.remove('tutorial-pulse'));const n=selectors.map(q=>document.querySelector(q)).find(b=>b&&b.getClientRects().length&&!b.closest('[hidden]'));n?.classList.add('tutorial-pulse');}
const guideCard=el('aside',{class:'guide-card',role:'status','aria-live':'polite',hidden:true},[el('b',{class:'guide-title'}),el('p',{class:'guide-line'}),el('div',{class:'guide-actions'},[button('Sổ tay',()=>panels?.show('guide'),{class:'guide-book'}),button('Đã hiểu',()=>{if(guideLesson){markGuide(guideLesson.id);syncGuide();}},{class:'guide-ok primary'})])]);
document.body.append(guideCard);
function guideState(){const done=guideDoneSet();return {lessons:GUIDE,done,level:state?.level||1,current:guideLesson?.id||null};}
function syncGuide(){
 if(!loaded||tutorial||replay||session==='lab'||(connected&&!walletReady)){if(guideLesson){guideLesson=null;guidePulse([]);}return;}
 const facts=guideFacts({E,state,now:logical(),snapshot:connected?wallet.snapshot:null,connected,ev:guideEv}),done=guideDoneSet();
 for(const id of guideAutoDone(state.level,facts,done)){markGuide(id);done.add(id);}
 const next=nextLesson(state.level,facts,done);
 if(next!==guideLesson){guideLesson=next;if(next){guideCard.querySelector('.guide-title').textContent='Sổ tay · Cấp '+next.level+' · '+next.title;guideCard.querySelector('.guide-line').textContent=next.line;}}
 if(next)guidePulse(next.targets);else guidePulse([]);
}
function checkTutorial(){if(!tutorial||replay||tutorial==='letter')return;const next=advanceTutorial(tutorial,tutorialFacts());if(next!==tutorial)enterTutorial(next);}
function waterTutorialPlot(){const filled=state.plots[TUTORIAL_PLOT].slots.map((e,i)=>e?i:-1).filter(i=>i>=0),cells=filled.length?filled:[0,1,2];renderer?.animate?.('water',{plot:TUTORIAL_PLOT,cells});audio.play('care');return filled;}
// Hagrid's one-time "nước phép", exactly as long as the crops still need: local play skips the
// engine clock; with a wallet the server owns time, so it grows them once per account (tutorialGrow).
function rushTutorialCrops(){if(tutorial!=='grow'||replay)return;const now=logical(),slots=state.plots[TUTORIAL_PLOT].slots.filter(Boolean),left=Math.max(0,...slots.map(e=>e.plantedAt+e.growMs-now));const cells=waterTutorialPlot();if(left<=0)checkTutorial();else if(connected)run(null,'Nước phép!',{action:'tutorialGrow',plotIndex:TUTORIAL_PLOT,cells});else run(s=>E.advanceTime(s,Math.ceil(left)),'Nước phép!');}
function feedTutorialGuest(){if(tutorial!=='feed'||guestFed)return;guestFed=true;clearTimeout(tutorialTimer);comboPlay('care');renderer?.animate?.('eat',{species:TUTORIAL_GUEST.species});tutorialTimer=setTimeout(()=>enterTutorial('owl'),1900);draw();}
function finishTutorial(skipped=false){if(!skipped&&!replay)playtest.track('tutorial_step',{step:'done'});clearTimeout(tutorialTimer);document.body.classList.remove('tutorial-compact');document.body.dataset.tutorial='done';tutorial=null;guestFed=false;if(!replay)saveTutorial(gardenStorage,'done');replay=false;tutorialSkip.hidden=true;pulse(null);draw();}
function tutorialRenderOptions(){if(!tutorial)return {};return {speechScale:1.6,muteHagridSpeech:true,tutorialFocus:tutorial==='plant'?{plot:TUTORIAL_PLOT,mode:'plant'}:tutorial==='harvest'?{plot:TUTORIAL_PLOT,mode:'harvest'}:null,guestActor:tutorial==='feed'||tutorial==='owl'?{...TUTORIAL_GUEST,hungry:tutorial==='feed'&&!guestFed}:null};}
function refresh(){
 syncQuestContext();
 if(tutorial)queueMicrotask(checkTutorial);
 queueMicrotask(syncGuide);
 selectedPlot=openPlot(state,currentDecorations(),Math.min(selectedPlot,state.plots.length-1));const now=logical(),slots=state.plots[selectedPlot].slots,c=CROP[seed],n=slots.filter(Boolean).length,types=new Set(slots.filter(Boolean).map(e=>e.species)),info=E.levelInfo(state);
 $('shopButton').disabled=connected&&!walletReady;$('acpButton').hidden=!(connected&&walletReady&&wallet.snapshot?.saleAdmin);
 // Until the wallet answers, `state` is the level-1 placeholder: hide its numbers rather than show a level-500 member «Cấp 1» (audit 19/11/2026).
 $('gameShell').classList.toggle('wallet-waiting',connected&&!walletReady);
 const tanSuc=state.level>E.TAN_SUC_LEVEL,top=state.level===E.MAX_LEVEL;$('levelValue').replaceChildren(...(tanSuc?tanSucMark(state.level-E.TAN_SUC_LEVEL):[String(state.level)]));$('levelValue').classList.toggle('is-tan-suc',tanSuc);$('xpText').textContent=top?'Đã đạt cấp '+E.MAX_LEVEL:num(info.xpInLevel)+' / '+num(info.xpToNext)+' XP';$('levelButton').style.setProperty('--xp',(top?100:Math.min(100,info.xpInLevel/info.xpToNext*100)).toFixed(1));$('levelButton').setAttribute('aria-label','Hồ sơ · '+E.levelLabel(state.level)+' · '+$('xpText').textContent);
 syncSupplies();syncGoal();
 $('levelButton').dataset.level=state.level;$('levelButton').dataset.xp=state.xp;$('levelButton').title=connected?(walletReady?WALLET_TEXT.title:WALLET_TEXT.connecting):(session==='lab'?'Phiên thử · ':'')+(saveAvailable?'Đã lưu trên thiết bị':'Chưa lưu được');
 $('plotLabel').textContent=(selectedPlot+1)+'/'+state.plots.length;const plotTired=currentSoil()?.[selectedPlot]?.tired;$('plotsButton').setAttribute('aria-label','Thửa '+(selectedPlot+1)+' / '+state.plots.length+' · '+n+'/9 ô'+(plotTired<1?' · '+tiredLabel(plotTired):''));
 for(const b of $('seedTray').querySelectorAll('[data-id]')){const locked=CROP[b.dataset.id].level>state.level;b.hidden=locked;b.classList.toggle('locked',locked);b.setAttribute('aria-pressed',b.dataset.id===seed);const count=wallet?.snapshot?.garden.supplies.seeds[b.dataset.id]||0;b.querySelector('.seed-count').textContent=count;b.querySelector('.seed-count').classList.toggle('is-none',!count);b.title=CROP[b.dataset.id].label+' · chín sau '+hours(realHours(CROP[b.dataset.id],state.level));const tag=seedTiredTag(currentSoil(),selectedPlot,b.dataset.id),tired=b.querySelector('.seed-tired');tired.hidden=!tag;tired.textContent=tag;b.setAttribute('aria-label',CROP[b.dataset.id].label+(connected?' · '+count+' hạt':'')+(tag?' · '+tiredLabel(currentSoil()[selectedPlot].seeds[b.dataset.id]):''));}

 [...$('directionButtons').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.direction===direction));[...$('lineButtons').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===line));[...$('sowCountButtons').children].forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.count)===sowCount));
 $('seedOptionsButton').title='Cách gieo · '+({horizontal:'Ngang',vertical:'Dọc',diagonal:'Chéo'})[direction]+' · Hàng '+(line+1);$('seedOptionsButton').setAttribute('aria-label',$('seedOptionsButton').title);
 const sow=sowCells(),occupied=sow.length<sowCount||sow.some(i=>slots[i]),cooling=sow.some(i=>state.plots[selectedPlot].cooldowns[i]>now);
 const typeCap=types.size>=3&&!types.has(seed),seedsLeft=wallet?.snapshot?.garden.supplies.seeds[seed]||0,waterLeft=waterPer(seed)?Math.floor((wallet?.snapshot?.garden.supplies.water||0)/waterPer(seed)):Infinity;
 const plantAction=plantingAction({loaded,connected,walletReady,unlocked:c.level<=state.level,occupied,cooling,typeCap,seedsLeft,waterLeft,count:sowCount});
 $('plantButton').dataset.restock=plantAction.restock;$('plantButton').disabled=plantAction.disabled;
 setAction($('plantButton'),{icon:plantAction.restock||'sow',label:plantAction.disabled?plantAction.text:plantAction.restock?'Mua':'Gieo ×'+sowCount,text:plantAction.title});
 // «Gieo cả thửa» (owner 13/11/2026, level 130+): every free cell of this plot with the chosen crop, line by line on the server.
 const fill=state.level>=FILL_PLOT_LEVEL&&c.level<=state.level?fillPlotPlan({state,plotIndex:selectedPlot,species:seed,supplies:fillSupplies(),now}):null;
 $('fillPlotButton').hidden=!fill?.free;
 $('fillPlotButton').disabled=!loaded||(connected&&!walletReady)||busy||Boolean(workTrays?.isRunning())||!fill?.steps.length;
 // Nothing to sow: say why on its face, in the plant button's order (kinds before seeds before water).
 const fillWhy=!fill?.free||fill.steps.length?'':typeCap?'Đủ 3 loại':fill.seeds[seed]?'Hết hạt':fill.water?'Hết nước':'';
 if(fill?.free){const b=$('fillPlotButton');b.textContent=fillWhy||'Cả thửa';b.title=`Gieo cả thửa ${selectedPlot+1} · ${fill.free} ô trống · ${c.label}${fillWhy?' · '+fillWhy:''}`;b.setAttribute('aria-label',b.title);}
 // «Gieo cả vườn» (owner 28/11/2026, level 250+, Bùa chăm vườn huyền thoại): multi-crop even split across all open plots.
 // Below that level the button shows while days won with «Bí rợ bự chảng» run (owner 30/12/2026).
 const sowUntil=Number(wallet?.snapshot?.garden?.premium?.passes?.sow_charm||0);
 const sowOpen=state.level>=SOW_ALL_LEVEL||sowUntil>Date.now()?countOpenGardenPlots(state,currentDecorations()?.storedBuildings,now):null;
 const sowActive=!connected||sowUntil>Date.now();
 if($('plantAllButton')){
  const showSowAll=Boolean(sowOpen?.freeCells);
  $('plantAllButton').hidden=!showSowAll;
  $('plantAllButton').disabled=!loaded||(connected&&!walletReady)||busy||Boolean(workTrays?.isRunning());
  $('plantAllButton').classList.toggle('is-vip-locked',!sowActive);
  if(showSowAll){
   const b=$('plantAllButton');b.textContent='Cả vườn';b.title=sowActive?`Gieo cả vườn · ${sowOpen.openPlots} thửa (${sowOpen.freeCells} ô trống)`:'Gieo cả vườn · Cần Bùa chăm vườn huyền thoại (Cửa hàng › Cao cấp)';b.setAttribute('aria-label',b.title);
   if(!sowActive&&!$('plantAllButton').querySelector('.vip-lock-pip')){
    const pip=pixelIcon('lock',1);pip.classList.add('vip-lock-pip');$('plantAllButton').append(pip);
   }
  }
 }
 $('cropCareButton').disabled=!loaded||!chosen().some(i=>slots[i]&&!E.growth(slots[i],now).mature)||(connected&&(!walletReady||busy||careLeft()<1));
 $('replantButton').disabled=!loaded||!state.plots[selectedPlot].patterns.length;
 const allReady=state.plots.reduce((sum,p)=>sum+p.slots.filter(e=>e&&E.growth(e,now).mature).length,0);$('readyCount').textContent=allReady;$('readyCount').hidden=!allReady;$('harvestTool').disabled=!loaded;$('harvestTool').classList.toggle('is-idle',!allReady);
 const remaining=slots.filter(Boolean).filter(e=>!E.growth(e,now).mature).map(e=>e.plantedAt+e.growMs-now);
 $('selectionHint').textContent=(session==='lab'?'THỬ · ':'')+(mode==='creature'?'':'Thửa '+(selectedPlot+1)+' · '+n+'/9 ô · '+types.size+'/3 loại'+(remaining.length?' · chín sau '+duration(Math.min(...remaining)):cooling?' · Đất vừa nhổ đang chờ':n?' · Có cây chín':' · Chọn hàng rồi gieo'));
 if(connected&&mode==='plant')$('selectionHint').textContent='Hạt '+(wallet.snapshot?.garden.supplies.seeds[seed]||0)+' · Nước tưới '+(wallet.snapshot?.garden.supplies.water||0)+' · '+$('selectionHint').textContent;
 $('selectionDetail').textContent=$('selectionHint').textContent;
 const deckHero=$('seedDeckHero');
 if(deckHero){
  const targetCells=new Set(sowCells()),lineSet=new Set(chosen()),plotObj=state.plots[selectedPlot];
  const mini=el('div',{class:'seed-mini-grid',role:'img','aria-label':`Xem trước Thửa ${selectedPlot+1}`},Array.from({length:9},(_,i)=>{
   const cell=plotObj?.slots?.[i],mature=cell&&E.growth(cell,now).mature,cool=plotObj?.cooldowns?.[i]>now;
   const cls='seed-mini-cell'+(targetCells.has(i)?' is-target':lineSet.has(i)?' is-line':'')+(mature?' is-mature':cell?' is-crop':cool?' is-cool':'');
   return el('span',{class:cls});
  }));
  const seedQty=connected?(wallet.snapshot?.garden.supplies.seeds[seed]||0):null;
  const waterQty=connected?(wallet.snapshot?.garden.supplies.water||0):null;
  const timeText=remaining.length?`Chín sau ${duration(Math.min(...remaining))}`:cooling?'Đất đang hồi':n?'Có cây chín':'Sẵn sàng gieo';
  deckHero.replaceChildren(
   mini,
   el('div',{class:'seed-deck-stats'},[
    el('div',{class:'seed-deck-stat'},[el('small',{text:'Thửa chọn'}),el('strong',{text:`Thửa ${selectedPlot+1} · ${n}/9 ô`})]),
    el('div',{class:'seed-deck-stat'},[el('small',{text:'Trạng thái'}),el('strong',{text:timeText})]),
    ...(seedQty!==null?[
     el('div',{class:'seed-deck-stat'},[el('small',{text:`Hạt ${labels[seed]||seed}`}),el('strong',{text:num(seedQty)})]),
     el('div',{class:'seed-deck-stat'},[el('small',{text:'Nước tưới'}),el('strong',{text:num(waterQty)})]),
    ]:[
     el('div',{class:'seed-deck-stat'},[el('small',{text:'Loại cây'}),el('strong',{text:`${types.size}/3 loại`})]),
     el('div',{class:'seed-deck-stat'},[el('small',{text:'Hạt đang chọn'}),el('strong',{text:labels[seed]||seed})]),
    ]),
   ]),
  );
 }
 $('selectionHint').textContent=mode==='plant'&&cooling?'Đất đang hồi phục':'';
 petControls?.refresh();
 $('creatureTool').hidden=state.level<DB.animals[0].level;
 const inventoryCount=khoCount();$('harvestCount').textContent=inventoryCount>=1000?Math.floor(inventoryCount/1000)+'k':num(inventoryCount);$('inventoryButton').setAttribute('aria-label','Mở kho · '+num(inventoryCount)+' vật phẩm');$('harvestCount').hidden=inventoryCount===0;
 const readyBuilds=state.construction.filter(j=>j.readyAt<=now).length;$('buildReady').hidden=!readyBuilds;$('buildReady').textContent=readyBuilds;
 if(connected&&$('boostButton')){$('boostButton').disabled=!walletReady||busy||(wallet.snapshot?.garden.supplies.boost||0)<1||chosen().some(i=>!slots[i]||E.growth(slots[i],now).mature||(wallet.snapshot?.garden.boostedCropIds||[]).includes(slots[i].id));}
 if(connected&&$('springButton')){const n=wallet.snapshot?.garden.supplies.spring||0;$('springButton').lastChild.textContent='Suối thần ×'+n;const uses=wallet.snapshot?.daily?.springUses;$('springButton').title='Nước suối thần: cả thửa chín và gặt luôn'+(uses?' · hôm nay còn '+Math.max(0,uses.cap-uses.used)+'/'+uses.cap+' chai':'');$('springButton').hidden=n<1&&state.level<30;$('springButton').disabled=!walletReady||busy||n<1||!slots.some(Boolean);}
 if(connected&&$('fertilizeButton')){const soil=currentSoil()?.[selectedPlot],bags=state.inventory?.produce_mooncalf||0,b=$('fertilizeButton');b.hidden=!(soil&&(soil.tired<1||Object.keys(soil.seeds||{}).length));b.lastChild.textContent=soil?.fed?'Đã bón':'Bón phân ×'+num(bags);b.title='Phân bón trăng đóng gói: đất thửa '+(selectedPlot+1)+' bớt mệt một vụ · mỗi thửa một lần một ngày';b.disabled=!walletReady||busy||bags<1||Boolean(soil?.fed);}if($('soilGuideButton'))$('soilGuideButton').hidden=state.level<SOIL_GUIDE.level;
 if(connected&&$('mealBoostButton')){const meal=owned(species)?.meal;$('mealBoostButton').title='Nước phép'+(!meal||meal.readyAt<=now?' · chỉ dùng khi bé đang ăn':'');$('mealBoostButton').disabled=!walletReady||busy||(wallet.snapshot?.garden.supplies.boost||0)<1||!meal||meal.readyAt<=now||(wallet.snapshot?.garden.boostedCropIds||[]).includes(meal.id);}
 if(connected)refreshPremiumControls({snapshot:wallet.snapshot,state,species,now,ready:walletReady&&!busy,items});
 syncKeeperTitleBadge();
 syncHudV20Buttons();
 $('world').dataset.summary=JSON.stringify({level:state.level,xp:state.xp,plots:state.plots.length,creatures:state.creatures.length,readyCrops:allReady,beds:E.housingCapacity(state),session,revision:state.revision,atmosphere:atmosphereMode,weather:weatherMode,event:eventMode,keeperTitle:currentKeeperTitle().badge,totalAffinity:currentAffinitySummary().totalAffinityLevels,tourId:activeTourSnapshot?.tour?.id||null});
 syncPond();syncOrchard();workTrays?.refresh(mode);wizard?.refresh();placeCare($('plantDock').classList.contains('is-care'));dockControls?.refresh();tickTimers();draw();
}
function careLeft(){const f=wallet?.snapshot?.daily?.freeActions?.care;return f?f.cap-f.used:0;}
function shortHours(h){const m=Math.round(h*60),H=Math.floor(m/60),r=m%60;return !m?'0':m<60?m+'p':!r&&H>=24&&H%24===0?(H/24)+'n':H+'g'+(r?String(r).padStart(2,'0'):'');}
// Four player resources (docs/economy-audit.md §5): Galleons, Nước tưới (+ nước phép), Kho, XP.
// Kho holds seeds, crops, rations and creature products; its count rides on the Kho button.
function khoCount(){const seeds=connected?Object.values(currentSupplies().seeds||{}).reduce((a,b)=>a+(Number(b)||0),0):0;return seeds+Object.values(state.inventory).reduce((a,b)=>a+b,0);}
// Local play (no wallet): water and seeds are free, so show ∞ instead of a misleading 0.
function syncSupplies(){const sup=currentSupplies(),water=connected?num(sup.water||0):'∞',magic=sup.boost||0;$('waterValue').textContent=water;$('magicValue').textContent=num(magic);$('magicCounter').hidden=!connected||state.level<6;$('suppliesButton').classList.toggle('res-free',!connected);$('suppliesButton').setAttribute('aria-label',(connected&&!$('galleonCounter').hidden?say(num(getGalleons())+(contest?' gals · ':' Galleons · ')):'')+(connected?water+' nước · '+num(magic)+' nước phép':'Nước tưới và hạt miễn phí')+' · mở cửa hàng');fitPurse();}
// One line in the purse pill (audit 19/11/2026: 927.889.868 G on a 361px frame cut Nước phép off): first «927 Tr», then, if
// still too long, Nước phép leaves the pill rather than being cut (it is on the shop and meal buttons), then «12 N» water. Full numbers in the label.
function fitPurse(){const pill=$('suppliesButton'),over=()=>pill.scrollWidth>pill.clientWidth;if($('galleonCounter').hidden)return;const g=purse(getGalleons());$('walletValue').textContent=num(g);if(over())$('walletValue').textContent=COMPACT_GALLEONS.format(g);if(over())$('magicCounter').hidden=true;if(over())$('waterValue').textContent=COMPACT_GALLEONS.format(currentSupplies().water||0);}
// A phone with a long balance leaves the goal chip little room: its words go rather than show cut in half (26/12/2026).
function fitGoal(){const chip=$('nextGoal'),label=chip.querySelector('.goal-label');if(!label)return;chip.classList.remove('is-tight');chip.classList.toggle('is-tight',label.scrollWidth>label.clientWidth);}
{const watch=new ResizeObserver(fitGoal);for(const e of document.querySelectorAll('.hud,.hud .hud-res'))watch.observe(e);}
// Always-visible next goal (next-goal.mjs): [what is missing] → [what it opens].
let goal=null,goalKey='';
function goalIcon(id,scale=2){return id==='xp'?pixelIcon(id,scale):items.has(id)?icon(items,id,3,16*scale):pixelIcon(DB.crops.some(c=>c.id===id)?'seed':'feed',scale);}
function goalSnapshot(){return activeTourSnapshot||!connected||!walletReady?null:wallet.snapshot;}
function syncGoal(){
 goal=activeTourSnapshot?null:nextGoal(E,state,goalSnapshot(),Date.now()+serverOffset);const chip=$('nextGoal');chip.hidden=!goal;if(!goal)return;
 const key=JSON.stringify(goal);if(key===goalKey)return;goalKey=key;requestAnimationFrame(fitGoal);
 const t=goal.target;chip.dataset.tier=goal.tier;chip.classList.toggle('has-tally',Boolean(t.kind==='task'&&goal.count));chip.classList.toggle('goal-urgent',goal.tier==='urgent');
 if(t.kind==='task'){
  // A daily or a waiting thing: its icon, n/m when it has one, the label on wide screens.
  const count=goal.count?goal.count.n+'/'+goal.count.m:'';
  chip.replaceChildren(pixelIcon(t.icon,2),...(count?[el('b',{class:'goal-count goal-tally',text:count})]:[]),el('span',{class:'goal-label',text:goal.label}));
  chip.classList.toggle('goal-ready',goal.tier==='reward');chip.setAttribute('aria-label','Mục tiêu gần: '+goal.label+(count?' · '+count:'')+' · giữ để xem Hôm nay');chip.title=goal.label+(count?' · '+count:'');return;
 }
 const targetIcon=t.kind==='pen'?pixelIcon('pen'):t.kind==='plot'?pixelIcon('plot'):t.kind==='level'?pixelIcon('xp'):icon(items,t.id,3,32);
 const needText=goal.need?num(goal.need.n)+' '+(goal.need.id==='xp'?'XP':labels[goal.need.id]||goal.need.id):'Sẵn sàng';
 chip.replaceChildren(...(goal.need?[goalIcon(goal.need.id),el('b',{class:'goal-count',text:num(goal.need.n)})]:[]),pixelIcon('arrow',1),targetIcon,el('span',{class:'goal-label',text:goal.label}));
 chip.classList.toggle('goal-ready',!goal.need);chip.setAttribute('aria-label','Mục tiêu gần: '+goal.label+' · '+(goal.need?'cần ':'')+needText);chip.title=goal.label+' · '+(goal.need?'cần ':'')+needText;
}
// A tap goes to the place that moves the goal: the plot, the cauldron, the build tray, the pen, or the daily's own box.
function followGoal(){if(!goal)return;playtest.track('goal',{route:goal.route,tier:goal.tier});followRoute(goal.route,goal.need?.id||goal.creature);}
function followRoute(route,id){
 if(route==='craft'){setMode('craft');return;}
 if(route==='build'){setMode('build');return;}
 if(route==='creature'){selectCreature(id||goal.target.id);return;}
 if(route==='missions'){missions.open();return;}
 if(route==='visits'){panels.show('tour');return;}
 if(route==='trade'){openTrade();return;}
 if(route==='orchard'){setMode(currentOrchard()?'orchard':'build');return;}
 if(route==='fire'){$('fireNotice')?.querySelector('button')?.focus();return;}
 if(route==='duty'){openDuty();return;}
 if(route==='owl'){wizard?.openLetter('owl');return;}
 if(route==='mail'){openMail();return;}
 if(route==='orders'||route==='cup'){hagridWork.open(route);return;}
 if(route==='pumpkin'){focusPumpkinYard();openPumpkinBox();return;}
 if(route==='guests'){if(guestWho()&&!currentGuests()?.today?.met)guestTap();else openGuestBook();return;}
 if(route==='mystery'){openMystery();return;}
 if(route==='works'||route==='stamps'){openWorksBox(route==='stamps'?'stamps':'project');return;}
 if(route==='gnome'){camera?.overview();gnomeHint();return;}
 if(route==='pond'){setMode('pond');return;}
 if(id&&CROP[id]&&CROP[id].level<=state.level)seed=id;
 const ready=state.plots.findIndex(p=>p.slots.some(e=>e&&E.growth(e,logical()).mature)),stored=storedSet(currentDecorations()),free=state.plots.findIndex((p,i)=>!stored.has('plot_'+(i+1))&&p.slots.some(e=>!e));
 focusPlot(ready>=0?ready:free>=0?free:selectedPlot);
}
// Long-press (or right-click) on the chip: the «Hôm nay» card; the click that ends a long-press is swallowed.
function bindGoalPress(chip){
 let timer=0,held=false;const open=()=>{guideEvent('today');return openToday({snapshot:goalSnapshot(),now:Date.now()+serverOffset,follow:r=>followRoute(r)});};
 chip.addEventListener('pointerdown',()=>{held=false;clearTimeout(timer);timer=setTimeout(()=>{held=open();},500);});
 for(const ev of ['pointerup','pointerleave','pointercancel'])chip.addEventListener(ev,()=>clearTimeout(timer));
 chip.addEventListener('contextmenu',e=>{e.preventDefault();if(!held&&!document.querySelector('dialog.today-sheet[open]'))open();});
 chip.addEventListener('click',e=>{if(held){held=false;e.stopImmediatePropagation();e.preventDefault();return;}followGoal();});
}
function tickTimers(){const now=logical();document.querySelectorAll('[data-until]').forEach(e=>{const remaining=Number(e.dataset.until)-now;e.textContent=remaining<=0?'Sẵn sàng nhận':(e.dataset.prefix||'')+duration(remaining);e.classList.toggle('ready-text',remaining<=0);});document.querySelectorAll('[data-ready-button]').forEach(e=>e.disabled=Number(e.dataset.readyButton)>now);}
// In HPVN the member's garden is the server's: draw nothing until it arrives (no placeholder garden, no ground built twice).
// Under HPVN's cover the frame is hidden, and Chrome runs a covered cross-origin frame's requestAnimationFrame about
// once a second: the ground from the store waited ~0.5 s for a frame, then 'shown' waited up to 1 s more (3026,
// 07/12/2026: ticks at 0.13, 1.33, 2.35 s). A timer draws until the garden is shown; 'shown' goes at once.
// Tải nhanh (24/12/2026): what the first picture does not need comes after it. The panels' stylesheet goes once the ground
// is on screen; a tray's images once that tray shows, the closed trays' once the garden's art is in (15 s at most).
let restLoaded=false,firstDrawAt=0;
function loadTheRest(now=false){
 if(restLoaded||!now&&!renderer)return;
 firstDrawAt||=performance.now();
 restLoaded=now||renderer.artSettled()||performance.now()-firstDrawAt>15000;
 if(restLoaded||renderer.groundShown())loadPanelStyles();
 releaseImages(!restLoaded);
}
function bootDraws(){if(!hpvnNonce)return;const boot=setInterval(()=>{if(gardenShown)return clearInterval(boot);if(!document.hidden)draw();},80);}
function draw(clock=performance.now()){if(hpvnNonce&&!walletReady)return;const renderState=activeTourSnapshot?activeTourSnapshot.state:tidyView?.state??state;const renderAtmo=activeTourSnapshot?activeTourSnapshot.atmosphereMode:atmosphereMode;const renderWeather=activeTourSnapshot?activeTourSnapshot.weatherMode:weatherMode==='clear'&&!currentWinter()?.active&&currentDayWeather()?.today==='rain'?'rain':weatherMode;const renderEarnedRot=activeTourSnapshot?activeTourSnapshot.decorationRotations:{...(state?.decorationRotations||{}),...earnedDecorRotations};renderer?.render(renderState,{friendsKit,xmasKit,xmas:activeTourSnapshot?activeTourSnapshot.visit?.xmas||null:connected&&walletReady?wallet.snapshot?.xmas:null,visitSnowman:activeTourSnapshot?activeTourSnapshot.visit?.snowman||null:null,allFriends:query.get('friends')==='all',labelScale:1/(camera?.scale?.()||1),norbert:!activeTourSnapshot&&connected&&walletReady&&!!wallet.snapshot?.mood?.norbert,elfWork:activeTourSnapshot?[]:(connected&&walletReady?wallet.snapshot?.elves?.jobs?.map(j=>j.kind):null)||[],selectedPlot,line:activeTourSnapshot?[]:mode==='plant'?chosen():[],now:Date.now(),clock:(!motionEnabled||motionMedia.matches)?0:clock,animationClock:clock,propsVisible,grid,gardenName,plotNames:plotNames&&!tidyView,decorations:tidyView?.decorations??currentDecorations(),decorationRotations:renderEarnedRot,creatureFacings:currentCreatureFacings(),creatureAffinities:currentCreatureAffinities(),creatureCoats:currentCreatureCoats(),winter:currentWinter(),winterKit,previewDecoration,previewLayout,atmosphereMode:renderAtmo,weatherMode:renderWeather,eventMode:activeTourSnapshot?.eventMode||eventMode,fire:currentFire(),duty:dutyRender(),grass:grassRender(),roam:roamRender(),gnomes:gnomeRender(),pumpkin:pumpkinRender(),works:worksRender(),guest:guestRender(),mystery:mysteryRender(),hidden:hiddenRender(),nightPond:nightRender(),shelf:shelfRender(),skillMarks:currentSkillMarks(),tiredPlots:tiredPlots(currentSoil()),pond:activeTourSnapshot?activeTourSnapshot.visit?.pond||null:currentPond(),orchard:activeTourSnapshot?activeTourSnapshot.visit?.orchard||null:connected&&walletReady?wallet.snapshot?.orchard||null:null,...(activeTourSnapshot?{}:tutorialRenderOptions())});loadTheRest();placeTutorialBubble();if(hpvnNonce&&walletReady&&!gardenShown&&renderer?.groundShown?.()){gardenShown=true;parent.postMessage({channel:'hpvn-game',nonce:hpvnNonce,action:'shown'},'*');}const stage=renderer?.growthStage?.();if(stage&&(!connected||walletReady)&&stage.id!==lastGardenStage){const previous=lastGardenStage;lastGardenStage=stage.id;syncGardenTitleReadout();$('plotsButton').title='Giai đoạn '+stage.id+'/'+GARDEN_STAGES.length+' · '+stage.name;if(!activeTourSnapshot&&previous&&stage.id>previous){camera?.overview();message('Khu vườn đã mở rộng · '+stage.name+'.');}}}
const elfTaps={};
// Knits (and so the wage box) open with Giỏ đan của Hermione.
const ELF_CARE_LEVEL=DB.recipes.find(r=>r.id==='elf_sock').level;
camera=setupCamera({viewport:$('cameraViewport'),canvas:$('world'),map,iso,plotCorners,getRenderer:()=>renderer,getSelectedPlot:()=>selectedPlot,notify:message,onTap:(x,y)=>{if(mapTap)return mapTap(x,y);if(mainScreen.foldMore())return true;if(!renderer?.pick?.(x,y))return tapSkyFirework(x,y);},getDragTarget:()=>mapTap?.drag||gnomeDrag,onPick:cell=>{playtest.track('tap',{kind:cell.kind||'plot'});if(cell.kind==='night-visitor'){nightTap(cell);return;}if(cell.kind==='guest'){guestTap();return;}if(cell.kind==='hidden'){weekAct({op:'find'});return;}if(cell.kind==='decoration'&&cell.itemId==='ev_keepsake_shelf'&&(activeTourSnapshot||mode!=='build')&&currentShelf()){openShelf();return;}if(activeTourSnapshot){if(cell.kind==='elf'&&cell.id==='xmas-snowman'&&activeTourSnapshot.tour?.member){tapFriendSnowman();return;}if(cell.kind==='pumpkin'){pumpkinVisitTap();return;}if(cell.kind==='works'){openWorksBox();return;}if(cell.kind==='creature'){audio.play('care');renderer?.animate('care',{species:cell.species});message(`🐾 Đang ghé thăm ${CREATURE[cell.species]?.label||cell.species} tại vườn của ${activeTourSnapshot.tour.ownerName}.`);return;}if(cell.kind==='keepsake'){audio.play('levelUp');message(`🏆 Đài kỷ vật ${CREATURE[cell.species]?.label||cell.species} (×${cell.count}) của ${activeTourSnapshot.tour.ownerName}.`);return;}message(`🧭 Đang tham quan ${activeTourSnapshot.tour.title} · Nhấn "Chăm giúp" trên thanh điều hướng để nhận quà!`);return;}if((cell.kind||'plot')==='plot'&&document.body.dataset.slot==='garden'&&currentGrass().includes(cell.plot)){tapGrass(cell.plot);return;}if(cell.kind==='pumpkin'){openPumpkinBox();return;}if(cell.kind==='works'){openWorksBox();return;}if(cell.kind==='orchard'&&currentOrchard()){setMode('orchard');if(Number.isInteger(cell.spot))orchardDock?.selectPit?.(cell.spot);if(cell.open==='brew')orchardBrewModal?.open();else if(cell.open==='shake')orchardShakeModal?.open();return;}if(cell.kind==='pond'&&currentPond()?.tier){setMode('pond');if(cell.section)pondDock?.show?.(cell.section);return;}if(cell.kind==='decoration'&&mode!=='build'){const rx=triggerDecorToy(cell.itemId,cell.xy,decorAssets.get(cell.itemId)?.label||cell.itemId);audio.play(rx.sound);if(!decorMenu(cell.itemId))message(rx.text);return;}if(['decoration','earned-decoration','pond','keepsake'].includes(cell.kind)){const id=cell.itemId||'keepsake:'+cell.species;if(mode!=='build'&&decorMenu(id))return;setMode('build');workTrays.selectDecor(id);return;}if(cell.kind==='elf'&&cell.id?.startsWith?.('mystery-')){mysteryTap(cell.id.slice(8));return;}if(cell.kind==='wizard'&&cell.id==='gardener'&&currentMystery()?.away){openMystery();return;}if(cell.kind==='wizard'){audio.play('owl');wizard?.visit(cell.id);return;}if(cell.kind==='elf'&&cell.id==='xmas-hearth'){audio.play('owl');openXmas();return;}if(cell.kind==='elf'&&cell.id==='xmas-snowman'){tapOwnSnowman();return;}if(cell.kind==='elf'&&cell.id?.startsWith?.('xmas-drift-')){tapSnowdrift(Number(cell.id.slice(11)));return;}if(cell.kind==='elf'&&cell.id==='xmas-santa-gnome'){tapSantaGnome();return;}if(cell.kind==='elf'&&cell.id==='norbert'){audio.play('care');renderer?.cheerElf?.('norbert');setTimeout(()=>openMoodCare('norbert'),500);return;}if(cell.friend){audio.play('care');friendsKit.tapFriend(cell.id,elfTaps[cell.id]=(elfTaps[cell.id]||0)+1,{snapshot:connected&&walletReady&&wallet.snapshot,claim:serverClaim,say:message,line:renderer.say,cheer:renderer.cheerElf});return;}if(cell.kind==='elf'){audio.play('care');renderer?.cheerElf?.(cell.id);elfTaps[cell.id]=(elfTaps[cell.id]||0)+1;renderer?.say?.(cell.id,elfLine(cell.id,elfTaps[cell.id]-1));if(connected&&walletReady&&state.level>=ELF_CARE_LEVEL)setTimeout(openElfCare,700);return;}if(cell.kind==='creature'&&cell.guest){feedTutorialGuest();return;}if(cell.kind==='creature'&&!cell.guest&&moodOf(cell.species)?.roamUntil<=Date.now()+serverOffset&&moodOf(cell.species)?.roamUntil){roamHome(cell.species);return;}if(cell.kind==='creature'){selectCreature(cell.species);handlePetCreature(cell.species);return;}if(dutyTap(cell.plot))return;selectedPlot=cell.plot;if(direction==='horizontal')line=Math.floor(cell.index/3);else if(direction==='vertical')line=cell.index%3;else if([0,8].includes(cell.index))line=0;else if([2,6].includes(cell.index))line=1;else if(cell.index!==4)message('Ô này không nằm trên đường chéo.');setMode('plant');camera.reveal(cell.plot);}});
function openVisualLayout(){
 return openGardenLayout({
  panels,E,layoutSlots,camera,iso,run,draw,
  getState:()=>state,
  getStage:()=>renderer?.growthStage?.(),
  preview:val=>{previewLayout=val;draw();},
 });
}
panels=createPanels({storeAllDecor:connected?()=>storeAllDecor():null,getKeepsakes:keepsakeView,openGuide:openSoilGuide,setDefaultDecorVisibility,placeDefault:(id,label)=>{panels.close();openDefaultDecoration({id,label});},getGuide:guideState,E,items,labels,layoutSlots,decorAssets,getDecorations:currentDecorations,openDecorate:openDecoration,quickRotateDecor:async(itemId,facing)=>{const spot=decorSpot(currentDecorations(),itemId),blocked=spot&&decorSpotProblem(spot[0],spot[1],{map,stage:renderer?.growthStage?.(),state,decorations:currentDecorations(),itemId,facing,asset:decorAssets.get(itemId),iso,assetOf:id=>decorAssets.get(id)});if(blocked){message(`Không xoay tại chỗ được: ${blocked} Bấm «Đặt» để dời món sang chỗ khác.`);return;}const prior=structuredClone(currentDecorations()??{});localDecorRotations[itemId]=facing;persistPrefs();audio.play('rotate');recordFestivalAction('rotate');wizard?.recordQuestAction?.('rotate');const at=decorSpot(currentDecorations(),itemId);if(wallet&&at){try{const before=state;await wallet.act({action:'placeDecoration',...decorPlaceFields(prior,itemId,at,facing)});acceptWallet(before,'',false);}catch(e){showRefusal(e);return;}}syncHudV20Buttons();draw();const turned=`Đã xoay sang ${facing==='right'?'Góc nhìn qua phải ↗':'Góc hiện tại ↖'}.`;if(wallet&&at)offerDecorUndo(prior,itemId,turned);else message(turned);},getEarnedDecorRotations:()=>({...state?.decorationRotations,...earnedDecorRotations}),rotateEarnedDecoration,getCreatureFacings:currentCreatureFacings,rotateCreatureFacing,getAffinityMap:()=>currentAffinitySummary().bySpeciesMap,openVisualLayout,openDecorDock:()=>{panels.close();setMode('build');workTrays.selectDecor(null);},getPostcard:postcardOptions,getAtmosphere:()=>atmosphereConfig(atmosphereMode),cycleAtmosphere,onSetAtmosphere:setAtmosphere,getWeather:()=>weatherConfig(weatherMode),cycleWeather,onSetWeather:setWeather,getEvent:()=>eventConfig(eventMode),onApplyEventTheme:applyEventTheme,onClaimEventMilestone:handleClaimEventMilestone,onClaimDailyQuest:handleClaimDailyQuest,onClaimGrandChest:handleClaimGrandChest,onPetCreature:handlePetCreature,onPetHerd:handlePetHerd,openCreature:sp=>connected?openMoodCare(sp):selectCreature(sp),onClaimAffinityGift:handleClaimAffinityGift,getActiveTourId:()=>activeTourSnapshot?.tour?.id||null,startTour,stopTour,helpTour,memberVisits:connected?close=>renderMemberVisits({level:state.level,helpers:wallet?.snapshot?.helpers||[],mailUnread:wallet?.snapshot?.mailUnread||0,mailRecent:wallet?.snapshot?.mailRecent||[],giftsWaiting:wallet?.snapshot?.giftsWaiting||0,openMail:()=>{close();openMail();},asks:state.level>=GIFT_LEVEL?askTab:null,load:data=>wallet.visit(data),onVisit:(uid,queue)=>{close();startVisit(uid,queue);}}):null,getAchievementExtra,canArrangeHomes,openCreatureHomes:()=>{openCreatureHome(null);},getXmas:()=>(connected&&walletReady?wallet.snapshot?.xmas||null:null),openXmas:connected?()=>{panels.close();openXmas();}:null,openElfCare:connected?()=>{panels.close();openElfCare();}:null,getGardenName:activeGardenName,openRenameGarden:()=>openRenameGarden(),onSelectTitle:handleSelectTitle,onClaimAchievement:handleClaimAchievement,getSoundEnabled:()=>audio.enabled,toggleAudio,shareToFloo,getState:()=>state,getGardenStage:()=>renderer?.growthStage?.(),run,notify:message,selectCrop,selectCreature,focusPlot,camera,getSelection:()=>({selectedPlot,cells:chosen(),seed,species}),getSession:()=>({session,qa,saveAvailable,saveProblem,connected,isPreview:!!wallet?.isPreview}),getSupplies:currentSupplies,getGalleons,openStore:f=>openStore(f),openProfile:connected?null:()=>{panels.close();profileUI.show();},openHagridLetter:()=>openHagridLetter('keepsake'),replayTutorial,switchSession,exportSave,getViewPreferences:()=>({motionEnabled,systemReducedMotion:motionMedia.matches,propsVisible,grid,gardenName,plotNames,autoZoom,graphics:graphicsPref,graphicsLevel}),setGraphics,toggleMotion:()=>{if(motionMedia.matches)return false;motionEnabled=!motionEnabled;persistPrefs();syncMotionPreference();draw();return motionEnabled;},toggleProps:()=>{propsVisible=!propsVisible;persistPrefs();draw();return propsVisible;},toggleGrid:()=>{grid=!grid;persistPrefs();draw();return grid;},toggleGardenName:()=>{gardenName=!gardenName;persistPrefs();draw();return gardenName;},togglePlotNames:()=>{plotNames=!plotNames;persistPrefs();draw();return plotNames;},toggleAutoZoom:()=>{autoZoom=!autoZoom;persistPrefs();return autoZoom;},tickTimers,exportPlaytest:playtest.enabled?exportPlaytest:null});
const hagridWork=createHagridWork({getSnapshot:()=>(connected&&walletReady?wallet.snapshot:null),deliver:orderId=>serverClaim({action:'deliverOrder',orderId}),challenge:fields=>serverClaim({action:'challenge',...fields}),setFrame:async frameKey=>{try{return await wallet.frame(frameKey);}catch(e){showRefusal(e);return {ok:false};}},items,notify:message,cupGardens:()=>state.level>=10?wallet.visit({tab:'cup'}).then(r=>r.cup):null,cupVisit:uid=>startVisit(uid)});
// Admin-only: the ACP module loads when an admin first opens it (25.0 speed budget).
const saleAcp={open(){import('./garden-sale-acp-ui.mjs?v=27.1.34').then(m=>{saleAcp.open=m.createSaleAcp({call:data=>wallet.sales(data),notify:message}).open;saleAcp.open();}).catch(e=>message('Không mở được ACP: '+e.message));}};
// «Gia tinh trông vườn» panel, loaded on the first elf tap (25.0 speed budget).
let elfCare=null,quickSkills=null,endgamePanel=null;
async function openElfCare(tab){
 elfCare??=(await import('./garden-elves-ui.mjs?v=27.1.34')).createElfCare({
  getSnapshot:()=>(connected&&walletReady?wallet.snapshot:null),
  fill:(itemId,amount)=>serverClaim({action:'fillElfWages',itemId,amount}),
  act:cmd=>serverClaim({action:'elf',...cmd}),
  openKnit:()=>panels.show('craft',{filter:'knit'}),
  labelOf:id=>CREATURE[id]?.label||id,
  items,notify:message,
 });
 elfCare.open(tab);
}
async function openQuickSkills(){
 if(!connected||!walletReady)return;
 quickSkills??=(await import('./garden-skills-quick-ui.mjs?v=27.1.34')).createQuickSkills({
  getSnapshot:()=>wallet.snapshot,
  useSkill:(s,target)=>serverClaim({action:'skill',species:s,...(target===undefined?{}:{target})}),
  setAuto:auto=>serverClaim({action:'skillConfig',auto}),
  labelOf:s=>E.CREATURE[s]?.label||'Norbert',
  notify:message,
 });
 quickSkills.open();
}
async function openEndgame(tab){
 if(!connected||!walletReady)return;
 endgamePanel??=(await import('./garden-endgame-ui.mjs?v=27.1.34')).createEndgamePanel({
  getSnapshot:()=>wallet.snapshot,
  actEndgame:cmd=>serverClaim({action:'endgame',...cmd}),
  actAlchemy:cmd=>serverClaim({action:'alchemy',...cmd}),
  setFrame:async frameKey=>{try{return await wallet.frame(frameKey);}catch(e){showRefusal(e);return {ok:false};}},
  labelOf:id=>labels[id]||E.CROP[id]?.label||E.CREATURE[id]?.label||id,
  items,notify:message,
 });
 endgamePanel.open(tab);
}
// «Chăm bé» (25.0 S4): mood and this cycle's interactions, imported on first open (speed budget).
let moodCare=null;
async function openMoodCare(sp=species){
 if(!connected||!walletReady)return;
 moodCare??=(await import('./garden-mood-ui.mjs?v=27.1.34')).createMoodCare({getSnapshot:()=>wallet.snapshot,tend:(s,kind)=>serverClaim({action:'tendCreature',species:s,kind}),useSkill:(s,target)=>serverClaim({action:'skill',species:s,...(target===undefined?{}:{target})}),usePremium:id=>serverClaim({action:'usePremium',itemId:id}),openStore:id=>openStore('all',document.activeElement,id),openGuide:tab=>openSoilGuide(tab,keepsakeView()),items,notify:message,
  onSkill:r=>{renderer?.animate(r.species==='merfolk'?'sing':'care',{species:r.species});skillMarksAt=0;petControls?.refresh();},
  labelOf:s=>E.CREATURE[s]?.label||'Norbert',bondOf:s=>wallet.snapshot?.bonding?.creatures?.find(c=>c.species===s)?.level||1,
  getBond:sp=>currentAffinitySummary().entries.find(e=>e.species===sp),pet:sp=>handlePetCreature(sp),claimGift:handleClaimAffinityGift,
  // What the pet tray used to carry as buttons of their own.
  looks:sp=>E.CREATURE[sp]&&owned(sp)?[['replay','Xoay',()=>rotateCreatureFacing(sp)],['star','Đổi màu',()=>cycleCreatureCoat(sp)],...(canMoveHome(sp)?[['pen','Dời chuồng',()=>{moodCare.close();openCreatureHome(sp);}]]:[])]:[],
  onTended:r=>{if(r.species!=='norbert')renderer?.animate(r.kind==='ride'?'ride':'care',{species:r.species});petControls?.refresh();}});
 moodCare.open(sp);
}
const missions=createMissions({itemIcon:(id,size)=>items.has(id)?icon(items,id,3,size):null,getSnapshot:()=>(connected&&walletReady?wallet.snapshot:null),claim:missionId=>serverClaim({action:'claimMission',missionId}),skip:missionId=>serverClaim({action:'skipMission',missionId}),claimBacklog:()=>serverClaim({action:'claimMissionBacklog'}),claimEvent:taskId=>serverClaim({action:'claimDayEvent',taskId}),notify:message,week:weekPanel,book:bookPanel});
{const showPanel=panels.show;panels.show=(name,...rest)=>{playtest.track('panel',{name:String(name)});guideEvent('panel:'+name);return showPanel(name,...rest);};}
// In HPVN on a phone Floo rides the dock (like 7 Potters): the shell's floating bubble covered the
// dock's right end. The shell answers with the home-bar inset the sandbox cannot read; the dock pads by it.
// While touring the visit card carries the Floo button instead (garden-visits-ui.mjs).
// Docking resizes the frame (the shell drops its home-bar padding), which calls this again: it only
// sends a change when the wanted state differs, so the resize settles instead of looping.
let flooRail=0;
async function syncFlooDock(){
 if(!wallet?.host)return;
 const touring=document.body.classList.contains('touring'),answer=await wallet.host('floo-dock',{on:flooDocked}),want=answer?.phone===true;
 document.documentElement.style.setProperty('--host-inset-bottom',(want?Number(answer.inset)||0:0)+'px');
 $('flooTool').hidden=!want;
 if(want!==flooDocked){flooDocked=want;if(touring)syncTourBanner();if(!want){wallet.host('floo-dock',{on:false});return;}}
 if(!want)return;
 // full-screen Floo stops above the tool rail, so the Floo button stays on screen to close it
 await new Promise(requestAnimationFrame);
 const rail=touring?tourBanner.getBoundingClientRect():$('mainBar').getBoundingClientRect();
 if(rail.height)flooRail=Math.ceil(innerHeight-rail.top); // under an open tray the bar has no box: its last height still holds
 wallet.host('floo-dock',{on:true,height:flooRail});
}
if(wallet?.host){
 let resizeTimer;
 addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(syncFlooDock,200);});
 let touring=false;
 new MutationObserver(()=>{if(document.body.classList.contains('touring')!==touring){touring=!touring;syncFlooDock();}}).observe(document.body,{attributes:true,attributeFilter:['class']});
 const showModal=HTMLDialogElement.prototype.showModal;
 HTMLDialogElement.prototype.showModal=function(){if(flooOpen)afterFloo.push(()=>{if(this.isConnected&&!this.open)showModal.call(this);});else showModal.call(this);};
 wallet.onFloo=open=>{flooOpen=open&&flooDocked;if(!flooOpen)for(const run of afterFloo.splice(0))run();};
 // the shell toggles: a second tap closes Floo; any other dock tool closes it too
 $('flooTool').onclick=()=>wallet.host('floo-open');
 $('mainBar').addEventListener('click',e=>{if(!$('flooTool').hidden&&e.target.closest?.('button:not(#flooTool)'))wallet.host('floo-close');},true);
 syncFlooDock();
 // HPVN's ☰ (owner 01/11/2026: it sat on the visit banner and every panel): the shell puts it under the
 // HUD row, the duty/weather chips stand beside it, and it hides while a panel, dialog, the store or decor placing covers the garden.
 document.body.classList.add('in-host');
 let navSent='',navFrame=0;
 const placeHostNav=()=>{navFrame=0;
  const bottom=Math.max(0,...['levelButton','suppliesButton'].map($).filter(n=>n&&!n.hidden&&n.offsetParent).map(n=>n.getBoundingClientRect().bottom));
  const nav={hidden:tutorialCovered()||document.body.classList.contains('placing-decor'),top:Math.round(bottom+8)},key=JSON.stringify(nav);
  if(key!==navSent){navSent=key;wallet.host('nav',nav);}};
 const soonHostNav=()=>{navFrame||=requestAnimationFrame(placeHostNav);};
 new MutationObserver(soonHostNav).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open']});
 addEventListener('resize',soonHostNav);soonHostNav();
}
$('sowTool').onclick=openSow;$('creatureTool').onclick=()=>{setMode('creature');petControls.open();};
$('plantButton').onclick=async()=>{const restock=$('plantButton').dataset.restock;if(restock)return restock==='seed'?openSeedStore(seed):openStore(restock);const cells=sowCells(),before=state.revision;await run(s=>E.plant(s,selectedPlot,cells,seed,Date.now()),'Đã gieo '+cells.length+' hạt '+CROP[seed].label+'.',{action:'plant',plotIndex:selectedPlot,cells,species:seed});afterSow(before);};
// var: refresh() may run before this line (then the button stays hidden until the next refresh).
var FILL_PLOT_LEVEL=130,fillSupplies=()=>connected?wallet?.snapshot?.garden?.supplies:null;
$('fillPlotButton').onclick=async()=>{const before=state.revision;await workTrays.runPlan(()=>fillPlotPlan({state,plotIndex:selectedPlot,species:seed,supplies:fillSupplies(),now:logical()}));afterSow(before);};
if($('plantAllButton'))$('plantAllButton').onclick=async()=>(await import('./garden-sow-all-ui.mjs?v=27.1.34')).openSowAllDialog({
 state,getState:()=>state,items,wallet,connected,decorations:currentDecorations(),initialSeed:seed,now:logical(),busy:busy||Boolean(workTrays?.isRunning()),
 onBuyCharm:connected?()=>buyStoreItem('sow_charm',1):null,
 onOpenStore:tab=>openStore(tab,$('plantAllButton')),
 onOpenSeedStore:ids=>openSeedStore(ids),
 onPlantAll:async(speciesList,plan)=>{
  const summary=[...plan.bySpecies.entries()].filter(([,v])=>v.cells>0).map(([sp,v])=>`${v.cells} ${CROP[sp]?.label||sp}`).join(', ');
  const msg=`Đã gieo toàn vườn ${plan.plannedCells} ô (${summary}).`;
  const before=state.revision,done=await run(s=>plan.steps.reduce((cur,st)=>E.plant(cur,st.plotIndex,st.cells,st.species,Date.now()),s),msg,{action:'plantAll',species:speciesList});afterSow(before);return done;
 },
});
$('replantButton').onclick=async()=>{const before=state.revision;await run(s=>E.replant(s,selectedPlot,Date.now()),'Đã gieo lại các hàng đủ điều kiện.',{action:'replant',plotIndex:selectedPlot});afterSow(before);};
// Gặt: harvests every ripe crop and says what came in; with nothing ripe it shows the row that ripens first.
$('harvestTool').onclick=()=>{
 const now=logical(),ripe={};let count=0,soon=null;
 state.plots.forEach((plot,index)=>plot.slots.forEach(e=>{if(!e)return;if(E.growth(e,now).mature){ripe[e.species]=(ripe[e.species]||0)+1;count++;return;}const left=e.plantedAt+e.growMs-now;if(!soon||left<soon.left)soon={left,index};}));
 if(!count){
  if(!soon){message('Chưa có cây nào đang lớn · chọn Gieo để trồng.');return;}
  selectedPlot=soon.index;camera?.focusPlot?.(soon.index);refresh();
  message(`Chưa có cây chín · Thửa ${soon.index+1} chín sau ${duration(soon.left)}.`);return;
 }
 return run(s=>E.harvest(s,null,null,Date.now()),`Đã gặt ${count} cây: `+Object.entries(ripe).map(([id,n])=>`${n} ${CROP[id].label}`).join(', ')+'.',{action:'harvest'});
};
$('adoptButton').onclick=()=>run(s=>E.adopt(s,species,Date.now()),CREATURE[species].label+' đã về vườn. Hãy cho ăn để bắt đầu lớn.',{action:'adopt',species});
const feedPet=id=>run(s=>E.feed(s,id,Date.now()),'Đã cho '+CREATURE[id].label+' ăn.',{action:'feed',species:id});
const claimPet=id=>run(s=>E.claimAnimals(s,id,Date.now()),'Đã nhận kết quả chăm sóc '+CREATURE[id].label+'.',{action:'claimAnimals',species:id});
$('feedButton').onclick=()=>feedPet(species);$('claimAnimalButton').onclick=()=>claimPet(species);
for(const [id,name]of Object.entries({levelButton:'profile',plotsButton:'plots',inventoryButton:'inventory',tourButton:'tour',postcardButton:'postcard',guideButton:'guide',settingsButton:'settings'}))$(id).onclick=()=>panels.show(name);
// Tiles that need the member's wallet stay out of «Thêm» without one.
for(const [id,open]of Object.entries({tradeButton:openTrade,elvesButton:()=>openElfCare(),skillsButton:()=>openQuickSkills(),workButton:()=>{hagridWork.open();guideEvent('panel:work');},endgameButton:()=>openEndgame()})){$(id).hidden=!connected;$(id).onclick=open;}
$('dutyButton').onclick=()=>openDuty();$('renameButton').hidden=false;$('renameButton').onclick=()=>openRenameGarden();$('acpButton').onclick=()=>saleAcp.open();
globalThis.hpvnCoin?.onChange(()=>{$('galleonCounter').firstElementChild.replaceWith(pixelIcon('coin',1));refresh();panels?.refresh();}); // the wallet answered after the page opened: say every sum again
window.addEventListener('storage',e=>{if(connected)return;if(e.key!==gardenStorage.storageKey||!e.newValue||busy)return;try{const raw=gardenStorage.getItem(key);if(!raw)return;state=E.restoreChecked(raw,Date.now());refresh();panels.refresh();message('Đã cập nhật tiến độ từ tab còn lại.');}catch{message('Bản lưu ở tab khác không hợp lệ; giữ phiên đang mở.');}});
petControls=setupPetControls({E,items,labels,getPetsLeft:sp=>currentAffinitySummary().entries.find(e=>e.species===sp)?.petsLeftToday??null,getMood:sp=>moodOf(sp)?.mood,getFavourite:moodOf,getState:()=>state,getSpecies:()=>species,getNow:logical,getReady:()=>loaded&&(!connected||walletReady)&&!busy,onSelect:selectCreature,getMode:()=>mode,
 onGroup:group=>{if(mode!=='craft')return;const eater=group==='owned'&&petControls.eaterOf(workTrays.recipeOutput());setMode('creature');if(eater)selectCreature(eater.species);},
 getDishAction:(id,n)=>workTrays?.dishAction(id,n)??null,cookDish:(id,n)=>workTrays.cookDish(id,n),openFood:view=>openStore('food',$('petCook'),view.config.feed,view.shortage),
 onHerd:async(kind,steps=[])=>{if(kind==='gift')return run(s=>E.claimAnimals(s,null,Date.now()),'Đã nhận quà cả đàn.',{action:'claimAnimals'});if(steps.length)await workTrays.runPlan(()=>({steps,quiet:true,later:{},seeds:{},water:0,growing:[],other:{}}));await run(s=>E.feed(s,null,Date.now()),steps.length?`Đã nấu ${steps.length} món, cả đàn đang ăn.`:'Cả đàn đang ăn.',{action:'feed'});},
 onHelp:help=>help==='build'?setMode('build'):help==='pond'?setMode(currentPond()?'pond':'build'):panels.show('roadmap')});
workTrays=setupWorkTrays({E,items,labels,getEater:feed=>petControls.eaterOf(feed),onEat:id=>petControls.eaterOf(CREATURE[id].feed)?.phase==='ready'?claimPet(id):feedPet(id),getLoved:()=>petControls.lovedRecipes(),onBusy:()=>refresh(),getSupplies:()=>connected?wallet?.snapshot?.garden?.supplies:null,notify:(text,action)=>message(text,null,action),openSeedStore,openStore,getState:()=>state,getReady:()=>loaded&&(!connected||walletReady)&&!busy,run,showPanel:name=>panels.show(name),getGalleons,decor:{getDecorations:currentDecorations,getAssets:()=>decorAssets,openDecorate:openDecoration,openStore,getState:()=>state,getRotations:()=>({...state?.decorationRotations,...earnedDecorRotations}),setDefaultVisible:setDefaultDecorVisibility,openDefault:openDefaultDecoration,focusDecor,getOverlaps:currentOverlaps,onResolveOverlaps:connected?resolveGardenOverlaps:null,getTidy:tidyOp,openTidy:connected&&!contest?openTidy:null,...(contest&&!contest.entry?{addCopy:addContestCopy,submit:openContestSubmit}:{})}});
$('craftTool').onclick=()=>setMode('craft');$('petCookTab').onclick=()=>{const dish=petControls.dish();if(dish)workTrays.selectRecipe(dish);setMode('craft');};$('buildTool').onclick=()=>setMode('build');
// Garden expansion phase 1 «Hồ nuôi» (docs/garden-expansion-plan.md §2.1): the «Hồ» dock from level 130 with the wallet's
// snapshot.pond (server pond core); fishing is one tap a day. A tap on the built pond opens the dock.
// «Ấn kỷ vật», «Dùng ngay» (owner 18/11/2026): the server's view (garden-keepsake-core); null offline.
function keepsakeView(){return connected&&walletReady?wallet.snapshot?.keepsakes||null:null;}
function currentPond(){return !activeTourSnapshot&&connected&&walletReady&&state.level>=POND_LEVEL?wallet.snapshot?.pond||null:null;}
var serverOffset=0,pondDock,castGame; // var: refresh() may run before these lines
pondDock=createPondDock({dock:$('pondDock'),items,act:(command,text)=>['net','harvest'].includes(command.kind)?pondCall(command).then(r=>{if(r.ok){audio.play('harvest');message(pondReceiptText(r.receipt?.pond)||text);}}):run(null,text,command),openCast:()=>castGame.open(),care:sp=>selectCreature(sp),openNight:()=>openNightPond(),openStore:id=>openStore('all',document.activeElement,[id]),
 buy:async(id,packs)=>{if(!walletReady||busy)return false;busy=true;try{const before=state;await wallet.buy(id,packs);audio.play('buy');acceptWallet(before,'');return true;}catch(e){if(e.definitive){try{await wallet.read();acceptWallet(state,'',false);}catch{}}showRefusal(e);return false;}finally{busy=false;}}}); // «Mua & gieo»: the store's own purchase, then the pond commands
/** The server's clock, right after an answer: countdowns stay true on a device whose clock is off. */
function syncClock(){const sn=wallet?.snapshot?.serverNow;if(Number.isFinite(sn))serverOffset=sn-Date.now();}
function pondCall(command){return serverClaim(command,null);}
castGame=createCastGame({host:$('gameShell')||document.body,items,serverNow:()=>Date.now()+serverOffset,book:()=>currentPond()?.book,
 start:async()=>{const running=currentPond()?.cast?.token;if(running&&running.expiresAt>Date.now()+serverOffset)return running;
  if(!walletReady||busy)return null;busy=true;
  try{const before=state;const snap=await wallet.act({action:'pond',kind:'castStart'});serverOffset=(snap.serverNow??Date.now())-Date.now();acceptWallet(before,'');return snap.receipt?.pond?.token||snap.pond?.cast?.token||null;}
  catch(e){if(e.reason==='cast-running'&&e.details?.token)return e.details.token;showRefusal(e);return null;}finally{busy=false;}},
 cast:async tapMs=>{const r=await pondCall({action:'pond',kind:'cast',tapMs});if(!r.ok)return null;audio.play('harvest');return r.receipt?.pond||{};}});
$('pondTool').onclick=()=>setMode('pond');
function syncPond(){if(!pondDock)return;const pond=currentPond();$('pondTool').hidden=!pond;if(!pond){if(mode==='pond')setMode(null);return;}
 const now=Date.now()+serverOffset,ripe=(pond.lots||[]).filter(l=>l&&(l.ripe||l.readyAt<=now)).length;$('pondReady').hidden=!ripe;$('pondReady').textContent=ripe;
 if(mode!=='pond')return;
 const owned=[...new Set(state.creatures.filter(e=>E.POND_SPECIES.has(e.species)).map(e=>e.species))],creatures=(owned.length?owned:['grindylow']).filter(sp=>CREATURE[sp]).map(sp=>{const g=petControlState({E,state,species:sp,now:logical()}),cfg=CREATURE[sp];return{species:sp,label:cfg.label,feed:cfg.feed,have:g.have,badge:g.badge,locked:g.phase==='locked',readyAt:g.phase==='eating'?g.animal.meal.readyAt:null};});
 pondDock.render({pond,state,level:state.level,now,rong:state.inventory?.produce_grindylow||0,fed:Boolean(wallet.snapshot.keepsakes?.feedUsed),seeds:wallet.snapshot.garden.supplies.seeds||{},catalog:wallet.snapshot.catalog,galleons:getGalleons(),
  buildChoice:buildChoice(POND_TIERS[0],state,logical(),DB.expansions,getGalleons()),creatures});}
// Garden expansion phase 3: «Vườn Cây Cổ Thụ» dock, «Rung cây hái lộc» mini-game & «Hầm ủ quả» workshop.
function currentOrchard(){return !activeTourSnapshot&&connected&&walletReady?wallet.snapshot?.orchard||null:null;}
var orchardDock,orchardShakeModal,orchardBrewModal;
orchardShakeModal=createOrchardShakeModal({
 host:$('gameShell')||document.body,getOrchard:currentOrchard,serverNow:()=>Date.now()+serverOffset,
 onBeat:band=>audio.play(band==='sweet'?'levelUp':band==='zone'?'harvest':'tap'),
 start:()=>serverClaim({action:'orchard',kind:'shakeStart'},null).then(r=>r.ok?r.receipt?.orchard?.token:null),
 shake:taps=>serverClaim({action:'orchard',kind:'shake',taps},null).then(r=>{if(r.ok){audio.play(r.receipt?.orchard?.rank==='perfect'?'levelUp':'harvest');return r.receipt?.orchard;}return null;}),
});
orchardBrewModal=createOrchardBrewModal({
 host:$('gameShell')||document.body,getOrchard:currentOrchard,getInventory:()=>state.inventory,
 brew:recipe=>serverClaim({action:'orchard',kind:'brew',recipe},null).then(r=>{if(r.ok){audio.play('levelUp');message(orchardBrewText(r.receipt?.orchard));}return r;}),
});
orchardDock=createOrchardDock({
 dock:$('orchardDock'),onBuy:()=>openStore('sapling'),
 onQuickBuy:async (itemId,sapling,spot)=>{try{await buyStoreItem(itemId,1,true);await run(null,`Đã mua & trồng cây ở hố ${spot+1}.`,{action:'orchard',kind:'plant',spot,sapling});}catch(err){message(err?.message||'Không thể mua cây non lúc này.');}},
 onShake:()=>orchardShakeModal.open(),
 onBrew:()=>orchardBrewModal.open(),
 act:(command,text)=>command.kind==='harvest'?serverClaim(command,null).then(r=>{if(r.ok){audio.play(r.receipt?.orchard?.golden?.length?'levelUp':'harvest');message(orchardHarvestSummary(r.receipt?.orchard)||orchardHarvestText(r.receipt?.orchard?.items)||text);}}):run(null,text,command),
});
function edgeTodo(){return !activeTourSnapshot&&connected&&walletReady?edgeProgress(wallet.snapshot?.edge,state.level):null;}
$('orchardTool').onclick=()=>{const todo=edgeTodo();if(!todo)return setMode('orchard');workTrays?.selectBuild(todo.next);setMode('build');};
function syncOrchard(){if(!orchardDock)return;const orchard=currentOrchard(),todo=edgeTodo();$('orchardTool').hidden=!orchard&&!todo;if(!orchard){$('orchardReady').hidden=!todo;$('orchardReady').textContent=todo?.text||'';if(mode==='orchard')setMode(null);return;}
 const now=Date.now()+serverOffset,ripe=orchardRipeCount(orchard,now),shakeOpen=Boolean(orchard.shake?.available);
 $('orchardReady').classList.toggle('is-ripe',Boolean(ripe||shakeOpen));$('orchardReady').hidden=!ripe&&!shakeOpen;$('orchardReady').textContent=ripe?ripe:'★';
 if(mode==='orchard')orchardDock.render({orchard,now,inventory:state.inventory,catalog:wallet.snapshot?.catalog,galleons:getGalleons()});
 if(orchardBrewModal?.dialog?.open)orchardBrewModal.render();}
// Native touch/trackpad scrolling; a mouse wheel moves only this overflowing tray.
for(const tray of document.querySelectorAll('.item-tray,.sow-seeds'))tray.addEventListener('wheel',event=>{
 const tray=event.currentTarget;if(event.ctrlKey||event.shiftKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY)||tray.scrollWidth<=tray.clientWidth)return;
 event.preventDefault();tray.scrollLeft+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?tray.clientWidth:1);
},{passive:false});
wizard=setupWizardUI({openGreenhouse,E,items,getState:()=>state,getSelection:()=>({selectedPlot,cells:chosen(),seed,species,mode,sowing}),getRenderer:()=>renderer,getReady:()=>loaded&&(!connected||walletReady)&&!busy,run,message,panels,camera,setMode,focusPlot,onGrantOwlReward:grantOwlReward,onClaimDailyQuest:handleClaimDailyQuest,onClaimGrandChest:handleClaimGrandChest,onClaimBonusChest:handleClaimBonusChest,getLetterGift:reopen=>missions.letterGift(reopen)});
dockControls=setupGardenControls({items,getWeather:()=>activeTourSnapshot?.weatherMode||weatherMode});
dockControls.refresh();
// Owner 16/11/2026: the garden opens close on Hagrid (the whole-garden view is the house button).
refresh();frameHagrid();touchGardenDay();
const addV=f=>(!f?f:f.includes('?')?f:`${f}?v=24.0`);
let lastClock=0;
function applyInitialView(){
 const tourParam=query.get('tour');
 if(tourParam)startTour(tourParam);
 const view=query.get('view');if(!view)return;
 const l=$('owlLetter');if(l?.open)l.close();
 if(view==='inventory')panels.show('inventory');
 else if(view==='store')openStore();
 else if(view==='roadmap')panels.show('roadmap');
 else if(view==='collection')panels.show('collection');
 else if(view==='almanac')panels.show('almanac');
 else if(view==='achievements')panels.show('achievements');
 else if(view==='tour')panels.show('tour');
 else if(view==='events')panels.show('events');
 else if(view==='layout')openVisualLayout();
 else if(view==='postcard'&&loaded)openPostcard();
 else if(view==='owl')wizard.openLetter('owl');
 else if(view==='decor'&&loaded&&walletReady){const item=decorAssets.get('decor_broom_rack')||decorAssets.values().next().value;if(item)openDecoration(item);}
}
// HPVN's game frame forbids fetch (CSP connect-src in an opaque sandbox); its copy ships the manifest as a script.
(window.FARM_DECOR_MANIFEST?Promise.resolve(window.FARM_DECOR_MANIFEST):fetch('./decor-assets-manifest.json?v=27.1.34').then(r=>{if(!r.ok)throw Error('Thiếu bộ tranh trang trí.');return r.json();})).then(manifest=>{const itemsV=manifest.items.map(a=>({...a,file:addV(a.file),frames:Array.isArray(a.frames)?a.frames.map(addV):undefined,rightFile:addV(a.rightFile),rightFrames:Array.isArray(a.rightFrames)?a.rightFrames.map(addV):undefined}));decorAssets.clear();for(const a of itemsV)decorAssets.set(a.id,a);return createGarden($('world'),{decorAssets:itemsV,quality:graphicsLevel,winterFiles:()=>winterSoon&&winterKit?.WINTER_FILES,groundHost:hpvnNonce?op=>wallet.host('ground',op):null});}).then(r=>{renderer=r;loaded=true;setTimeout(loadFriendsKit,10000);if(!winterSoon)setTimeout(loadWinterKit,5000);refresh();frameHagrid();panels?.refresh();hpvnBridge.notifyReady({level:state.level,atmosphereMode,weatherMode,eventMode,keeperTitle:currentKeeperTitle().badge});if((query.get('view')==='decor'||query.get('view')==='layout'||query.get('view')==='postcard'||query.get('view')==='events'||query.get('tour'))&&walletReady)applyInitialView();if(!setupTutorial()){const canCare=state.plots.some(p=>p.slots.some(e=>e&&!E.growth(e,E.nowFor(state,Date.now())).mature))&&(!connected||walletReady&&careLeft()>0);const text=saveProblem||(session==='lab'?'Phiên thử cấp '+state.level:canCare?'Chạm cây để chăm.':'');if(text)message(text);}if(walletReady)syncHelpers('');let last=0;function frame(t){requestAnimationFrame(frame);if((t-last>=QUALITY[graphicsLevel].frameMs||gnomeBusy())&&!document.hidden){last=t;lastClock=t;const t0=performance.now();draw(t);if(graphicsSamples&&(gardenShown||!hpvnNonce))sampleGraphics(performance.now()-t0,t);}}requestAnimationFrame(frame);bootDraws();setInterval(()=>{if(!document.hidden)refresh();},1000);}).catch(e=>{message('Không mở được cảnh vườn: '+e.message);console.error(e);loadTheRest(true);if(hpvnNonce&&!gardenShown){gardenShown=true;parent.postMessage({channel:'hpvn-game',nonce:hpvnNonce,action:'shown'},'*');}}); // lift HPVN's cover so the error shows (tải nhẹ 07/12/2026)

// Hagrid's letters go out on the level-up that crosses their level, never from storage: inside HPVN localStorage is
// an in-memory stand-in (index.html), so a «seen» flag there is gone on the next visit and the letter came back.
let celebrationFocus=null,tanSucLetterDue=false,dutyLetterDue=false;
const DUTY_LEVEL=130;
function celebrate(from,to){
 if(flooOpen)return void afterFloo.push(()=>celebrate(from,to));
 if(from<E.TAN_SUC_LEVEL&&to>=E.TAN_SUC_LEVEL)tanSucLetterDue=true;
 if(from<DUTY_LEVEL&&to>=DUTY_LEVEL)dutyLetterDue=true;
 playtest.track('level_up',{level:to});
 audio.play('levelUp');
 const list=$('unlockList');list.replaceChildren();
 // What opened, as icon tiles (game-panels.css); the burst replays on every level-up and stays still with reduced motion.
 // Server gift (garden-action-core): +1 nước phép per level reached up to 19; Season 2: MARK_BOOST at each mark from 600.
 const marks=Math.max(0,Math.floor(to/E.MARK_STEP)-Math.floor(Math.max(from,E.LAST_ROW_LEVEL)/E.MARK_STEP));
 const gift=connected?Math.max(0,Math.min(to,19)-from)+marks*E.MARK_BOOST:0;if(gift)list.append(el('li',{title:'Quà bác Hagrid'},[pixelIcon('boost',2),el('span',{text:'+'+gift+' Nước phép'})]));
 // Past level 500 only the marks and the level reached are listed (an HPH jump to 10,000 is not 9,500 tiles).
 for(let l=from+1;l<=to;l++){if(l>E.LAST_ROW_LEVEL&&l<to&&l%E.MARK_STEP)continue;const row=E.levelRow(l);list.append(el('li',{title:'Cấp '+row.level+': '+row.unlock},[levelUnlockVisual(row,DB,items,48).visual,el('span',{text:row.unlock.split(/[;·]/)[0]})]));}
 const card=$('levelCelebration');$('celebrationLevel').replaceChildren(...(to>E.TAN_SUC_LEVEL?tanSucMark(to-E.TAN_SUC_LEVEL):[String(to)]));$('celebrationTitle').textContent=to>E.TAN_SUC_LEVEL?'Bậc Tận Sức '+(to-E.TAN_SUC_LEVEL)+'!':'Lên cấp '+to+'!';celebrationFocus=document.activeElement;card.classList.remove('is-bursting');card.hidden=false;void card.offsetWidth;card.classList.add('is-bursting');$('closeCelebration').focus();
}
function closeCelebration(){$('levelCelebration').hidden=true;celebrationFocus?.focus();if(tanSucLetterDue){tanSucLetterDue=false;wizard.openLetter('tanSuc');}else if(dutyLetterDue){dutyLetterDue=false;dutyUi().then(m=>showHagridLetter({greeting:m.DUTY_LETTER.greeting,mode:'gift',letter:m.DUTY_LETTER}));}}
$('closeCelebration').onclick=closeCelebration;
$('levelCelebration').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeCelebration();}if(e.key==='Tab'){e.preventDefault();$('closeCelebration').focus();}});
$('petButton')?.after(button('Chăm bé',()=>{openMoodCare(species);},{id:'moodButton','aria-label':'Chơi, chăm sóc, dạy trò'}),button('Xong sớm',null,{id:'mealFastButton',hidden:true}),button('Về',null,{id:'mealBackButton','data-meal-back':''}));
$('careAllButton').onclick=()=>{panels.show('creatures');};
const quickSkillBtn=button('Nhờ thú',()=>openQuickSkills(),{id:'quickSkillsButton','aria-label':'Bảng nhờ thú phụ việc nhanh',hidden:!connected});
const herdWhistleBtn=button('Gọi đàn',()=>callHerdWhistle(),{id:'herdWhistleButton','aria-label':'Thổi còi bạc gọi cả đàn thú và gia tinh vui mừng'});
$('careAllButton')?.before(quickSkillBtn,herdWhistleBtn);
renderPetCareButtons(items);
$('seedOptionsButton').onclick=()=>$('seedOptions').showModal();
$('closeSeedOptions').onclick=()=>$('seedOptions').close();
closeOnBackdrop($('seedOptions'));
for(const done of document.querySelectorAll('.tray-done'))done.onclick=()=>setMode(null);

const profileUI=setupProfile(message,()=>{$('levelButton').focus();panels.show('profile');});$('avatarButton').onclick=()=>panels.show('profile');

async function buyStoreItem(id,count=1,quiet=false){if(busy)throw Error('Đang xử lý thao tác khác.');busy=true;try{const before=state;await wallet.buy(id,count);if(!quiet)audio.play('buy');guideEvent('buy',false);acceptWallet(before,quiet?'':'Đã mua '+(wallet.snapshot?.catalog?.find(i=>i.id===id)?.label||decorAssets.get(id)?.label||labels[id]||id)+'.');}finally{busy=false;}}
function openStore(initialFilter='all',returnFocus=document.activeElement,only=null,need=0){panels.close();showStore({state,items,wallet,connected,initialFilter,only,need,returnFocus,decorAssets,onDecorate:openDecoration,onRefresh:connected?async()=>{await wallet.read();acceptWallet(state,'',false);}:null,onPurchase:buyStoreItem,onSell:async(goods,total)=>{if(busy)throw Error('Đang xử lý thao tác khác.');busy=true;try{const before=state;await wallet.sell(goods,total);audio.play('buy');acceptWallet(before,'Đã bán nông sản.');}finally{busy=false;}}});}
// Garden defaults (pond, earned decor, keepsake statues) move on the same whole-cell bar; the turn stays a device preference.
function openDefaultDecoration(row,returnFocus=document.activeElement){if(!connected||!walletReady)return;const rotations={...state?.decorationRotations,...earnedDecorRotations},facing=rotations[row.id]==='right'?'right':'default',home=defaultDecorHome(row.id,map,renderer?.growthStage?.(),rotations,state?.built),spot=()=>defaultDecorSpot(currentDecorations(),row.id)??home;showDecorationPlacement({item:defaultDecorItem(row.id,row.label,map,state.built),facing,getSpot:()=>isDefaultDecorHidden(currentDecorations(),row.id)?null:spot(),startAt:spot(),map,assetOf:id=>decorAssets.get(id),getState:()=>state,getStage:()=>renderer?.growthStage?.(),getDecorations:currentDecorations,getDynamicObstacles:activeDynamicObstacles,preview:value=>{previewDecoration=value;draw();},camera,iso,setTapHandler:fn=>{mapTap=fn;},toWorld:(x,y)=>{const c=$('world');return clientToWorld(x,y,c.getBoundingClientRect(),map.width,map.height);},onPlace:async(itemId,at,next='default')=>{if(busy)throw Error('Đang xử lý thao tác khác.');const saved=defaultDecorSpot(currentDecorations(),itemId);if(at&&saved&&at[0]===saved[0]&&at[1]===saved[1]&&!isDefaultDecorHidden(currentDecorations(),itemId)){if(next!==facing)rotateEarnedDecoration(itemId);return;}busy=true;try{const before=state;await wallet.act({action:'placeDefaultDecoration',itemId,at,...(itemId.startsWith('decoration-')?{facing:next}:{})});if(next!==facing)rotateEarnedDecoration(itemId);else audio.play('rotate');acceptWallet(before,at?'Đã dời '+row.label+'.':'Đã cất '+row.label+'.');}catch(e){if(e.definitive){try{await wallet.read();acceptWallet(state,'');}catch{}}throw e;}finally{busy=false;workTrays?.refresh(mode);}},onClose:()=>{draw();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}});}
// Decor dock: glide to a piece that stands in the garden.
function focusDecor(row){const decorations=currentDecorations(),spot=row.isDefault?(isDefaultDecorHidden(decorations,row.id)?null:defaultDecorSpot(decorations,row.id)??defaultDecorHome(row.id,map,renderer?.growthStage?.(),{...state?.decorationRotations,...earnedDecorRotations},state?.built)):decorSpot(decorations??{},row.id);if(!spot||!camera)return;const [x,y]=iso(spot[0],spot[1]);if(autoZoom)camera.glide(()=>camera.centerAt(x,y-50,Math.max(1.2,camera.scale())),600);
 // a short mark on the chosen piece: the placement grid and its footprint outline (owner 13/11/2026)
 const footprint=row.isDefault?defaultDecorItem(row.id,row.label,map,state?.built).footprint:decorFootprint(row.id),mark={itemId:row.id,at:spot,facing:row.facing,blocked:false,grid:[],suggestions:[],rect:decorFootprintRect(spot[0],spot[1],footprint,row.facing)};
 if(document.body.classList.contains('placing-decor'))return;previewDecoration=mark;draw();clearTimeout(focusDecor.timer);focusDecor.timer=setTimeout(()=>{if(previewDecoration===mark){previewDecoration=null;draw();}},1600);}
function openDecoration(item,returnFocus=document.activeElement){if(!connected||!walletReady)return;const fullItem={...(decorAssets.get(item.id)||{}),...item};showDecorationPlacement({item:fullItem,map,assetOf:id=>decorAssets.get(id),getState:()=>state,getStage:()=>renderer?.growthStage?.(),getDecorations:currentDecorations,getDynamicObstacles:activeDynamicObstacles,preview:value=>{previewDecoration=value;draw();},camera,iso,setTapHandler:fn=>{mapTap=fn;},toWorld:(x,y)=>{const c=$('world');return clientToWorld(x,y,c.getBoundingClientRect(),map.width,map.height);},onPlace:async(itemId,at,facing='default')=>{if(busy)throw Error('Đang xử lý thao tác khác.');busy=true;try{const before=state,prior=structuredClone(currentDecorations()??{});localDecorRotations[itemId]=facing;persistPrefs();audio.play('rotate');recordFestivalAction('rotate');wizard?.recordQuestAction?.('rotate');await wallet.act({action:'placeDecoration',...decorPlaceFields(prior,itemId,at,facing)});const angleLabel=facing==='right'?'Góc nhìn qua phải':'Góc hiện tại';acceptWallet(before,'');offerDecorUndo(prior,itemId,!at?'Đã cất '+fullItem.label+'.':`Đã đặt ${fullItem.label} · ${angleLabel}.`);}catch(e){if(e.definitive){try{await wallet.read();acceptWallet(state,'');}catch{}}throw e;}finally{busy=false;}},onClose:()=>{draw();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}});}
$('shopButton').onclick=()=>openStore();$('suppliesButton').onclick=()=>openStore();bindGoalPress($('nextGoal'));
if(qa)window.__HAGRID_GARDEN_QA__={
 showPlot:plot=>camera?.focusPlot(plot),
 actorPoint:sp=>{const p=renderer?.creaturePoint(sp);return p&&worldToClient([p[0],p[1]-12]);},
 showDecor:(id,dx=0,dy=0)=>{const b=renderer?.decorBox?.(id);if(b)camera?.centerAt(b.l+b.w/2+dx,b.t+b.h/2+dy,1.25);}, // dx, dy: how far off the middle
 showActor:sp=>{const p=renderer?.creaturePoint(sp);if(p)camera?.centerAt(p[0],p[1],1.25);},
 openPumpkin:tab=>openPumpkinBox(tab),
 decorPoint:id=>{const b=renderer?.decorBox?.(id);return b&&worldToClient([b.l+b.w/2,b.t+b.h*.7]);}, // where to tap a placed piece
 rowPoint:(plot,cell=1)=>{const p=map.plots[plot];return worldToClient(iso(p.col+cell%3,p.row+Math.floor(cell/3)));}, // where to tap a plot's cell
 getWorldSnapshot:()=>({order:renderer?.order(),loaded:renderer?.loaded,missing:renderer?.missing,stage:renderer?.growthStage(),animations:renderer?.animations()}),
 getSnapshot:()=>({clock:lastClock,loaded,walletReady,atmosphereMode,weatherMode,eventMode,keeperTitle:currentKeeperTitle().badge,totalAffinity:currentAffinitySummary().totalAffinityLevels,activeTourId:activeTourSnapshot?.tour?.id||null,soundEnabled:audio.enabled,supplies:currentSupplies(),storageKey:gardenStorage.storageKey,state:{...state,decorations:currentDecorations(),decorationRotations:{...(state?.decorationRotations||{}),...earnedDecorRotations},creatureFacings:currentCreatureFacings(),creatureAffinities:currentCreatureAffinities()}}),
 openDecorPlacement:id=>{const item=decorAssets.get(id);if(item)openDecoration(item);},
 hiddenAt:()=>{if(!hiddenAt||!Number.isInteger(currentWeek()?.spot))return null;const [x,y]=iso(hiddenAt.col,hiddenAt.row),r=$('world').getBoundingClientRect();return [r.left+x*r.width/map.width,r.top+(y-14)*r.height/map.height];}, // «Săn tìm»: where the day's creature stands on screen
 order:()=>renderer?.order?.(),
 mysteryAt:id=>{const o=renderer?.order?.().find(e=>e.id==='mystery-'+id);if(!o)return null;const r=$('world').getBoundingClientRect();return [r.left+o.x*r.width/map.width,r.top+(o.y-14)*r.height/map.height];}, // the story's things on screen
 openElfCare,
 openMoodCare, // Season 2 skill card (QA)
 openXmas:()=>{if(xmasKit)openXmas();}, // 25.0 S7 hearth panel (QA)
 openVisualLayout,
 openPostcard,
 openAlmanac:()=>panels.show('almanac'),
 openAchievements:()=>panels.show('achievements'),
 openTour:()=>panels.show('tour'),
 openEvents:()=>panels.show('events'),
 openOwlMail:()=>wizard.openLetter('owl'),
 openHagridLetter:()=>openHagridLetter('keepsake'),openGreenhouse,
 replayTutorial,
 openPanel:name=>panels.show(name),
 openStore,
 startTour,
 stopTour,
 helpTour,
 selectTitle:handleSelectTitle,
 claimAchievement:handleClaimAchievement,
 applyEventTheme,
 claimEventMilestone:handleClaimEventMilestone,
 claimDailyQuest:handleClaimDailyQuest,
 claimGrandChest:handleClaimGrandChest,
 petCreature:handlePetCreature,
 claimAffinityGift:handleClaimAffinityGift,
 rotateEarnedDecoration,
 rotateCreatureFacing,
 cycleAtmosphere,
 cycleWeather,
 toggleAudio,
 shareToFloo,
 // Connected QA: send one command as the dock would, to see the server's answer (e.g. a refused build).
 serverAct:command=>connected?run(null,'Đã hoàn tất.',command):null,
};

// Server «care»: each growing crop on the row ripens a quarter of its grow time sooner, 3 times a day.
function careCells(cells){const growing=cells.filter(i=>state.plots[selectedPlot].slots[i]);renderer?.animate('care',{plot:selectedPlot,cells:growing});wizard?.recordQuestAction?.('care');if(!connected){audio.play('care');guideEvent('care');message('Đã chăm cây.');return;}if(careLeft()<1){message('Hôm nay đã chăm đủ 3 lượt; mai bác Hagrid lại nhờ nhé.');return;}return run(null,'Đã chăm cây · hàng này chín sớm hơn 1/4 thời gian (còn '+Math.max(0,careLeft()-1)+' lượt chăm hôm nay).',{action:'care',plotIndex:selectedPlot,cells});}
$('cropCareButton').onclick=()=>careCells(chosen());
$('petButton').onclick=()=>{handlePetCreature(species);};

// Cuộc thi Giáng Sinh: a submitted, closed or someone's entry garden is shown in the visit view (read only, no dock).
function syncContest(){const s=wallet.snapshot;if(!contestKit.contestReadOnly(s)||activeTourSnapshot?.tour?.contest)return;activeTourSnapshot=contestKit.contestVisit(s);syncTourBanner();syncHudV20Buttons();camera?.overview();draw();const story=[...(s.entry?.story||'')];message((story.length>140?story.slice(0,140).join('')+'…':story.join(''))||(s.contest?.status==='locked'?'🎄 Vườn dự thi đã nộp và khóa lại.':'Phần trang trí của cuộc thi đã đóng.'));}
// «Thêm bản»: the server adds `<id>~<n>`; the dock selects it, ready to place.
async function addContestCopy(row){if(busy)return null;busy=true;try{const before=state;await wallet.act({action:'addCopy',itemId:row.id});const id=wallet.snapshot.copyId;acceptWallet(before,'Đã thêm '+decorLabelFor(decorAssets.get(id))+'. Chọn «Đặt» để bày.',false);return id;}catch(e){showRefusal(e);return null;}finally{busy=false;}}
// «Nộp bài dự thi»: the scene as a postcard card (like Khoe vườn), title and story; the server numbers it and locks the garden.
function openContestSubmit(returnFocus){if(!walletReady)return;contestKit.openContestSubmit({returnFocus,capture:frame=>{draw();return contestKit.captureView($('cameraViewport'),$('world'),frame);},onSubmit:async({title,story,cover})=>{if(busy)throw Error('Đang xử lý thao tác khác.');const image=cover&&await contestKit.coverBlob(cover);if(!image)throw Error('Không chụp được khu vườn; thử lại nhé.');busy=true;try{const before=state;await wallet.act({action:'submit',title,story,image});acceptWallet(before,'',false);message('🎄 Đã nộp bài dự thi số '+wallet.snapshot.contest.no+'. Chúc con may mắn!');}catch(e){if(e.definitive){try{await wallet.read();acceptWallet(state,'',false);}catch{}}throw e;}finally{busy=false;}}});}
// var: acceptWallet can run before this line is reached (see serverOffset).
var walletFresh=false,cacheTimer=0;
// HPVN keeps the last snapshot per account (garden-cache). Keyed by the snapshot's shape, not RELEASE_ID, so a new
// version still opens on the saved garden; bump only when the server snapshot changes shape.
const GARDEN_CACHE_FORMAT='snapshot-1';
function saveGardenCache(){if(contest||!wallet?.host)return;clearTimeout(cacheTimer);cacheTimer=setTimeout(()=>wallet.host('garden-save',{v:GARDEN_CACHE_FORMAT,snapshot:wallet.snapshot}),3000);}
function acceptWallet(before,text,showLevelChange=true){state=wallet.snapshot.garden.progression;setSowWater(wallet.snapshot.sowWater);const first=!walletReady;walletReady=true;if(first)adoptServerScene();syncGardenTitleReadout();syncDaily();syncFireNotice();syncDuty();syncXmas();syncMystery();syncSkills();if(walletFresh){syncHelpers(text);saveGardenCache();}const juiceEvents=renderer?.react?.(before,state)||[];refresh();if(showLevelChange)showRewards(before,state,juiceEvents);panels?.refresh();if(showLevelChange&&state.level>before.level)celebrate(before.level,state.level);$('walletValue').textContent=num(purse(wallet.snapshot.wallet.spendable));$('galleonCounter').hidden=false;syncSupplies();const p=wallet.snapshot.profile;$('playerName').textContent=p.username||'Thành viên thử nghiệm';$('avatarButton').title=WALLET_TEXT.avatar;if(avatarSrc(p.avatarUrl)){$('avatarGlyph').replaceChildren(el('img',{src:avatarSrc(p.avatarUrl),onerror:e=>e.target.remove(),alt:'Avatar '+(p.username||'thành viên'),style:'width:28px;height:28px;border-radius:50%;object-fit:cover'}));}$('levelButton').title=WALLET_TEXT.title;missions.sync();hagridWork.sync();elfCare?.sync();quickSkills?.sync();endgamePanel?.sync();const readySkills=(wallet.snapshot?.skills?.creatures||[]).filter(c=>!c.passive&&!c.blocked&&c.left>0).length+(wallet.snapshot?.skills?.norbert&&!wallet.snapshot.skills.norbert.blocked&&wallet.snapshot.skills.norbert.left>0?1:0);if($('quickSkillsButton')){$('quickSkillsButton').hidden=false;$('quickSkillsButton').textContent=readySkills>0?`Nhờ thú (${readySkills})`:'Nhờ thú';}const elfText=elfShiftText(wallet.snapshot.receipt?.elfJobs);if(text||elfText)message([text,elfText].filter(Boolean).join(' · '));if(!tutorialChecked&&walletFresh)setupTutorial();if(contest)syncContest();}
if(connected){
 const badge=el('div',{class:'emulator-badge',text:WALLET_TEXT.badge});badge.hidden=!WALLET_TEXT.badge;$('gameShell').append(badge);
 const careTile=(icon,label,onclick,attrs)=>{const b=button('',onclick,attrs);b.append(pixelIcon(icon),el('span',{text:label}));return b;};
 const boost=careTile('boost','Nước phép',()=>run(null,'Đã tưới nước phép cho hàng đang chọn.',{action:'boost',plotIndex:selectedPlot,cells:chosen()}),{id:'boostButton',disabled:true});
 // Nước suối thần: the whole selected plot ripens and is harvested in one go (server action `spring`).
 const spring=careTile('water','Suối thần',()=>run(null,'Nước suối thần: cả thửa chín và đã gặt.',{action:'spring',plotIndex:selectedPlot}),{id:'springButton',disabled:true});
 // Owner 18/11/2026 (member idea): «Phân bón trăng đóng gói» on a tired plot takes one vụ off, once a plot a day (garden-soil-core).
 const fertilize=careTile('plot','Bón phân',()=>{$('seedOptions').close();return run(null,'Đã bón phân trăng: đất thửa bớt mệt.',{action:'fertilize',plotIndex:selectedPlot});},{id:'fertilizeButton',hidden:true});const soilGuide=careTile('book','Đất mệt',()=>{$('seedOptions').close();openSoilGuide('soil',keepsakeView());},{id:'soilGuideButton',hidden:true,title:'Hướng dẫn đất mệt'});
 // Level-500 P4 (wallet only): Mưa suối thần harvests the whole garden; Phúc Lạc Dược runs 2 hours.
 const premium=(id,label,done,extra=()=>({}))=>{const b=button(label,()=>{$('seedOptions').close();return run(null,done,{action:'usePremium',itemId:id,...extra()});},{id:'premium-'+id,disabled:true,'data-label':label});b.hidden=true;return b;};
 const rain=premium('spring_rain','Mưa thần','Mưa suối thần: cả vườn chín và đã gặt.'),felix=premium('felix_felicis','Phúc Lạc','Đã uống Phúc Lạc Dược: XP ×1,5 trong 2 giờ.');
 for(const [b,art]of [[rain,'spring_rain'],[felix,'felix_felicis']])b.replaceChildren(visualItemIcon(items,art,{size:32}),el('span',{text:b.dataset.label}));
 $('cropCareButton').after(boost,spring,rain,felix,fertilize,soilGuide);
 // Not tied to a growing row: they follow into «Cách gieo» while seeds are being sown.
 placeCare=care=>{const host=care?$('sowRow'):document.querySelector('#seedOptions .sheet-care');if(fertilize.parentNode!==host)host.append(rain,felix,fertilize,soilGuide);if(!care)spring.hidden=true;boost.hidden=$('cropCareButton').hidden;};
 // Nước phép on the meal the selected creature is eating (server boost {species}): a quarter sooner, once per meal.
 const mealBoost=button('Nước phép',()=>{return run(null,'Đã tưới nước phép: bữa ăn xong sớm hơn 1/4.',{action:'boost',species});},{id:'mealBoostButton',disabled:true,'data-meal':''});$('mealBackButton').after(mealBoost);
 mealBoost.after(premium('prime_meal','Bữa thượng hạng','Bữa ăn xong ngay.',()=>({species})),premium('skele_gro','Mọc Xương','Thuốc Mọc Xương: thêm 3 bữa vào đường trưởng thành.',()=>({species})),premium('pen_feast','Tiệc chuồng','Tiệc chuồng: mọi sinh vật xong bữa.',()=>({})));
 for(const id of ['prime_meal','skele_gro','pen_feast'])$('premium-'+id).dataset.meal='';
 const retryCard=el('div',{id:'walletRetryCard',class:'wallet-retry-card',role:'alert',hidden:true});
 $('gameShell').append(retryCard);
 const finishBoot=(note)=>{walletFresh=true;syncClock();retryCard.hidden=true;badge.classList.remove('is-retry');badge.textContent=WALLET_TEXT.badge;badge.hidden=!WALLET_TEXT.badge;acceptWallet(state,note,false);if(contest&&!activeTourSnapshot){setMode('build');workTrays?.selectDecor(null);}applyInitialView();};
 const showBootError=(e)=>{
  const errText=e?.message||'Chưa nối được ví Gringotts. Hãy thử nối lại.';
  message(errText);loadTheRest(true);
  badge.textContent=WALLET_TEXT.retry;badge.hidden=false;badge.classList.add('is-retry');badge.role='button';badge.tabIndex=0;
  // Lift the host veil immediately so the user sees the clear recovery card instead of an empty forest stuck on «Đang nối ví…».
  if(hpvnNonce&&!gardenShown){gardenShown=true;parent.postMessage({channel:'hpvn-game',nonce:hpvnNonce,action:'shown'},'*');}
  const retryBtn=button('Thử nối lại',()=>retryWallet(),{class:'primary'});
  const reloadBtn=button('Tải lại trang',()=>{try{location.reload();}catch{retryWallet();}});
  retryCard.replaceChildren(
   el('strong',{text:'Chưa nối được Khu Vườn Hagrid'}),
   el('p',{text:errText}),
   el('div',{class:'wallet-retry-actions'},[retryBtn,reloadBtn]),
  );
  retryCard.hidden=false;
 };
 let bootRetries=0;
 const retryWallet=(auto=false)=>{
  const btn=retryCard.querySelector('button.primary');if(btn){btn.disabled=true;btn.textContent='Đang nối lại…';}
  return wallet.read().then(()=>finishBoot(auto?WALLET_TEXT.ready:WALLET_TEXT.reconnected)).catch(e=>{
   if(!e?.definitive&&bootRetries<2){bootRetries+=1;setTimeout(()=>retryWallet(true),bootRetries===1?1500:3500);return;}
   showBootError(e);
  });
 };
 badge.onclick=()=>retryWallet(false);badge.onkeydown=e=>{if(e.key==='Enter')retryWallet(false);};
 retryWallet(true);
 // Owner 28/11/2026 «vào là vào game luôn»: HPVN keeps this member's last garden, drawn at once while the read above
 // (queued first, so every action waits for it) brings the real one; letters and the tutorial wait for that one.
 if(!contest)wallet.host?.('garden-cache').then(c=>{const s=c?.snapshot;if(walletReady||c?.v!==GARDEN_CACHE_FORMAT||!Number.isFinite(c.savedAt)||!s)return;if(Number.isFinite(s.serverNow))s.serverNow+=Date.now()-c.savedAt;if(wallet.seed?.(s))acceptWallet(state,'',false);}).catch(()=>{});
}

// Bug 04/11/2026: «Khung cảnh» lived only on the device (the shell's localStorage), so a reload or another
// device lost it, and a visit drew the visitor's own weather. Now it is kept with the garden (server setScene)
// and a visit draws the host's.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createFixtureServer} from '../qa-v19/fixture-wallet.mjs';
import {createGardenClient} from './garden-emulator-client.mjs';
import {buildVisitSnapshot, visitBannerParts} from './garden-visits-ui.mjs';
import {loadVisualPrefs, saveVisualPrefs} from './hpvn-bridge.mjs';
import {sceneEvent} from './garden-events.mjs';

const SNOW_NIGHT = {weather: 'snow', atmosphere: 'night', event: 'event_yule'};

test('the scene is saved with the garden, without a revision, and a fresh client reads it back', async () => {
  const server = createFixtureServer({simulate: true});
  const client = createGardenClient(async (name, data) => server.handle(name, data));
  const revision = (await client.read()).garden.progression.revision;
  const saved = await client.scene({weather: 'rain', atmosphere: 'dusk', event: 'event_halloween'});
  assert.deepEqual(saved.garden.decorations.scene, {weather: 'rain', atmosphere: 'dusk', event: 'event_halloween'});
  assert.equal(saved.garden.progression.revision, revision);
  const reload = createGardenClient(async (name, data) => server.handle(name, data));
  assert.equal((await reload.read()).garden.decorations.scene.weather, 'rain');
  assert.equal((await client.scene({weather: 'clear', atmosphere: 'day', event: 'none', place: 'lang'})).garden.decorations.scene.place, 'lang');
  await assert.rejects(client.scene({...SNOW_NIGHT, place: 'moon'}), e => e.reason === 'invalid-action-input');
  await assert.rejects(client.scene({...SNOW_NIGHT, weather: 'fog'}), e => e.reason === 'invalid-action-input');
});

test('a visit draws the host scene, never the visitor one', async () => {
  const server = createFixtureServer({simulate: true});
  const client = createGardenClient(async (name, data) => server.handle(name, data));
  await client.read();
  await client.scene({weather: 'rain', atmosphere: 'day', event: 'event_halloween'});
  const host = buildVisitSnapshot((await client.visit({hostUid: 'm1'})).visit);
  assert.deepEqual([host.weatherMode, host.atmosphereMode, host.eventMode], ['snow', 'night', 'event_yule']);
  const unset = buildVisitSnapshot((await client.visit({hostUid: 'm2'})).visit);
  assert.deepEqual([unset.weatherMode, unset.atmosphereMode, unset.eventMode, unset.place], ['clear', 'day', 'none', 'tien']);
  assert.equal(buildVisitSnapshot({uid: 'x', decorations: {scene: {...SNOW_NIGHT, place: 'lang'}}}).place, 'lang');
});

test('the visit banner has no empty parts (they printed as «nullnull»)', () => {
  globalThis.document ??= {createElement: () => ({append() {}, setAttribute() {}, addEventListener() {}, classList: {add() {}}, style: {}, dataset: {}}), createElementNS: () => ({append() {}, setAttribute() {}, setAttributeNS() {}, style: {}, dataset: {}}), createTextNode: () => ({})};
  const parts = visitBannerParts({tour: {uid: 'h', ownerName: 'Hermione', level: 30}, visit: {helped: false, hostHelpsLeft: 3}, helpsLeft: 3, onHelp() {}, onHome() {}});
  assert.ok(parts.every(Boolean));
});

test('the game adopts the server scene once, pushes changes, and draws a visit with the host event', () => {
  const src = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8');
  assert.match(src, /if\(!sceneFresh&&\(walletFresh\|\|!walletReady\)\)\{sceneFresh=walletFresh;adoptServerScene\(\);\}walletReady=true;/);
  assert.match(src, /function persistPrefs\(\)\{[^\n]*pushScene\(\);\}/);
  assert.doesNotMatch(src, /buildVisitSnapshot\(res\.visit,/);
  assert.match(src, /weatherMode:seasonWeather\(renderWeather\),eventMode:seasonEvent\(activeTourSnapshot\?\.eventMode\|\|eventMode\)/);
});

// Ticket #158: the quick-open copy (garden-cache) was saved before the last choice, so the garden came back on «Tiên cảnh».
test('the server scene wins over an older quick-open copy, and a choice made meanwhile wins over both', () => {
  const src = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8');
  const line = start => src.split('\n').find(l => l.startsWith(start));
  const run = new Function('pick', 'sceneEvent', `
    const springPlace=p=>p==='lang'?'lang':'tien',pass=id=>({id}),atmosphereConfig=pass,weatherConfig=pass,eventConfig=pass,seasonWeather=w=>w,seasonEvent=e=>e;
    const savedPrefs={sceneV:1},connected=true,query=new Map(),winterKit={},syncHudV20Buttons=()=>{};let saves=0;const sent=[],saveGardenCache=()=>{saves++;},loadWinterKit=()=>{};
    let weatherMode='clear',atmosphereMode='day',eventMode='none',place='tien',walletReady=false,walletFresh=false;
    const at=scene=>({garden:{decorations:{scene}}}),wallet={snapshot:null,scene:s=>{sent.push(s.place||'tien');return Promise.resolve();}};
    ${line("let sentScene=")}
    ${line('function pushScene(')}
    ${line('function adoptServerScene(')}
    function persistPrefs(){pushScene();}
    const accept=()=>{${src.match(/if\(!sceneFresh&&[^\n]*?walletReady=true;/)[0]}};
    const old={weather:'clear',atmosphere:'day',event:'none'};
    wallet.snapshot=at(old);accept();const first=place;if(pick){place=pick;persistPrefs();}const early=sent.length;
    walletFresh=true;wallet.snapshot=at({...old,place:'lang',weather:'rain'});accept();
    return Promise.resolve().then(()=>({first,early,place,weatherMode,sent,saves}));`);
  return Promise.all([
    run(null, sceneEvent).then(r => assert.deepEqual(r, {first: 'tien', early: 0, place: 'lang', weatherMode: 'rain', sent: [], saves: 0})),
    run('lang', sceneEvent).then(r => assert.deepEqual([r.early, r.place, r.weatherMode, r.sent, r.saves], [0, 'lang', 'clear', ['lang'], 1])),
  ]);
});

// Owner 02/01/2027: a garden that never picked a scene must not open on «Lễ Hội Ma»; one that picked it keeps it.
test('«Lễ Hội Ma» shows only where somebody chose it', () => {
  const store = () => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v)}; };
  const key = 'hpvn-garden-v20-visual-prefs', old = (o, s = store()) => { s.setItem(key, JSON.stringify(o)); return loadVisualPrefs(s).eventMode; };
  assert.equal(loadVisualPrefs(store()).eventMode, 'none');
  // Until V27.1.42 every untouched garden was saved as day, clear, «Lễ Hội Ma».
  assert.equal(old({atmosphereMode: 'day', weatherMode: 'clear', eventMode: 'event_halloween'}), 'none');
  assert.equal(old({atmosphereMode: 'night', weatherMode: 'clear', eventMode: 'event_halloween'}), 'event_halloween');
  assert.equal(old({atmosphereMode: 'day', weatherMode: 'clear', eventMode: 'event_yule'}), 'event_yule');
  const s = store();
  saveVisualPrefs({atmosphereMode: 'day', weatherMode: 'clear', eventMode: 'event_halloween'}, s);
  assert.equal(loadVisualPrefs(s).eventMode, 'event_halloween');
  const trio = {weather: 'clear', atmosphere: 'day', event: 'event_halloween'};
  assert.equal(sceneEvent(trio), 'none');
  assert.equal(sceneEvent({...trio, place: 'tien'}), 'event_halloween');
  assert.equal(sceneEvent({...trio, weather: 'rain'}), 'event_halloween');
  assert.equal(buildVisitSnapshot({uid: 'x', decorations: {scene: trio}}).eventMode, 'none');
});

// Mở rộng 2 B «Bí rợ bự chảng»: snapshot.pumpkin (HPVN garden-pumpkin-core pumpkinView) → what the care tray shows.
import test from 'node:test';
import assert from 'node:assert/strict';
import {pumpkinTray,pumpkinFile,pumpkinReceiptText} from './garden-pumpkin.mjs';

const view = (pumpkin, extra = {}) => ({unlockLevel: 30, week: '2026-11-16', weighAt: 0, weighed: false, claimed: [], claimWeek: null, pumpkin, ...extra});
const growing = {kg: 61.5, plantDay: '2026-11-17', cracked: false, streak: 0, today: ['water'], days: {'2026-11-17': 2, '2026-11-19': 1}};

test('below level 30 there is no tray', () => assert.equal(pumpkinTray(null, '2026-11-19'), null));

test('not sown: plant, no care actions ready', () => {
 const t = pumpkinTray(view(null), '2026-11-19');
 assert.equal(t.status, 'plant');
 assert.equal(t.kg, null);
 assert.ok(t.actions.every(a => !a.ready));
 assert.equal(pumpkinTray(view(null, {weighed: true}), '2026-11-22').status, 'waiting');
});

test('growing: done today, feed needs animal produce, seven day dots', () => {
 const t = pumpkinTray(view(growing), '2026-11-19', {produce_egg: 2, seed_carrot: 5, produce_milk: 0});
 assert.equal(t.status, 'growing');
 assert.deepEqual(t.actions.map(a => [a.care, a.ready]), [['water', false], ['cover', true], ['gnome', true], ['feed', true]]);
 assert.equal(t.actions[0].reason, 'Xong hôm nay');
 assert.deepEqual(t.feeds, [['produce_egg', 2]]);
 assert.equal(pumpkinTray(view(growing), '2026-11-19', {}).actions[3].reason, 'Chưa có sản phẩm thú');
 assert.deepEqual(t.dots.map(d => d.state), ['empty', 'done', 'miss', 'done', 'empty', 'empty', 'empty']);
 assert.deepEqual(pumpkinTray(view({...growing, today: [], days: {'2026-11-17': 2}}), '2026-11-19').dots[3].state, 'today');
});

test('cracked and weighed lock every care; a claimable week shows the prize button', () => {
 assert.ok(pumpkinTray(view({...growing, cracked: true}), '2026-11-19').actions.every(a => a.reason === 'Bí đã nứt'));
 const w = pumpkinTray(view(growing, {weighed: true, claimWeek: '2026-11-16'}), '2026-11-22');
 assert.equal(w.status, 'weighed');
 assert.equal(w.claim, '2026-11-16');
 assert.ok(w.actions.every(a => !a.ready));
});

test('sprite hook and receipt text', () => {
 assert.equal(pumpkinFile(null, false), 'environment/pumpkin/patch.png');
 assert.equal(pumpkinFile(150, false), 'environment/pumpkin/stage-3.png');
 assert.equal(pumpkinFile(150, true), 'environment/pumpkin/cracked.png');
 assert.match(pumpkinReceiptText({care: 'feed', gain: 12.3, kg: 73.8}), /^Bón · \+12,3 kg · bí nặng 73,8 kg$/);
 assert.equal(pumpkinReceiptText({week: '2026-11-16', rank: 1, kg: 300, pumpkins: 6, cup: 'ev_pumpkin_cup_gold', frame: 'hagrid-bi-ro'}),
  'Hạng 1 · 300 kg · +6 trái bí ngô · Cúp vàng · khung Floo «Bí rợ bự chảng»');
});

test('pumpkin art and cups are in the runtime WebP pack (the HPVN sync drops PNGs that are not)', async () => {
  const {PUMPKIN_FILES} = await import('./garden-pumpkin.mjs');
  const {readFileSync} = await import('node:fs');
  const sources = new Set(JSON.parse(readFileSync(new URL('./runtime-webp-manifest.json', import.meta.url))).images.map(i => i.source));
  for (const file of [...PUMPKIN_FILES, ...['gold', 'silver', 'bronze'].map(c => `decor-assets/native/ev_pumpkin_cup_${c}.png`)]) assert.ok(sources.has(file), file);
});

test('the sowing day is never a missed dot (the server does not count it)', () => {
 const p = {kg: 40, plantDay: '2026-11-17', cracked: false, streak: 0, today: [], days: {}};
 const tray = pumpkinTray(view(p), '2026-11-19', {});
 assert.deepEqual(tray.dots.slice(0, 4).map(d => d.state), ['empty', 'empty', 'miss', 'today']);
});

// Dedicated «Vườn Bí Rợ» bay west of Hagrid's hut (PUMPKIN_BAY, cols −10.5…−5.5 × rows 2.5…8.5):
// the 2×2 giant pumpkin bed lives permanently inside its own reserved bay, never displaced by plots or decorations.
test('the giant pumpkin patch lives permanently inside the dedicated Vườn Bí Rợ bay beside Hagrid hut', async () => {
 const fs = await import('node:fs');
 globalThis.FARM_SCENE = structuredClone(JSON.parse(fs.readFileSync(new URL('./scene-data.json', import.meta.url))));
 globalThis.FARM_MOTION = JSON.parse(fs.readFileSync(new URL('./motion-data.json', import.meta.url)));
 const {PUMPKIN_PATCH: P, pumpkinPatchFor} = await import('./garden-pumpkin.mjs');
 const {PUMPKIN_YARD, inPumpkinYard, GARDEN_STAGES} = await import('./garden-growth.mjs');
 const {decorSpotProblem} = await import('./decor-placement-ui.mjs');
 const map = FARM_SCENE, stage = GARDEN_STAGES.at(-1);
 assert.ok(inPumpkinYard(P.col - 0.5, P.row - 0.5));
 assert.ok(inPumpkinYard(P.col + P.cols - 0.5, P.row + P.rows - 0.5));
 assert.ok(P.col - 0.5 > PUMPKIN_YARD.col && P.col + P.cols - 0.5 < PUMPKIN_YARD.right, 'leaves margin inside the bay');
 assert.ok(P.row - 0.5 > PUMPKIN_YARD.rowTop && P.row + P.rows - 0.5 < PUMPKIN_YARD.rowBottom, 'leaves north/south margin');
 // Player decorations are blocked from entering Vườn Bí Rợ, and the pumpkin patch stays fixed regardless of yard decor.
 assert.notEqual(decorSpotProblem(P.col + 1, P.row + 1, {map, stage, state: {plots: [], built: [], decorations: []}, decorations: {}, itemId: 'decor_cauldron'}), '');
 assert.deepEqual(pumpkinPatchFor(() => 'busy'), P);
 // The old grass spot (3, 8) beside the owl post is now completely free for normal decorations.
 const full = {plots: map.plots.map(() => ({})), built: [...map.plots.map((_, i) => `plot_${i + 1}`), ...map.pens.map(pen => pen.id)], decorations: []};
 assert.equal(decorSpotProblem(4, 9, {map, stage, state: full, decorations: {}, itemId: 'decor_cauldron'}), '');
});

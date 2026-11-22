// Mở rộng 2 D «Kệ kỷ vật»: slot names and art come from data the game already has; places follow the facing; the
// shelf row matches the server catalog row (HPVN functions/games/garden-wallet-catalog.js EVENT_ROWS).
import test from 'node:test';
import assert from 'node:assert/strict';
import {CUBBIES,SHELF_FILES,SHELF_ID,SLOTS,slotArt,slotLabel,slotPlaces,shelfReceiptText} from './garden-shelf.mjs';
import {EVENT_PRODUCTS} from './special-products.mjs';
import {KEEPSAKE_ART} from './complete-object-art.mjs';
import manifest from './decor-assets-manifest.json' with {type: 'json'};

const decor = id => manifest.items.find(r => r.id === id) || null;
const view = {unlocked: true, slots: [{id: 'seal:grindylow', kind: 'seal', species: 'grindylow', tier: 2}, null, {id: 'frame:hagrid-bi-ro', kind: 'frame'}, null, null, {id: 'ev_fish_tank', kind: 'decor'}]};

test('the shelf is a 2×1 event piece, never sold; its art and the frame icon are deferred files', () => {
 const row = EVENT_PRODUCTS.find(p => p.id === SHELF_ID);
 assert.deepEqual([row.label, [...row.footprint], row.forSale, row.reward], ['Kệ kỷ vật', [2, 1], false, true]);
 assert.equal(SLOTS, 6);
 assert.equal(CUBBIES.length, 6);
 assert.ok(SHELF_FILES.every(f => f.startsWith('decor-assets/native/')));
});

test('labels and art: keepsake tiers in full words, Thủy quái included, decor sprites, the frame badge', () => {
 assert.equal(slotLabel(view.slots[0]), 'Ấn kỷ vật Thủy quái bậc 2');
 assert.equal(slotLabel(view.slots[2]), 'Khung Floo «Bí rợ bự chảng»');
 assert.equal(slotLabel(view.slots[5]), 'Bể cá sáu loài');
 assert.equal(slotLabel(null), 'Ô trống');
 assert.deepEqual(slotArt(view.slots[0]), KEEPSAKE_ART.grindylow);
 assert.equal(slotArt(view.slots[5], decor).id, 'ev_fish_tank');
 assert.equal(slotArt(view.slots[2]).width, 28);
 assert.equal(shelfReceiptText(['a', null, 'b']), 'Kệ kỷ vật đang bày 2/6 món');
 assert.equal(shelfReceiptText([null]), 'Kệ kỷ vật đã dọn trống');
});

test('places: one per shown slot, scaled into the cubby, mirrored on the right view', () => {
 const left = slotPlaces(view, 100, 200, 'default', decor), right = slotPlaces(view, 100, 200, 'right', decor);
 assert.deepEqual(left.map(p => p.slot.id), ['seal:grindylow', 'frame:hagrid-bi-ro', 'ev_fish_tank']);
 assert.deepEqual(left.map(p => [p.x, p.y]), [[100 + CUBBIES[0][0], 200 + CUBBIES[0][1]], [100 + CUBBIES[2][0], 200 + CUBBIES[2][1]], [100 + CUBBIES[5][0], 200 + CUBBIES[5][1]]]);
 assert.deepEqual(right.map(p => p.x), left.map(p => 200 - p.x));
 assert.ok(left.every(p => p.scale > 0 && p.scale <= 1));
 assert.deepEqual(slotPlaces(null, 0, 0), []);
});

test('a story keepsake shows its own name and its chapter art', async () => {
  const {STORY_ART} = await import('./story-keepsake-art.mjs');
  const slot = {id: 'story:s01', kind: 'story', chapter: 's01', label: 'Vòng cổ của Fang'};
  assert.equal(slotLabel(slot), 'Vòng cổ của Fang');
  assert.deepEqual(slotArt(slot), STORY_ART.s01);
});

test('every story chapter s01–s26 has its keepsake art', async () => {
  const {STORY_ART} = await import('./story-keepsake-art.mjs');
  assert.deepEqual(Object.keys(STORY_ART), Array.from({length: 26}, (_, i) => 's' + String(i + 1).padStart(2, '0')));
  for (const art of Object.values(STORY_ART)) assert.match(art.file, /^decor-assets\/native\/story-keepsakes\/s\d\d\.png$/);
});

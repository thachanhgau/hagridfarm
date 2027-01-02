import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SPECIAL_PRODUCTS, SPECIAL_PRICES_APPROVED, FESTIVAL_PRODUCTS} from './special-products.mjs';
import {SPRING_ASSETS} from './spring-products.mjs';
import {STORE_CATALOG, storePrice, unlockedCatalog} from './garden-store-catalog.mjs';

const runtime = JSON.parse(fs.readFileSync(new URL('./decor-assets-manifest.json', import.meta.url)));
const source = JSON.parse(fs.readFileSync(new URL('./special-products-assets/manifest.json', import.meta.url)));
const special = runtime.items.filter(item => item.collection === 'special');
const flow = JSON.parse(fs.readFileSync(new URL('./decor-flow-manifest.json', import.meta.url)));
const flowItem = id => flow.items.find(item => item.id === id);
const replacements = JSON.parse(fs.readFileSync(new URL('./isometric-hd-manifest.json', import.meta.url))).items;

test('the 30 special products keep their ids, views, sizes, footprints and frame timing from the asset set', () => {
  assert.equal(SPECIAL_PRODUCTS.length, 36); // 30 + the 25.0 S7 Noel set
  assert.deepEqual(special.map(item => item.id).sort(), source.items.map(item => item.id).sort());
  for (const item of source.items) {
    const entry = special.find(x => x.id === item.id), sale = SPECIAL_PRODUCTS.find(x => x.id === item.id);
    assert.deepEqual([entry.width, entry.height], [item.width, item.height], item.id); // the pivot is the ground centre: grid-fit.test.mjs
    assert.deepEqual(entry.footprintTiles, item.footprintTiles, item.id);
    assert.deepEqual([...sale.footprint], item.footprintTiles, item.id);
    assert.deepEqual(entry.durations, flowItem(item.id)?.runtime.durations ?? item.durationsMs, item.id);
    assert.equal(entry.frames.length, 4);
    assert.equal(entry.rightFrames.length, 4);
    // The right view is its own drawing, never the left one mirrored.
    assert.notEqual(entry.rightFile, entry.file);
  }
});

test('special runtime art resolves to native images or verified flow atlases, never masters or QA', () => {
  for (const item of special) {
    const authored=flowItem(item.id),replacement=replacements.find(x=>x.id===item.id);
    const reviewedPaths=replacement?new Set([item.file,item.rightFile,`decor-assets/native/${item.id}_atlas.png`]):null;
    const flowPaths=authored?new Set([authored.thumbnails.file,authored.thumbnails.rightFile,authored.atlas.file]):null;
    for (const file of [item.file, item.rightFile, ...item.frames, ...item.rightFrames]) {
      if(reviewedPaths)assert.ok(reviewedPaths.has(file),file);else if(flowPaths)assert.ok(flowPaths.has(file),file);else assert.match(file, /^decor-assets\/native\/sp_[a-z0-9_]+\.png$/);
      assert.ok(fs.existsSync(new URL(`./${file}`, import.meta.url)), file);
    }
  }
  const spring = new Set(SPRING_ASSETS.flatMap(a => [a.file, a.rightFile]).map(file => file.split('/').pop()));
  const shipped = fs.readdirSync(new URL('./decor-assets/native/', import.meta.url)).filter(name => name.startsWith('sp_') && !name.startsWith('sp_xmas_') && !spring.has(name)); // the S7 Noel set ships from event-assets; «Mùa xuân 2027» from spring-products.mjs
  assert.equal(shipped.length, 300 + replacements.filter(x=>x.targetKind==='store-decoration'&&x.id.startsWith('sp_')&&!x.id.startsWith('sp_xmas_')).length);
});

test('special products are decorations only, one each, in their own store group, priced high and approved (04/11/2026)', () => {
  assert.equal(SPECIAL_PRICES_APPROVED, true);
  for (const item of SPECIAL_PRODUCTS) {
    assert.deepEqual(STORE_CATALOG.find(x => x.id === item.id), storePrice(item));
    assert.equal(item.kind, 'decoration');
    assert.equal(item.collection, 'special');
    assert.deepEqual([item.quantity, item.dailyLimit], [1, 1]);
    // Festival pieces sell at any level, the Noel set (25.0 S7) from bậc Tận Sức, the rest from level 25.
    assert.ok(item.price >= 180 && (item.season === 'xmas' && item.collection === 'special' ? item.level > 100 : item.season ? item.level === 1 : item.level >= 25), item.id);
    assert.match(item.description, /chỉ để trang trí/);
    for (const key of ['xp', 'reward', 'yield', 'galleonsBonus']) assert.equal(item[key], undefined);
  }
  // The six older store decorations and 25.0 Góc bếp at their 25.0 prices (§3), still sold below every special product.
  const older = STORE_CATALOG.filter(item => item.kind === 'decoration' && !item.collection);
  assert.deepEqual(older.map(item => [item.id, item.price]), [['decor_pumpkin_lantern', 48], ['decor_broom_rack', 73], ['decor_cauldron', 110], ['decor_mandrake_planter', 150], ['decor_floating_candles', 240], ['decor_vine_arch', 420], ['ev_kitchen_corner', 260]]);
});

test('Halloween pieces sell only during the Halloween festival, to every level, priced above the regular ones', () => {
  const cake = SPECIAL_PRODUCTS.find(item => item.id === 'sp_deathday_cake');
  assert.deepEqual([cake.season, cake.level, cake.price], ['event_halloween', 1, 4000]);
  const has = (day, time = '12:00') => unlockedCatalog(1, day, Date.parse(`${day}T${time}:00+07:00`)).some(item => item.id === 'sp_deathday_cake');
  // Owner 23/10/2026: Lễ Hội Ma opens 23/10 at 18:00.
  assert.equal(has('2026-10-23', '17:59'), false);
  assert.equal(has('2026-10-23', '18:00'), true);
  assert.equal(has('2026-10-31'), true);
  assert.equal(has('2026-11-06'), true);
  assert.equal(has('2026-11-07'), false);
  assert.match(cake.description, /Chỉ bán trong Lễ Hội Ma/);
  // A level-1 member out of season sees none of the level-25+ special products either.
  assert.equal(unlockedCatalog(1, '2026-10-20').filter(item => item.collection === 'special').length, 0);
});

test('store lock: below level shows the level, off-season shows the opening day, in season sells at any level', async () => {
  const {STORE_CATALOG, storeLock} = await import('./garden-store-catalog.mjs');
  const arch = STORE_CATALOG.find(i => i.id === 'decor_vine_arch'), cake = STORE_CATALOG.find(i => i.season);
  assert.equal(storeLock(arch, 1, '2026-10-20'), 'Cấp 24');
  assert.equal(storeLock(arch, 24, '2026-10-20'), '');
  assert.equal(storeLock(cake, 1, '2026-10-20'), 'Mở bán 23/10');
  assert.equal(storeLock(cake, 1, '2026-10-25'), '');
  assert.equal(storeLock(cake, 100, '2026-11-20'), 'Mở bán 23/10');
});

test('Halloween festival pieces: 30 distinct two-view sprites, existing five prices preserved and 25 approved', async () => {
  const {FESTIVAL_PRODUCTS} = await import('./special-products.mjs');
  const pack = JSON.parse(fs.readFileSync(new URL('./halloween-assets/manifest.json', import.meta.url)));
  const sprites = runtime.items.filter(item => item.collection === 'festival' && item.id.startsWith('hw_'));
  // Owner directly approved the 90,400 G table and opening sales in this chat.
  const halloween = FESTIVAL_PRODUCTS.filter(item => item.season === 'event_halloween');
  const active = halloween.map(i => i.id).sort();
  assert.equal(active.length, 30);
  assert.equal(halloween.filter(i=>i.forSale===false).length,0);
  assert.equal(halloween.slice(5).reduce((total,item)=>total+item.price,0),90400);
  assert.deepEqual(halloween.slice(0,5).map(i=>[i.id,i.price]),[['hw_halloween_sign',1800],['hw_wooden_black_cat',2000],['hw_cloth_ghost_lantern',2200],['hw_pumpkin_stack',2400],['hw_monster_candy_barrel',2400]]);
  assert.ok(active.every(id => pack.items.some(item => item.id === id)));
  assert.deepEqual(sprites.map(i => i.id).sort(), active);
  for (const item of halloween) {
    const sprite = sprites.find(x => x.id === item.id);
    assert.deepEqual(STORE_CATALOG.find(x => x.id === item.id), storePrice(item));
    assert.deepEqual([item.season, item.level, item.kind, item.quantity], ['event_halloween', 1, 'decoration', 1]);
    assert.notEqual(sprite.rightFile, sprite.file);
    for (const file of [sprite.file, sprite.rightFile, ...sprite.frames, ...sprite.rightFrames]) assert.ok(fs.existsSync(new URL(`./${file}`, import.meta.url)), file);
    assert.equal(unlockedCatalog(1, '2026-10-23', Date.parse('2026-10-23T12:00:00+07:00')).some(x => x.id === item.id), false);
    assert.equal(unlockedCatalog(1, '2026-10-31').some(x => x.id === item.id), true);
  }
});

test('25.0 S7 Noel set: any level (owner 16/11/2026), sold with the Noel hearth (2026 from 06/11, later years 01/12) at the §3 price', async () => {
  const {STORE_CATALOG, storeLock} = await import('./garden-store-catalog.mjs');
  const noel = STORE_CATALOG.filter(item => item.season === 'xmas' && item.collection === 'special');
  assert.deepEqual(noel.map(item => [item.id, item.level, item.price]), [
    ['sp_xmas_firebolt', 120, 3600], ['sp_xmas_butterbeer', 160, 5200], ['sp_xmas_honeydukes', 200, 6300],
    ['sp_xmas_invisibility_cloak', 260, 6200], ['sp_xmas_weasley_tree', 350, 10100], ['sp_xmas_yule_roses', 450, 14400]]);
  const firebolt = noel[0];
  assert.equal(storeLock(firebolt, 500, '2026-11-05'), 'Mở bán 06/11');
  assert.equal(storeLock(firebolt, 500, '2026-11-06'), '');
  assert.equal(storeLock(firebolt, 500, '2027-11-30'), 'Mở bán 01/12');
  assert.equal(storeLock(firebolt, 500, '2027-12-01'), '');
  assert.equal(storeLock(firebolt, 500, '2026-12-31'), '');
  assert.equal(storeLock(firebolt, 1, '2026-12-05'), '');
  assert.equal(storeLock(firebolt, 500, '2027-01-01'), 'Mở bán 01/12');
  assert.equal(unlockedCatalog(500, '2026-12-10').filter(item => item.season === 'xmas' && item.collection === 'special').length, 6);
  assert.equal(unlockedCatalog(1, '2026-12-10').filter(item => item.season === 'xmas' && item.collection === 'special').length, 6);
  assert.equal(unlockedCatalog(500, '2027-01-02').filter(item => item.season === 'xmas' && item.collection === 'special').length, 0);
});

test('Noel festival store: all 90 nx_/nh_ pieces at festival price (base × 4), level 1, with the Noel hearth until 31/12', async () => {
  const {FESTIVAL_PRODUCTS} = await import('./special-products.mjs');
  const {STORE_CATALOG, storeLock, storePrice, storeVisible} = await import('./garden-store-catalog.mjs');
  const noel = STORE_CATALOG.filter(item => /^(nx|nh)_/.test(item.id));
  assert.equal(noel.length, 90);
  for (const item of noel) {
    const row = FESTIVAL_PRODUCTS.find(one => one.id === item.id);
    assert.deepEqual([item.collection, item.season, item.level, item.price], ['festival', 'xmas', 1, storePrice({...row, kind: 'decoration', collection: 'festival'}).price], item.id);
    assert.ok(Math.abs(item.price - row.price * 4 / 5) <= 50, item.id);
    assert.match(item.description, /Chỉ bán trong mùa Giáng sinh \(tới 31\/12\)\.$/);
  }
  const shown = day => noel.filter(item => storeVisible(item, 1, day) && storeLock(item, 1, day) === '').length;
  for (const day of ['2026-11-06', '2026-11-15', '2026-12-31', '2027-12-01']) assert.equal(shown(day), 90, day);
  for (const day of ['2026-11-05', '2027-01-01', '2027-11-30']) assert.equal(shown(day), 0, day);
  assert.equal(storeLock(noel[0], 1, '2027-06-01'), 'Mở bán 01/12');
  const prices = noel.map(item => item.price);
  assert.deepEqual([Math.min(...prices), Math.max(...prices)], [1400, 6100]);
});

test('every festival decoration is drawn on the footprint it is sold with (big subjects 21/11/2026)', () => {
  for (const sale of FESTIVAL_PRODUCTS) {
    const entry = [...runtime.items, ...SPRING_ASSETS].find(item => item.id === sale.id);
    assert.deepEqual(entry.footprintTiles, [...sale.footprint], sale.id);
    if (entry.artRevision?.endsWith('-big-20261121')) assert.ok(entry.bounds.w <= entry.width - 4 && entry.bounds.y >= 1, sale.id);
  }
});

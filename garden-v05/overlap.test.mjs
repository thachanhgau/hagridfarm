// Gate for docs/grid-fit-guideline.md (Đại tu Đợt 3 «Hết chồng hình», 24/12/2026): the garden the renderer lays out at every
// milestone and season has no picture on another's ground. Reads the real PNGs (audit-overlaps.mjs), about 2 s.
import test from 'node:test';
import assert from 'node:assert/strict';
import {census, MILESTONES, SEASONS, outline, realGround} from './audit-overlaps.mjs';
import {SPRING_ASSETS} from './spring-products.mjs';
import {decorFootprintRect} from './decor-runtime.mjs';
import {decorFootprint} from './garden-object-metrics.mjs';

// The only pictures allowed past their ground line, and why that touches nobody. Anything else is drawn or sized to fit.
const PAST_ITS_GROUND = {
  gardener: 'the lantern in his hand; he walks on one cell',
  pond: 'the bank, at most half a cell past the water, and a piece beside it is drawn in front',
};
// The nook's leaves hang over the lawn strip by the paddies (owner 02/01/2027: that strip takes decorations, drawn in front).
const OVERHANG = {'pond-nook': 0.5};
const pastGround = o => !PAST_ITS_GROUND[o.id] && o.cells > (OVERHANG[o.id] ?? 0);

for (const map of [undefined, 'l']) test(`no picture stands on another's ground, levels 1–500, every season, ${map ? '«Chữ L»' : 'the old map'}`, async () => {
  const clashes = [], past = [], bare = [];
  for (const level of MILESTONES) for (const season of SEASONS) {
    const c = await census(level, season, {}, map), where = `level ${level}, ${season.name}`;
    assert.ok(c.things.filter(t => t.asset).length >= 8, `${where}: the census sees the garden`);
    clashes.push(...c.clashes.map(x => `${where}: ${x.pair} ${x.cells.join('×')}`));
    past.push(...c.out.filter(pastGround).map(o => `${where}: ${o.id} ${o.cells.toFixed(2)}`));
    bare.push(...c.bare.map(id => `${where}: ${id}`));
  }
  assert.deepEqual(clashes, [], 'node garden-v05/audit-overlaps.mjs');
  assert.deepEqual(past, [], 'the picture is bigger than its ground: fixed-grounds.mjs, or the item\'s footprint');
  assert.deepEqual(bare, [], 'a new kind of thing stands without a ground');
});

test('a picture drawn bigger is caught', async () => {
  const [none, halloween, fair, , yule] = SEASONS;
  const grown = [['hut', none, 1.2], ['greenhouse', none, 1.5], ['pond', none, 1.2], ['pond-nook', none, 1.2], ['pond-thicket-0', none, 1.4],
    ['decoration-3', none, 1.4], ['works:0', none, 1.7], ['guest:buckbeak', none, 2.1], ['hero-halloween', halloween, 1.2], ['hero-herbology', fair, 1.3], ['hero-yule', yule, 1.3]];
  for (const [id, season, scale] of grown) {
    const c = await census(500, season, {[id]: scale});
    assert.ok(c.clashes.some(x => x.pair.split(' × ').includes(id)) || c.out.some(o => o.id === id && pastGround(o)), `${id} × ${scale}`);
  }
});

test('every spring piece keeps its foot on its own ground, both ways round', async () => {
  const past = [];
  for (const asset of SPRING_ASSETS) for (const facing of ['default', 'right']) {
    const rect = decorFootprintRect(0, 0, decorFootprint(asset.id), facing);
    const real = realGround(rect, [0, 0], await outline({...asset, file: facing === 'right' ? asset.rightFile : asset.file}), asset);
    const cells = Math.max(...['c0', 'c1', 'r0', 'r1'].map(k => Math.abs(real[k] - rect[k])));
    if (cells) past.push(`${asset.id} ${facing} ${cells.toFixed(2)}`);
  }
  assert.deepEqual(past, [], 'spring-products.mjs LIFT');
});

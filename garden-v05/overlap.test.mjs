// Gate for docs/grid-fit-guideline.md (Đại tu Đợt 3 «Hết chồng hình», 24/12/2026): the garden the renderer lays out at every
// milestone and season has no picture on another's ground. Reads the real PNGs (audit-overlaps.mjs), about 2 s.
import test from 'node:test';
import assert from 'node:assert/strict';
import {census, MILESTONES, SEASONS} from './audit-overlaps.mjs';

// The only pictures allowed past their ground line, and why that touches nobody. Anything else is drawn or sized to fit.
const PAST_ITS_GROUND = {
  gardener: 'the lantern in his hand; he walks on one cell',
  pond: 'the bank, inside the one cell kept free round the lake',
};

for (const map of [undefined, 'l']) test(`no picture stands on another's ground, levels 1–500, every season, ${map ? '«Chữ L»' : 'the old map'}`, async () => {
  const clashes = [], past = [], bare = [];
  for (const level of MILESTONES) for (const season of SEASONS) {
    const c = await census(level, season, {}, map), where = `level ${level}, ${season.name}`;
    assert.ok(c.things.filter(t => t.asset).length >= 8, `${where}: the census sees the garden`);
    clashes.push(...c.clashes.map(x => `${where}: ${x.pair} ${x.cells.join('×')}`));
    past.push(...c.out.filter(o => !PAST_ITS_GROUND[o.id]).map(o => `${where}: ${o.id} ${o.cells.toFixed(2)}`));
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
    assert.ok(c.clashes.some(x => x.pair.split(' × ').includes(id)) || !PAST_ITS_GROUND[id] && c.out.some(o => o.id === id), `${id} × ${scale}`);
  }
});

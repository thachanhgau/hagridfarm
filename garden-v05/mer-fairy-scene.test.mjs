import test from 'node:test';
import assert from 'node:assert/strict';
import {fairyRoute, fairyAt, merfolkInWater, addMerFairyMotion} from './mer-fairy-scene.mjs?v=27.1.10';

test('mer-fairy scene: fairy route, flight, merfolk in water, motion items', () => {
  assert.equal(fairyRoute({pond: true}).length, 5);
  assert.equal(fairyRoute({pond: true, orchard: true}).length, 11);
  const r = fairyRoute({pond: true});
  assert.deepEqual(fairyAt(r, 0), {col: r[0][0], row: r[0][1], alt: r[0][2], facing: fairyAt(r, 0).facing});
  const mid = fairyAt(r, 3200 + 100);
  assert.ok(mid.alt >= r[0][2] && mid.col !== r[0][0]);
  assert.equal(merfolkInWater({night: false, singing: false}), false);
  assert.equal(merfolkInWater({singing: true}), true);
  const motion = {items: []};
  addMerFairyMotion(motion); addMerFairyMotion(motion);
  assert.deepEqual(motion.items.map((i) => i.id).sort(), ['fairy', 'merfolk']);
  assert.ok(motion.items.find((i) => i.id === 'fairy').clips.night.loop);
});

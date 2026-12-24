import test from 'node:test';
import assert from 'node:assert/strict';
import {gateOf, roamPhase, roamSpot, walkable} from './garden-roam.mjs';
import {lPaths} from './garden-maps.mjs';

const at = (day, h) => Date.UTC(2027, 3, day, h - 7), paths = lPaths(33.5);

test('walks for the hour, waits, hides from the next Vietnamese day, home when nothing is stored', () => {
 const until = at(5, 21);
 assert.deepEqual([roamPhase(null, 1), roamPhase(until, until - 1), roamPhase(until, until), roamPhase(until, at(5, 23)), roamPhase(until, at(6, 0))], [null, 'walk', 'wait', 'wait', 'hide']);
 assert.equal(roamSpot({paths, home: [24, 20], until: null, now: at(6, 1)}), null);
});

test('every step stays on a path, moves smoothly and turns with the way it walks', () => {
 const now = at(5, 10), until = now + 3_600_000;
 for (const index of [0, 1, 4]) {
  let last = null;
  for (let t = 0; t < 3_600_000; t += 100) {
   const s = roamSpot({paths, home: [24, 20], until, now: now + t, index}), gate = gateOf(paths, [s.col, s.row]);
   assert.ok(Math.hypot(gate.col - s.col, gate.row - s.row) < 1e-6 && s.hop <= 0 && s.hop >= -6);
   if (last) { const dx = (s.col - s.row) - (last.col - last.row); assert.ok(Math.hypot(s.col - last.col, s.row - last.row) < 0.06); if (last.right === s.right && Math.abs(dx) > 0.04) assert.equal(s.right, dx > 0); }
   last = s;
  }
 }
});

test('a small garden walks only on its opened land, and never on a stub', () => {
 const cut = walkable([[[0, 5], [0, 14], [28, 14]], [[3, 6], [3, 7]], [[28, 2], [28, 33]]], {right: 20, bottom: 18});
 assert.deepEqual(cut, [[[0, 5], [0, 14], [20, 14]]]);
});

test('waiting and reduced motion stand still on the path beside the pen', () => {
 const until = at(5, 10), home = [31, 20];
 assert.deepEqual(roamSpot({paths, home, until, now: until + 5}), {col: 28, row: 20, hop: 0, right: false});
 assert.deepEqual(roamSpot({paths, home, until, now: until - 5, still: true}), {col: 28, row: 20, hop: 0, right: false});
});

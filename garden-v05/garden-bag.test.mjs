import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from './progression-engine.mjs';
import {itemDisplayName} from './ui-utils.mjs';

const game = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8');

// Kho shows a name only for the slot under the finger, so a raw id («plum») hid there for weeks.
test('every item the garden can hold has a Vietnamese name', () => {
  const labels = Object.fromEntries(E.DB.crops.map(c => [c.id, c.label]));
  Object.assign(labels, Function(`return {${game.match(/Object\.assign\(labels,\{([^}]*)\}\)/)[1]}}`)());
  E.DB.animals.forEach(a => { labels[a.feed] = a.label; labels[`produce_${a.id}`] = a.produce; });
  const missing = Object.keys(E.testProfile(560, Date.now()).inventory).filter(id => !labels[id] || itemDisplayName(id, labels[id]) === id);
  assert.deepEqual(missing, []);
});

test('every ration belongs to one creature, so its slot always has a pen to go to', () => {
  const feeds = Object.values(E.CREATURE).map(c => c.feed);
  assert.equal(new Set(feeds).size, feeds.length);
});

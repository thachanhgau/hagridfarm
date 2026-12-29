import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mysteryScene, mysterySpots} from './garden-mystery-ui.mjs';
import {MYSTERY_SCENE, mysteryPicture} from './mystery-art.mjs';
import * as E from './progression-engine.mjs';
import {nextGoal, todayRows} from './next-goal.mjs';

const view = extra => ({title: 'Ai vặn cổ gà', opensAt: null, ch: 0, chapters: ['A', null, null, null, null], away: false, over: false, open: true, found: 0, total: 4,
  chapter: {title: 'A', when: '', from: 'Bác Hagrid', letter: [], clues: []}, clue: null, ask: null, ...extra});
const clue = extra => ({id: 'feathers', hint: '', where: 'Gặt cây', route: 'harvest', warm: false, ready: false, night: false, awake: true, tomorrow: false, ...extra});

test('the garden shows only what the story is at', () => {
  assert.equal(mysteryScene({title: 'x', opensAt: 10}), null);
  assert.equal(mysteryScene(null), null);
  assert.deepEqual(mysteryScene(view({open: false})), {away: false, news: true, rooster: false, spiders: false, ginny: false, meets: false, clue: null});
  assert.equal(mysteryScene(view({clue: clue()})).clue, null, 'a clue not ready lies nowhere');
  assert.equal(mysteryScene(view({found: 2, clue: clue({ready: true})})).clue, 2);
  const met = mysteryScene(view({ch: 2, found: 3, clue: clue({id: 'ginny', ready: true})}));
  assert.deepEqual([met.ginny, met.meets, met.clue, met.spiders], [true, true, null, true], 'the clue that is a meeting is Ginny herself');
  assert.equal(mysteryScene(view({ch: 0, found: 4, ask: {}})).ginny, false, 'bác Hagrid asks the first two questions');
  assert.equal(mysteryScene(view({ch: 4, found: 4, ask: {}})).ginny, true);
  assert.equal(mysteryScene(view({ch: 5, over: true, chapter: undefined})).rooster, true, 'he lives there once the story is told');
});

test('the story keeps to free ground, never two things on one spot', () => {
  const all = {rooster: true, ginny: true, clue: 2}, spots = mysterySpots(all, () => '');
  assert.deepEqual([spots.coop.col, spots.coop.row], [-2, 6]);
  const singles = [...spots.rooster, spots.ginny, spots.clue].map(String);
  assert.equal(new Set(singles).size, singles.length);
  for (const [c, r] of [...spots.rooster, spots.ginny, spots.clue]) assert.ok(!(c >= -2 && c < 0 && r >= 6 && r < 8), 'off the henhouse');
  assert.notDeepEqual(mysterySpots(all, () => '', [{col: -2, row: 6, cols: 2, rows: 2}]).coop, spots.coop, 'taken ground is left alone');
  const none = mysterySpots(all, () => 'full');
  assert.deepEqual([none.coop, none.rooster, none.ginny, none.clue], [null, [], null, null], 'a full garden draws nothing');
});

test('the goal chip names what waits; the day list counts the clues', () => {
  const goal = mystery => nextGoal(E, E.testProfile(12, 1), {mystery}, 0)?.label;
  assert.equal(goal(view({open: false})), 'A');
  assert.equal(goal(view({clue: clue({ready: true})})), 'Con Fang tìm ra dấu mới');
  assert.equal(goal(view({found: 4, ask: {}})), 'Trả lời bác Hagrid');
  const row = mystery => todayRows({mystery}, 0).find(r => r.id === 'mystery');
  assert.deepEqual([row(view({clue: clue()})).n, row(view({clue: clue()})).due], [0, true]);
  assert.equal(row(view({clue: clue({night: true, awake: false})})).due, false, 'a night clue waits for the evening');
  assert.equal(row(view({clue: clue({tomorrow: true})})).done, true);
  assert.equal(row(view({ch: 5, over: true})), undefined);
  assert.equal(row({title: 'x', opensAt: 10}), undefined);
});

test('every picture the server can name is in the folder', () => {
  for (const id of ['feathers', 'latch', 'fox', 'hens', 'shoe', 'shadow', 'lockhart', 'robe', 'crow', 'spiders', 'pipe', 'ginny', 'fang', 'mandrakes', 'forest', 'lamp', 'harvest', 'diary', 'home', 'log', 'henhouse', 'box', 'tea'])
    assert.ok(existsSync(new URL(mysteryPicture(id), import.meta.url)), id);
  for (const [id, art] of Object.entries(MYSTERY_SCENE)) assert.ok(existsSync(new URL(art.file, import.meta.url)), id);
});

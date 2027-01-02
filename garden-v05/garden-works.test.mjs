import test from 'node:test';
import assert from 'node:assert/strict';
import {WORKS_HOMES, worksAwayOf, worksFiles, worksReceiptText, worksSpots, mineLine} from './garden-works.mjs?v=27.1.11';
import {loadVisualPrefs, saveVisualPrefs} from './hpvn-bridge.mjs';
import {nextGoal, todayRows} from './next-goal.mjs?v=27.1.11';

// Section 4 «Công trình chung» + «Thẻ tem cú» (server functions/games/garden-works-core.js).
const works = (tier = 0, mine = {given: 30, goal: 60, decor: false}) => ({week: '2026-11-23', tier, mine, project: {id: 'hut'},
 tiers: [{part: 'A', items: [{item: 'pumpkin', need: 300, got: tier > 0 ? 300 : 120, points: 1}]}, {part: 'B', items: [{item: 'carrot', need: 250, got: 0, points: 2}]}, {part: 'C', items: [{item: 'mandrake', need: 100, got: 0, points: 6}]}]});

test('finished parts: one file per tier reached, each on its own free 2×2 by the hut, never on the pumpkin patch', () => {
 assert.deepEqual(worksFiles('owl', 0), []);
 assert.deepEqual(worksFiles('owl', 2), ['environment/works/owl-1.png', 'environment/works/owl-2.png']);
 assert.deepEqual(worksSpots(3, () => ''), WORKS_HOMES);
 // The first home is blocked: the part moves to the nearest free 2×2, not onto another part or the pumpkin.
 const pumpkin = {col: 5, row: 1, cols: 2, rows: 2};
 const spots = worksSpots(2, (c, r) => (c === WORKS_HOMES[0].col + 1 && r === WORKS_HOMES[0].row + 1 ? 'busy' : ''), [pumpkin]);
 const clash = (a, b) => a.col < b.col + b.cols && b.col < a.col + a.cols && a.row < b.row + b.rows && b.row < a.row + a.rows;
 assert.notDeepEqual(spots[0], WORKS_HOMES[0]);
 assert.ok(!clash(spots[0], spots[1]) && !clash(spots[0], pumpkin));
});

// Owner 02/01/2027: «các món này không xài có thể cất».
test('a finished part put away leaves its spot; the others stay where they are, and the choice survives a reload', () => {
 const away = worksAwayOf('buckbeak', ['buckbeak-3', 'hut-1']);
 assert.deepEqual(away, [2]);
 assert.deepEqual(worksFiles('buckbeak', 3, away), ['environment/works/buckbeak-1.png', 'environment/works/buckbeak-2.png']);
 assert.deepEqual(worksFiles('buckbeak', 3, [0, 1, 2]), []);
 assert.deepEqual(worksSpots(3, () => '', [], [0]), WORKS_HOMES.slice(1));
 const m = new Map(), storage = {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v)};
 saveVisualPrefs({worksAway: ['buckbeak-3', 'buckbeak-3', '<b>', 7]}, storage);
 assert.deepEqual(loadVisualPrefs(storage).worksAway, ['buckbeak-3']);
 assert.deepEqual(loadVisualPrefs({getItem: () => null}).worksAway, []);
});

test('receipts read as one line with no emoji', () => {
 assert.equal(worksReceiptText({op: 'give', item: 'pumpkin', qty: 30, given: 70, goal: 60, reached: 'Giàn giáo gỗ', reward: {decor: 'ev_works_hut', label: 'Mô hình chòi bác Hagrid'}}, () => 'Bí ngô'),
  'Đã góp 30 Bí ngô · 60/60 điểm · Xong mốc «Giàn giáo gỗ» · Nhận «Mô hình chòi bác Hagrid»');
 assert.equal(worksReceiptText({op: 'chest', water: 60, boost: 3, spring: 0}), 'Mở rương tuần · 60 Nước · 3 Nước phép');
 assert.equal(mineLine({given: 400, goal: 150}), 'Phần của con 150/150');
 assert.doesNotMatch(worksReceiptText({op: 'chest', water: 60, boost: 3, spring: 1}), /\p{Extended_Pictographic}/u);
});

test('compass: a ready stamp chest is a reward; the project is a «Hôm nay» row, the stamp card never drives the chip', () => {
 const snap = {garden: {progression: {inventory: {pumpkin: 5}}}, works: works(), stamps: {week: '2026-11-23', count: 3, need: 5, claimed: false, ready: false, lastWeek: {ready: false}}};
 const rows = todayRows(snap);
 assert.deepEqual(rows.map(r => [r.id, r.n, r.m, r.done]), [['works', 30, 60, false], ['stamps', 3, 5, false]]);
 assert.equal(rows[0].ready, true);
 const E = {DB: {animals: [], crops: [], levels: []}};
 assert.equal(nextGoal(E, {level: 40, plots: [], creatures: []}, snap).route, 'works');
 assert.equal(nextGoal(E, {level: 40}, {...snap, stamps: {...snap.stamps, lastWeek: {ready: true}}}).route, 'stamps');
 assert.equal(todayRows({...snap, works: works(1, {given: 90, goal: 60, decor: true})})[0].done, true);
});

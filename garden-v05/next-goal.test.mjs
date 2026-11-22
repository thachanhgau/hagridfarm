import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './progression-engine.mjs';
import {nextGoal, todayRows, cupGoal, storyGoal} from './next-goal.mjs';

const NOW = 1_800_000_000_000;

test('a new garden aims at the next level and names what it unlocks', () => {
  const goal = nextGoal(E, E.newGame(NOW));
  assert.deepEqual(goal.need, {id: 'xp', n: 30, route: 'plant'});
  assert.equal(goal.target.id, 'daisy');
  assert.equal(goal.label, 'Cấp 2 · Cúc trắng');
});

test('an unbuilt expansion asks for the first crop of its cost still short', () => {
  const state = E.testProfile(12, NOW);
  state.built = state.built.filter((id) => id !== 'plot_4');
  state.creatures = [{species: 'puffskein'}];
  state.inventory = {...state.inventory, pumpkin: 2, oats: 6};
  const goal = nextGoal(E, state);
  assert.equal(goal.target.id, 'plot_4');
  assert.equal(goal.label, 'Mở thửa');
  assert.deepEqual(goal.need, {id: 'pumpkin', n: 7, route: 'plant'}); // plot_4 costs 9 pumpkin + 9 oats
  state.inventory = {...state.inventory, pumpkin: 9};
  assert.deepEqual(nextGoal(E, state).need, {id: 'oats', n: 3, route: 'plant'});
  state.inventory = {...state.inventory, oats: 9};
  assert.equal(nextGoal(E, state).route, 'build');
});

test('a free bed points at the next creature to adopt', () => {
  const goal = nextGoal(E, E.testProfile(10, NOW));
  assert.equal(goal.target.id, 'puffskein');
  assert.equal(goal.need, null);
  assert.equal(goal.route, 'creature');
});

test('past 90% of a level the chip shows the XP still needed, even with a building waiting', () => {
  const state = E.testProfile(12, NOW);
  state.built = state.built.filter((id) => id !== 'plot_4');
  state.plots = state.plots.slice(0, 3);
  const row = E.DB.levels[11];
  state.xp = row.totalXP + 10;
  assert.equal(nextGoal(E, state).target.id, 'plot_4');
  state.xp = row.totalXP + Math.ceil(row.xpToNext * 0.95);
  const goal = nextGoal(E, state);
  assert.deepEqual(goal.need, {id: 'xp', n: row.xpToNext - Math.ceil(row.xpToNext * 0.95), route: 'plant'});
  assert.ok(goal.label.startsWith('Cấp 13'));
});

// «La bàn bác Hagrid» (section 1, 22/11/2026): urgent → rewards → story → today → week → growth.
const quest = (progress, target = 1) => ({progress, target});
function snapshot(over = {}) {
  return {
    garden: {progression: {level: 40, inventory: {pumpkin: 5}}},
    duty: {on: true, leave: null, fled: [], sick: [], wilted: [], gnomes: [], dead: [], clocks: {}},
    daily: {quests: [quest(1), quest(0), quest(0)], chest: {ready: false}, bonusChest: {ready: false}},
    mailUnread: 0,
    orders: {orders: [{delivered: true, items: {}}, {delivered: false, items: {pumpkin: 9}}, {delivered: false, items: {pumpkin: 2}}]},
    pumpkin: {weighed: false, cares: ['water', 'cover', 'gnome', 'feed'], pumpkin: {today: ['water'], cracked: false}},
    gnome: {slots: [{slot: 0, at: NOW - 1, thrown: true}, {slot: 1, at: NOW + 3600000, thrown: false}]},
    houseCup: {house: 'gryffindor', unlockLevel: 20, board: [{house: 'ravenclaw', label: 'Ravenclaw', points: 900}, {house: 'gryffindor', label: 'Gryffindor', points: 700}]},
    ...over,
  };
}
const goalOf = (snap) => nextGoal(E, E.testProfile(40, NOW), snap, NOW);

test('compass: each rung beats every rung below it', () => {
  const snap = snapshot({fire: {until: NOW + 60000}, mailUnread: 2});
  snap.duty.sick = [{species: 'puffskein'}];
  snap.daily.chest.ready = true;
  assert.equal(goalOf(snap).route, 'fire');
  delete snap.fire;
  assert.deepEqual([goalOf(snap).tier, goalOf(snap).route], ['urgent', 'duty']);
  snap.duty.sick = [];
  assert.equal(goalOf(snap).label, 'Mở Rương Cú Vàng');
  snap.daily.chest.ready = false;
  assert.equal(goalOf(snap).label, 'Hòm thư cú · 2 thư');
  snap.mailUnread = 0;
  assert.deepEqual([goalOf(snap).tier, goalOf(snap).route, goalOf(snap).count], ['today', 'owl', {n: 1, m: 3}]);
  snap.daily.quests = [quest(1), quest(1), quest(1)];
  assert.equal(goalOf(snap).route, 'orders'); // the 2-pumpkin order can be delivered
  snap.orders.orders.forEach((o) => { o.delivered = true; });
  assert.equal(goalOf(snap).label, 'Chăm Bí rợ');
  snap.pumpkin.pumpkin.today = ['water', 'cover', 'gnome', 'feed'];
  assert.equal(goalOf(snap).tier, 'week', 'the next Ma lùm is not up yet');
  assert.equal(goalOf(snap).label, 'Cúp Nhà · kém Ravenclaw 200 điểm');
  snap.houseCup.board.reverse();
  assert.equal(goalOf(snap).tier, 'grow');
});

test('compass: duty on leave raises nothing; a wilt clock under 2 hours does', () => {
  const snap = snapshot();
  snap.duty.clocks.wilt = NOW + 3600000;
  assert.equal(goalOf(snap).label, 'Gặt trước khi héo');
  snap.duty.clocks.wilt = NOW + 3 * 3600000;
  assert.notEqual(goalOf(snap).tier, 'urgent');
  snap.duty.leave = {from: NOW, until: NOW + 1};
  snap.duty.fled = [{species: 'puffskein'}];
  assert.notEqual(goalOf(snap).tier, 'urgent');
});

test('compass: an order the Kho cannot fill waits behind the other dailies', () => {
  const snap = snapshot();
  snap.daily.quests = [quest(1), quest(1), quest(1)];
  snap.orders.orders = [{delivered: false, items: {pumpkin: 99}}];
  assert.equal(goalOf(snap).route, 'pumpkin');
  snap.pumpkin.weighed = true;
  assert.equal(goalOf(snap).route, 'orders', 'with nothing else today it still points at the order');
});

test('«Hôm nay» rows: n/m per daily, done flags, nothing before unlock', () => {
  const rows = todayRows(snapshot({pond: {tier: 1, cast: {today: true}}, orders: {orders: [], hard: {open: null, offer: null}}}), NOW);
  assert.deepEqual(rows.map((r) => [r.id, r.n, r.m, r.done]), [
    ['owl', 1, 3, false], ['pumpkin', 1, 4, false], ['gnome', 1, 2, false], ['pond', 1, 1, true], ['hard', 1, 1, true],
  ]);
  const unsown = snapshot();
  unsown.pumpkin.pumpkin = null;
  assert.deepEqual(todayRows(unsown, NOW).find((r) => r.id === 'pumpkin'), {id: 'pumpkin', label: 'Trồng Bí rợ', n: 0, m: 1, done: false, route: 'pumpkin', icon: 'care'});
  assert.deepEqual(todayRows(null), []);
  assert.deepEqual(todayRows({garden: {progression: {level: 3}}}), []);
});

test('Cúp Nhà gap needs a house, the board and the unlock level', () => {
  assert.equal(cupGoal(snapshot({houseCup: {house: null}})), null);
  const low = snapshot();
  low.garden.progression.level = 10;
  assert.equal(cupGoal(low), null);
  assert.equal(cupGoal(snapshot(), []), null);
});

test('without a snapshot (local play) the compass is the growth goal', () => {
  assert.equal(nextGoal(E, E.newGame(NOW)).tier, 'grow');
});

test('a story chapter points at its first undone step, routed by the step key, then at «Nhiệm vụ» to claim', () => {
  const step = (key, done, extra = {}) => ({key, done, current: done ? 3 : 1, target: 3, label: 'Việc ' + key, ...extra});
  const chapter = (steps, extra = {}) => ({missions: {current: {id: 's01', title: 'Fang đi lạc', letter: 'Con thân mến! … — Hagrid', open: true, claimable: false, steps, ...extra}}});
  const route = (key, extra) => storyGoal(E, null, chapter([step(key, false, extra)]))?.route;
  const routes = {gnome: 'gnome', pumpkin_care: 'pumpkin', order: 'orders', hard: 'orders', won: 'orders', stock: 'pond', fish: 'pond', night: 'pond',
    plant_gillyweed: 'pond', plant_mint: 'plant', fruit: 'orchard', gift: 'visits', help: 'visits', trade: 'trade', built: 'build',
    creature: 'creature', bond: 'creature', craft: 'craft', craft_puff_feed: 'craft', harvest: 'plant', deliver: 'plant', level: 'plant'};
  for (const [key, want] of Object.entries(routes)) assert.equal(route(key), want, key);
  const goal = storyGoal(E, null, chapter([step('gnome', true), step('bond', false, {id: 'mooncalf'}), step('gift', false)]));
  assert.equal(goal.tier, 'story');
  assert.equal(goal.label, 'Việc bond');
  assert.equal(goal.creature, 'mooncalf');
  assert.deepEqual(goal.count, {n: 1, m: 3});
  assert.equal(goal.target.kind, 'task');
  const ready = storyGoal(E, null, chapter([step('gnome', true)], {claimable: true}));
  assert.equal(ready.route, 'missions');
  assert.equal(storyGoal(E, null, chapter([step('gnome', false)], {open: false})), null);
  assert.equal(storyGoal(E, null, {missions: {current: {id: 'm40', open: true, steps: [step('gnome', false)]}}}), null); // not a story chapter
  // The story rung sits after rewards and before today's dailies.
  const snap = {...chapter([step('trade', false)]), orders: {orders: [{delivered: false, items: {}}]}};
  assert.equal(nextGoal(E, E.testProfile(30, NOW), snap, NOW).route, 'trade');
  assert.equal(nextGoal(E, E.testProfile(30, NOW), {...snap, mailUnread: 2}, NOW).route, 'mail');
  // A gift not yet claimed keeps pointing at the mailbox after the letters were read (V26.54).
  const gift = nextGoal(E, E.testProfile(30, NOW), {...snap, mailUnread: 0, giftsWaiting: 1}, NOW);
  assert.deepEqual([gift.route, gift.label], ['mail', 'Quà chờ nhận · 1']);
});

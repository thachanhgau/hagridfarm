// Mở rộng 2 A «Dọn ma lùm»: the schedule copy matches HPVN functions/games/garden-gnome-core.js (pinned times from
// HPVN garden-gnome.test.js), the swing needs a turn, metres/combo/best stay in this browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createSwing,gnomeCell,gnomeReceiptText,gnomeSpots,gnomeViewStale,readBest,scoreThrow,throwText,tossSchedule,GNOMES,RARE_GNOMES,SWING} from './garden-gnome.mjs';

const vnClock = at => new Date(at + 7 * 3600000).toISOString().slice(11, 16);
test('schedule parity with the server: uid m1 on 2026-11-20', () => {
 assert.deepEqual(tossSchedule('m1', '2026-11-20').map(s => vnClock(s.at)), ['08:07', '09:56', '14:05', '15:54', '21:47']);
 assert.deepEqual(RARE_GNOMES, ['gnome_hat', 'gnome_beard', 'gnome_noel', 'gnome_mud', 'gnome_sleepy', 'gnome_gold']);
 assert.equal(GNOMES.gnome_gold, 'Ma lùm vàng');
});

test('spots: only popped-up, unthrown, not held; rare look from the view', () => {
 const at = Date.parse('2026-11-20T05:00:00Z');
 const view = {slots: [{slot: 0, at: at - 1, thrown: true}, {slot: 1, at: at - 1, thrown: false, rare: 'gnome_mud'}, {slot: 2, at: at - 1, thrown: false, rare: null}, {slot: 3, at: at + 1, thrown: false, rare: null}]};
 assert.deepEqual(gnomeSpots(view, at).map(s => [s.key, s.id]), [['toss:1', 'gnome_mud'], ['toss:2', 'gnome_common']]);
 assert.deepEqual(gnomeSpots(view, at, new Set([1])).map(s => s.slot), [2]);
 assert.deepEqual(gnomeSpots(null, at), []);
});

test('after VN midnight yesterday\'s gnomes hide and the view counts as stale', () => {
 const view = {slots: tossSchedule('m1', '2026-11-20').map(s => ({...s, thrown: false, rare: null}))};
 const late = Date.parse('2026-11-20T16:59:00Z'), midnight = Date.parse('2026-11-20T17:00:00Z'); // 23:59 / 00:00 VN
 assert.equal(gnomeSpots(view, late).length, 5);
 assert.equal(gnomeViewStale(view, late), false);
 assert.deepEqual(gnomeSpots(view, midnight), []);
 assert.equal(gnomeViewStale(view, midnight), true);
 assert.equal(gnomeViewStale(null, midnight), false);
});

test('swing: under a turn drops back, more turns throw further, capped', () => {
 const spin = (turns, ms) => {
  const s = createSwing([0, 0]), steps = Math.round(turns * 24);
  for (let i = 0; i <= steps; i++) s.move(Math.cos(i * Math.PI / 12) * 30, Math.sin(i * Math.PI / 12) * 30, i * ms / steps);
  return s.release(ms);
 };
 assert.equal(spin(0.5, 400).metres, null);
 const one = spin(1, 600).metres, three = spin(3, 600).metres;
 assert.ok(one >= SWING.base && three > one, `${one} < ${three}`);
 assert.equal(spin(40, 400).metres, SWING.cap);
 const still = createSwing([0, 0]); still.move(1, 1, 0); still.move(2, 1, 10);
 assert.equal(still.release(20).metres, null, 'inside the dead zone nothing counts');
});

test('combo and personal best live in localStorage only, and survive a throwing store', () => {
 const data = new Map(), store = {getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v)}, memo = {};
 assert.deepEqual(scoreThrow(20, 1000, memo, store), {metres: 20, combo: 1, best: 20, record: true});
 assert.deepEqual(scoreThrow(12, 15000, memo, store), {metres: 12, combo: 2, best: 20, record: false});
 assert.equal(scoreThrow(30, 60000, memo, store).combo, 1);
 assert.equal(readBest(store), 30);
 const broken = {getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); }};
 assert.equal(readBest(broken), 0);
 assert.equal(scoreThrow(9, 0, {}, broken).record, true);
 assert.equal(throwText({metres: 27, combo: 2, record: true}), 'Ném xa 27 m · combo ×2 · kỷ lục mới');
 assert.equal(gnomeReceiptText({slot: 1, water: 1, thrown: 2, rare: 'gnome_gold', gift: 'ev_gnome_statue'}), ' · +1 nước tưới · Sổ ma lùm ghi thêm Ma lùm vàng · đủ sáu loài, nhận Tượng ma lùm');
});

test('toss gnomes never share a spot, and throwing one does not move the others', () => {
 const spots = [1, 2, 3, 4, 5].map(slot => ({slot, base: 7}));
 for (const cells of [2, 4, 6, 10]) {
  const at = spots.map(s => JSON.stringify(gnomeCell(s, cells)));
  assert.equal(new Set(at).size, spots.length, `cells ${cells}`);
  assert.deepEqual(gnomeCell(spots[3], cells), gnomeCell({slot: 4, base: 7}, cells));
 }
});

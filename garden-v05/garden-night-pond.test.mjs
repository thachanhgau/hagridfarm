// Mở rộng 2 C «Hồ sâu về đêm»: the schedule copy matches HPVN functions/games/garden-night-pond-core.js (pinned times
// from HPVN garden-night-pond.test.js), taken visits hide only on their own night, a host view never hides any.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fullMoon,giftsLeft,nightKeyAt,nightReceiptText,nightSchedule,visitorFrame,visitorsHere,NIGHT_FILES,STAY_MIN} from './garden-night-pond.mjs';

const vnClock = at => new Date(at + 7 * 3600000).toISOString().slice(11, 16);
test('schedule parity with the server: 20/11/2026 and the full moon of 24/11/2026', () => {
 assert.deepEqual(nightSchedule('2026-11-20').map(v => `${v.id} ${vnClock(v.at)}`), ['merperson:0 20:17', 'squid:0 21:57', 'squid:1 00:12']);
 assert.deepEqual(nightSchedule('2026-11-24').map(v => `${v.id} ${vnClock(v.at)}`), ['merperson:0 19:50', 'squid:0 21:52', 'merperson:1 00:04', 'squid:1 00:07']);
 assert.deepEqual([fullMoon('2026-11-24'), fullMoon('2026-11-20'), fullMoon('2026-12-23'), fullMoon('2026-12-24'), fullMoon('2026-02-01')], [true, false, true, false, true]);
 assert.deepEqual([nightKeyAt(Date.UTC(2026, 10, 20, 12)), nightKeyAt(Date.UTC(2026, 10, 20, 21, 59)), nightKeyAt(Date.UTC(2026, 10, 20, 22)), nightKeyAt(Date.UTC(2026, 10, 20, 11, 59))], ['2026-11-20', '2026-11-20', null, null]);
 for (const v of nightSchedule('2026-11-20')) assert.equal(v.until - v.at, STAY_MIN * 60000);
});

test('visitors here: only while the visit lasts, minus tonight\'s taken; a host view shows all', () => {
 const [mp, sq] = nightSchedule('2026-11-20'), t = sq.at + 60000;
 assert.ok(mp.until <= sq.at, 'merperson has left before the squid comes');
 const view = {night: '2026-11-20', perNight: 2, taken: 1, visits: [{id: 'squid:0', taken: true}]};
 assert.deepEqual(visitorsHere(view, t), []);
 assert.deepEqual(visitorsHere({...view, night: '2026-11-19'}, t).map(v => v.id), ['squid:0'], 'last night\'s taken never hides tonight');
 assert.deepEqual(visitorsHere({...view, host: true}, t).map(v => v.id), ['squid:0']);
 assert.deepEqual(visitorsHere(view, t, new Set(['squid:0'])), []);
 assert.deepEqual(visitorsHere(null, t), []);
 assert.deepEqual(visitorsHere(view, Date.UTC(2026, 10, 21, 5)), [], 'daytime');
 assert.deepEqual([giftsLeft(view, t), giftsLeft({...view, night: '2026-11-19'}, t)], [1, 2]);
 // The emulator QA clock: the view's qaShift moves the client's clock like the server's.
 assert.deepEqual(visitorsHere({...view, visits: [], qaShift: -4 * 3600000}, t + 4 * 3600000).map(v => v.id), ['squid:0']);
 assert.equal(giftsLeft({...view, qaShift: -4 * 3600000}, t + 4 * 3600000), 1, 'giftsLeft shifts the real clock once (tonight tab passes realNow)');
});

test('frames, files and the receipt line', () => {
 const sq = {id: 'squid:0', kind: 'squid'}, mp = {id: 'merperson:0', kind: 'merperson'}, full = {id: 'merperson:1', kind: 'merperson'};
 assert.deepEqual([0, 1400, 2800, 4200].map(t => visitorFrame(sq, t)), ['squid-rise', 'squid-sink', 'ripple', 'squid-rise']);
 assert.deepEqual([visitorFrame(mp, 0), visitorFrame(mp, 1400), visitorFrame(full, 1400)], ['merperson-sit', 'merperson-sing', 'merperson-rise']);
 assert.ok(NIGHT_FILES.every(f => f.startsWith('environment/night-pond/')));
 assert.equal(nightReceiptText({kind: 'squid', gift: {item: 'fish', amount: 1}, taken: 1}), 'Mực khổng lồ tặng +1 Cá nhỏ · đêm nay đã nhận 1/2 quà.');
 assert.equal(nightReceiptText({kind: 'merperson', gift: {water: 2}, taken: 2}), 'Người cá tặng +2 nước tưới · đêm nay đã nhận 2/2 quà.');
});

test('night art is in the runtime WebP pack and deferred in the scene (code draws while it loads)', async () => {
 const {readFileSync} = await import('node:fs');
 const sources = new Set(JSON.parse(readFileSync(new URL('./runtime-webp-manifest.json', import.meta.url))).images.map(i => i.source));
 for (const file of NIGHT_FILES) assert.ok(sources.has(file), file);
 assert.match(readFileSync(new URL('./scene-renderer.mjs', import.meta.url), 'utf8'), /options\.nightPond\?\.kit\.NIGHT_FILES \?\? \[\]\) deferredFiles\.add/);
});

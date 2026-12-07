// «Khách quý ghé vườn» (Section 5, 22/11/2026): the book matches the server's 24 pages, the art exists, the spot avoids
// what stands near the hut, the visitor leads «Hôm nay» only while it is in, and the toast.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GUEST_FILES, PAGE_COUNT, SETS, guestHere, guestReceiptText, guestSpot, guestSprite, pageLine} from './garden-guests.mjs?v=27.1.10';
import {todayRows} from './next-goal.mjs?v=27.1.10';

test('six sets of four pages (server garden-guests-core PAGE_COUNT 24); every sprite file is on disk', () => {
 assert.equal(PAGE_COUNT, 24);
 assert.deepEqual(SETS.map(s => s.id), ['hedwig', 'fang', 'buckbeak', 'neville', 'luna', 'friend']);
 for (const s of SETS) assert.equal(s.pages.length, 4, s.id);
 assert.equal(pageLine(8), SETS[2].pages[0]);
 for (const file of GUEST_FILES) assert.ok(fs.existsSync(new URL(file, import.meta.url)), file);
 assert.equal(guestSprite('buckbeak', true).file, 'environment/guests/buckbeak-bow.png');
 assert.equal(guestSprite('nobody'), null);
});

test('the spot is a free 2×2 that no part or patch already holds', () => {
 const free = guestSpot(() => '');
 assert.deepEqual([free.col, free.row, free.cols], [-1, 5, 2]);
 const moved = guestSpot(() => '', [{col: -1, row: 5, cols: 2, rows: 2}]);
 assert.ok(moved && (moved.col !== -1 || moved.row !== 5));
 const blocked = guestSpot((c, r) => (c === 0 && r === 6 ? 'Chỗ này vướng.' : ''));
 assert.ok(blocked.col !== -1 || blocked.row !== 5);
});

test('«Hôm nay»: the visitor row is due only inside its two hours; met is done; toast names the page', () => {
 const today = {who: 'luna', from: 1000, until: 8000, met: false};
 const row = now => todayRows({guests: {today}}, now).find(r => r.id === 'guests');
 assert.deepEqual([row(500).due, row(2000).due, row(9000).due], [false, true, false]);
 assert.equal(todayRows({guests: {today: {...today, met: true}}}, 2000).find(r => r.id === 'guests').done, true);
 assert.equal(guestHere({today}, 7999), true);
 assert.equal(guestReceiptText({page: 4, framed: null}), 'Sổ khách quý · trang 5/24');
 assert.equal(guestReceiptText({page: 23, framed: 'hagrid-khach-6'}), 'Sổ khách quý · trang 24/24 · Khung Floo mới');
 assert.equal(guestReceiptText({page: null}), '');
});

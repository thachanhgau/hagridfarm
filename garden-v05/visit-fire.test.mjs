// Owner 01/11/2026: «Thăm liên tục» order, ‹ › walking, «ai đã chăm giúp» toast, fire time left.
import test from 'node:test';
import assert from 'node:assert/strict';
import {visitOrder, nextVisit, newHelpers, helperNames, avatarSrc, quickVisitStep, mailLine, timeAgo, tileStatus, VISIT_TABS, dayLabel} from './garden-visits-ui.mjs';
import {fireTimeLeft} from './garden-fire.mjs';

test('helpable gardens come first, most growing first; ‹ › skip to the next helpable one', () => {
  const rows = [{uid: 'a', growing: 0}, {uid: 'b', growing: 2}, {uid: 'c', growing: 5, helped: true}, {uid: 'd', growing: 6}, {uid: 'e', growing: 0}];
  const q = visitOrder(rows);
  assert.deepEqual(q.map(v => v.uid), ['d', 'b', 'a', 'c', 'e']);
  assert.equal(nextVisit(q, 'd', 1).uid, 'b');
  assert.equal(nextVisit(q, 'b', 1).uid, 'd', 'wraps to the helpable one');
  q[0].helped = true; q[1].helped = true;
  assert.equal(nextVisit(q, 'd', 1).uid, 'b', 'nothing helpable: the neighbour');
  assert.equal(nextVisit(q, 'd', -1).uid, 'e');
  assert.equal(nextVisit([{uid: 'x'}], 'x', 1), null);
});

test('the host hears each helper once, by name', () => {
  const helpers = [{uid: '1', name: 'tara', at: 10}, {uid: '2', name: 'Linh', at: 20}, {uid: '3', name: 'Mai', at: 30}];
  assert.equal(newHelpers(helpers, 30), null);
  assert.deepEqual(newHelpers(helpers, 10), {text: '🤝 Linh và Mai đã chăm giúp vườn con · cây chín sớm 30 phút', seenAt: 30});
  assert.equal(helperNames(helpers), 'tara, Linh và 1 người khác');
});

test('fire time left reads in days, hours or minutes', () => {
  assert.equal(fireTimeLeft(26 * 3600000, 0), '1 ngày 2 giờ');
  assert.equal(fireTimeLeft(3 * 3600000 + 5 * 60000, 0), '3 giờ 05 phút');
  assert.equal(fireTimeLeft(12 * 60000 - 1, 0), '12 phút');
});

test('archive avatars load from the site /media, never the cookie-less game host', () => {
  const site = 'https://hpvn-archive.net';
  assert.equal(avatarSrc('/forum-images/avatars/HPVN%202010/a b.jpg', site), site + '/media/archive-media%2Fv1%2Fforum-images%2Favatars%2FHPVN%202010%2Fa%20b.jpg?alt=media');
  assert.equal(avatarSrc('https://firebasestorage.googleapis.com/v0/b/hpvnn-archive.firebasestorage.app/o/archive-media%2Fv1%2Fforum-images%2Favatars%2Fx.gif?alt=media', site), site + '/media/archive-media%2Fv1%2Fforum-images%2Favatars%2Fx.gif?alt=media');
  assert.equal(avatarSrc(undefined, site), '');
});

test('the collapsed visit card offers help first, then the next garden, then home', () => {
  assert.equal(quickVisitStep({visit: {helped: false, hostHelpsLeft: 3}, helpsLeft: 2, many: true}), 'help');
  assert.equal(quickVisitStep({visit: {helped: true}, helpsLeft: 2, many: true}), 'next');
  assert.equal(quickVisitStep({visit: {helped: false, hostHelpsLeft: 0}, helpsLeft: 2, many: false}), 'home');
  assert.equal(quickVisitStep({visit: {helped: false}, helpsLeft: 0, many: true}), 'next');
});

// «Hòm thư cú», ♥ and tabs (owner 21/11/2026).
test('each letter reads as what the sender did', () => {
  assert.equal(mailLine({kind: 'help'}), 'chăm giúp vườn · cây chín sớm 15 phút');
  assert.equal(mailLine({kind: 'note', text: 'Vườn đẹp quá'}), 'nhắn: «Vườn đẹp quá»');
  assert.equal(mailLine({kind: 'like'}), 'thả tim vườn con');
  assert.equal(mailLine({kind: 'fire-out', price: 240}), 'dập lửa giúp · 240 G');
  assert.equal(mailLine({kind: 'trade', tradeKind: 'sale', summary: '10 Bí ngô', received: 800}), 'mua 10 Bí ngô ở Thương hội · nhận 800 G');
  assert.equal(mailLine({kind: 'trade', tradeKind: 'barter', summary: '10 Bí ngô', wantSummary: '5 Cà rốt'}), 'đổi 5 Cà rốt lấy 10 Bí ngô ở Thương hội');
  assert.equal(mailLine({kind: 'visit'}), 'ghé xem vườn');
});

test('letters show how long ago they came', () => {
  const now = 10 * 86_400_000;
  assert.equal(timeAgo(now - 20_000, now), 'vừa xong');
  assert.equal(timeAgo(now - 5 * 60_000, now), '5 phút trước');
  assert.equal(timeAgo(now - 3 * 3_600_000, now), '3 giờ trước');
  assert.equal(timeAgo(now - 2 * 86_400_000, now), '2 ngày trước');
});

test('tiles carry the ♥ count; the list has four tabs in one row', () => {
  assert.deepEqual(tileStatus({growing: 2, likes: 3}), ['can-help', '2 cây đang lớn · ♥ 3']);
  assert.deepEqual(tileStatus({growing: 0}), ['', 'Chưa có cây']);
  assert.deepEqual(VISIT_TABS.map(([id]) => id), ['recent', 'friends', 'visitors', 'liked']);
});

test('the mailbox groups letters under Hôm nay, Hôm qua, then the date (Vietnam time)', () => {
  const now = Date.UTC(2026, 10, 21, 5); // 12:00 on 21/11 in Vietnam
  assert.equal(dayLabel(now - 3_600_000, now), 'Hôm nay');
  assert.equal(dayLabel(Date.UTC(2026, 10, 20, 17, 30), now), 'Hôm nay', '17:30 UTC on the 20th is already 00:30 on the 21st in Vietnam');
  assert.equal(dayLabel(now - 86_400_000, now), 'Hôm qua');
  assert.equal(dayLabel(now - 3 * 86_400_000, now), '18/11');
});

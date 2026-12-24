// «Tuần lễ của bác Hagrid» (garden-week-ui.mjs): the pure parts. The server rules live in HPVNN functions/test/garden-week.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import {GARDEN_STAGES} from './garden-growth.mjs';
import {hiddenName, hiddenSpot, raceLetter, weekGuide, weekLetter, weekReady, weekReceiptText, weekStale} from './garden-week-ui.mjs';

const DAY = 86_400_000, start = Date.parse('2027-01-18T00:00:00+07:00');
const view = (extra = {}) => ({id: 'niffler', week: '2027-01-18', endsAt: start + 7 * DAY, day: 0, found: 1, tasks: [{done: false, claimed: false}, {opensAt: start + DAY}], chests: [{at: 3, ready: false}], hard: null, ...extra});

test('twelve hiding places are apart and inside the opened land of every stage; a blocked one moves to the nearest free tile', () => {
 for (const stage of GARDEN_STAGES) {
  const spots = Array.from({length: 12}, (_, i) => hiddenSpot(i, stage, () => ''));
  assert.equal(new Set(spots.map(s => `${s.col},${s.row}`)).size, 12, stage.name);
  assert.ok(spots.every(s => s.col >= 0 && s.col < stage.right && s.row >= 0 && s.row < stage.bottom), stage.name);
 }
 const stage = GARDEN_STAGES.at(-1), home = hiddenSpot(5, stage, () => '');
 const moved = hiddenSpot(5, stage, (c, r) => c === home.col && r === home.row ? 'busy' : '');
 assert.equal(Math.max(Math.abs(moved.col - home.col), Math.abs(moved.row - home.row)), 1);
 assert.deepEqual(hiddenSpot(5, stage, () => 'full'), home);
});

test('the badge lights for a finished task, a chest or a hard task, never for a claimed one', () => {
 assert.equal(weekReady(null), false);
 assert.equal(weekReady(view()), false);
 assert.equal(weekReady(view({tasks: [{done: true, claimed: true}]})), false);
 assert.equal(weekReady(view({tasks: [{done: true, claimed: false}]})), true);
 assert.equal(weekReady(view({chests: [{at: 3, ready: true}]})), true);
 assert.deepEqual([[3, false], [4, false], [4, true]].map(([nights, paid]) => weekReady(view({night: {goal: 4, nights, paid}}))), [false, true, false]);
 assert.equal(weekReady(view({hard: [{done: true, claimed: false}]})), true);
});

test('the view is stale from the next VN midnight on', () => {
 assert.equal(weekStale(null, start), false);
 assert.equal(weekStale(view(), start + DAY - 1), false);
 assert.equal(weekStale(view(), start + DAY), true);
 assert.equal(weekStale(view({day: 6}), start + 7 * DAY), true);
});

test('letter and receipts', () => {
 const letter = weekLetter({letter: 'Con thân mến! Chuyện là vầy. — Hagrid', closing: 'Xong rồi đó con. — Hagrid'}).letter;
 assert.deepEqual(letter.paragraphs, ['Chuyện là vầy.', 'Xong rồi đó con.']);
 assert.equal(weekReceiptText({op: 'find', day: 0}, view({found: 2})), 'Bắt được con Đào mỏ rồi. Đã bắt 2 con.');
 assert.equal(weekReceiptText({op: 'claimChest', chest: 3, reward: {label: '2 Nước phép'}}), 'Mở rương: 2 Nước phép');
 assert.equal(weekReceiptText({op: 'claimTask', index: 2, tasks: 3}), 'Xong việc thứ 3. Đã xong 3/7 việc.');
});

test('receipts and guide rows of the later rules take their numbers and words from the view', () => {
 const grow = {name: 'Fawkes', perDay: 2, gap: 6 * 3_600_000, goal: 10}, gift = {boost: 10, spring: 4}, got = 'Con nhận 10 Nước phép, 4 Nước suối thần.';
 assert.equal(weekReceiptText({op: 'grow', item: 'oats', meals: 10, gift}, {grow}), `Fawkes lớn rồi. ${got}`);
 assert.match(weekReceiptText({op: 'grow', item: 'oats', meals: 3}, {grow}), /^Fawkes đã ăn /);
 assert.equal(weekReceiptText({op: 'bed', best: false, happy: 3, plants: 5}), '3/5 cây chịu chỗ.');
 assert.equal(weekReceiptText({op: 'bed', best: true, happy: 5, plants: 5, gift}), `Khay Xuất sắc. ${got}`);
 assert.equal(weekReceiptText({op: 'night', gift}), `Đủ ca đêm. ${got}`);
 assert.equal(weekReceiptText({op: 'pick', item: 'oats', result: {right: 4}, gift}), `Cả tuần đúng 4/7 ngày. ${got}`);
 assert.equal(weekReceiptText({op: 'find', day: 3, gift}, {id: 'luna', found: 4}), `Đã lượm 4 món. ${got}`);
 assert.match(weekReceiptText({op: 'pick', item: 'oats'}, {id: 'felix'}), /^Đã chọn /);
 assert.match(weekReceiptText({op: 'pick', item: 'oats'}, {id: 'flobber'}), /^Đã cho ăn /);
 assert.equal(weekReceiptText({op: 'find', day: 1}, {id: 'luna', found: 2}), 'Đã lượm 2 món.');
 assert.deepEqual([hiddenName('niffler'), hiddenName('luna')], ['con Đào mỏ', 'món đồ của Luna']);
 const rows = (rule, extra) => weekGuide({rule, gift, goal: 4, ...extra}).map(r => r.join(': '));
 assert.ok(rows('grow', {grow}).includes('Cho ăn: Mỗi ngày 2 bữa, cách nhau 6 giờ.'));
 assert.ok(rows('night', {night: {from: 19, to: 6, goal: 4}}).includes('Quà: Làm vườn đủ 4 đêm: 10 Nước phép, 4 Nước suối thần.'));
 assert.ok(rows('race', {race: {perDay: 100, top: 3, min: 50}}).includes('Nhà thắng: Ai góp từ 50 điểm: 10 Nước phép, 4 Nước suối thần.'));
 assert.ok(rows('bed', {bed: {goal: 4}}).includes('Quà: 4 khay Xuất sắc: 10 Nước phép, 4 Nước suối thần.'));
 for (const rule of ['pick', 'find', 'crops', 'team', 'works']) assert.ok(weekGuide({rule, id: 'niffler', gift, goal: 4}).every(row => row.length === 2 && row.every(Boolean)), rule);
});

test('the letter after a race: the winner, then what this member gave and got', () => {
 const board = [['ravenclaw', 'Ravenclaw'], ['slytherin', 'Slytherin']].map(([house, label]) => ({house, label, points: 80}));
 const lines = race => raceLetter({board, ...race}).letter.paragraphs;
 assert.deepEqual(lines({winners: ['ravenclaw'], house: 'ravenclaw', n: 80, gift: {boost: 10, spring: 4}}), ['Nhà Ravenclaw thắng cuộc đua tuần rồi.', 'Con góp 80 điểm. Bác gởi con 10 Nước phép, 4 Nước suối thần.']);
 assert.deepEqual(lines({winners: ['ravenclaw', 'slytherin'], house: 'slytherin', n: 20, gift: null}), ['Nhà Ravenclaw và nhà Slytherin thắng cuộc đua tuần rồi.', 'Con góp 20 điểm.']);
 assert.equal(lines({winners: ['ravenclaw'], house: 'slytherin', n: 70, gift: null})[1], 'Con góp 70 điểm cho nhà Slytherin. Lần sau ráng nghen.');
});

test("the kitchen elves' letter: praise as written, a scolding ends with what was missing", async () => {
 const {elvesLetter} = await import('./garden-works.mjs'), name = id => ({oats: 'Yến mạch', lettuce: 'Xà lách'})[id];
 const last = {greeting: 'Thưa các cô các cậu,', signature: 'Gia tinh nhà bếp', paragraphs: ['Một.', 'Hai.'], missing: []};
 assert.deepEqual(elvesLetter(last, name).letter, {signature: 'Gia tinh nhà bếp', paragraphs: ['Một.', 'Hai.']});
 assert.equal(elvesLetter({...last, missing: [{item: 'oats', n: 199}, {item: 'lettuce', n: 40}]}, name).letter.paragraphs.at(-1), 'Còn thiếu: 199 Yến mạch, 40 Xà lách.');
 assert.match(elvesLetter({...last, missing: [{item: 'oats', n: 5}]}).letter.paragraphs.at(-1), /^Còn thiếu: 5 /); // as the game calls it
});

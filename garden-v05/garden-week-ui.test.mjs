// «Tuần lễ của bác Hagrid» (garden-week-ui.mjs): the pure parts. The server rules live in HPVNN functions/test/garden-week.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import {GARDEN_STAGES} from './garden-growth.mjs';
import {hiddenSpot, weekLetter, weekReady, weekReceiptText, weekStale} from './garden-week-ui.mjs';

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

test("the kitchen elves' letter: praise as written, a scolding ends with what was missing", async () => {
 const {elvesLetter} = await import('./garden-works.mjs'), name = id => ({oats: 'Yến mạch', lettuce: 'Xà lách'})[id];
 const last = {greeting: 'Thưa các cô các cậu,', signature: 'Gia tinh nhà bếp', paragraphs: ['Một.', 'Hai.'], missing: []};
 assert.deepEqual(elvesLetter(last, name).letter, {signature: 'Gia tinh nhà bếp', paragraphs: ['Một.', 'Hai.']});
 assert.equal(elvesLetter({...last, missing: [{item: 'oats', n: 199}, {item: 'lettuce', n: 40}]}, name).letter.paragraphs.at(-1), 'Còn thiếu: 199 Yến mạch, 40 Xà lách.');
 assert.match(elvesLetter({...last, missing: [{item: 'oats', n: 5}]}).letter.paragraphs.at(-1), /^Còn thiếu: 5 /); // as the game calls it
});

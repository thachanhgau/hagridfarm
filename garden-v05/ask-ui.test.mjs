// «Cú nhờ việc» (Section 3, 22/11/2026): what a request says, which order it links to, what can be asked, the letters.
import test from 'node:test';
import assert from 'node:assert/strict';
import {askChoices, askLine, askLink, helpToast} from './garden-ask-ui.mjs';
import {mailLine} from './garden-visits-ui.mjs';

const labels = {carrot: 'Cà rốt', pumpkin: 'Bí ngô', produce_puffskein: 'Lông bông'};
const label = id => labels[id] || id;
const orders = {orders: [{id: 'order-2026-11-22-1', items: {pumpkin: 6}, delivered: true}, {id: 'order-2026-11-22-2', items: {carrot: 9, pumpkin: 3}, delivered: false}],
  hard: {open: {items: {carrot: 40}}}};

test('a request links to the open Đơn khó first, then the first undelivered Đơn hàng needing the item', () => {
  assert.deepEqual(askLink('carrot', orders), {hard: true});
  assert.deepEqual(askLink('pumpkin', orders), {order: 'order-2026-11-22-2'});
  assert.deepEqual(askLink('daisy', orders), {});
  assert.deepEqual(askLink('carrot', {}), {});
  assert.equal(askLine({item: 'carrot', qty: 12}, label), 'Cần 12 Cà rốt');
  assert.equal(askLine({item: 'pumpkin', qty: 3, link: {kind: 'order'}}, label), 'Cần 3 Bí ngô cho Đơn hàng');
});

test('the sheet offers unlocked crops and held produce, items an order needs first; seeds and feed never', () => {
  const rows = askChoices({daisy: 0, carrot: 2, pumpkin: 0, puff_feed: 4, produce_puffskein: 1, produce_niffler: 0}, ['pumpkin', 'daisy', 'carrot'], orders);
  assert.deepEqual(rows.map(r => [r.item, r.need]), [['pumpkin', true], ['carrot', true], ['daisy', false], ['produce_puffskein', false]]);
});

test('letters read in full words: the help gift and the thank-you', () => {
  assert.equal(mailLine({kind: 'gift', item: 'carrot', qty: 4, ask: '2026-11-22-1'}, label), 'gửi 4 Cà rốt giúp việc con nhờ');
  assert.equal(mailLine({kind: 'thanks', item: 'carrot', qty: 4, cup: 10, heart: true}, label), 'cảm ơn con đã gửi 4 Cà rốt · +10 điểm Cúp Nhà · một tim vàng');
  assert.equal(mailLine({kind: 'thanks', item: 'carrot', qty: 4, cup: 0, heart: false}, label), 'cảm ơn con đã gửi 4 Cà rốt');
  assert.equal(helpToast({sent: 5, item: 'carrot', cup: 10, heart: true, goldHearts: 2}, 'Lan', label), 'Đã gửi 5 Cà rốt cho Lan · +10 điểm Cúp Nhà · tim vàng 2');
  assert.equal(helpToast({sent: 5, item: 'carrot', cup: 0, heart: false, goldHearts: 2}, 'Lan', label), 'Đã gửi 5 Cà rốt cho Lan');
});

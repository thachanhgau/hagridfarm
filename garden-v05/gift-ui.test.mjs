// «Tặng đồ» (owner 21/11/2026): what the gift sheet offers and how a gift letter reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import {giftChoices, giftLabel, clampQty} from './garden-gift-ui.mjs';
import {mailLine} from './garden-visits-ui.mjs';

test('the sheet offers every Kho item held, seed bags first; names and quantities stay in range', () => {
  const rows = giftChoices({carrot: 3, pumpkin: 0, produce_owl: 2}, {carrot: 5, pumpkin: 0});
  assert.deepEqual(rows.map(r => [r.item, r.have]), [['seed:carrot', 5], ['carrot', 3], ['produce_owl', 2]]);
  const labels = {carrot: 'Cà rốt', produce_owl: 'Lông cú'};
  assert.equal(giftLabel('seed:carrot', labels), 'Hạt cà rốt');
  assert.equal(giftLabel('produce_owl', labels), 'Lông cú');
  assert.deepEqual([clampQty(0, 5), clampQty(9, 5), clampQty('3', 5), clampQty('x', 5), clampQty(2.7, 5)], [1, 5, 3, 1, 2]);
  assert.equal(mailLine({kind: 'gift', item: 'carrot', qty: 4}, id => labels[id]), 'tặng 4 Cà rốt');
});

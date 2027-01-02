import test from 'node:test';
import assert from 'node:assert/strict';
import {boardRows} from './garden-trade-ui.mjs';

test('«Chợ» lists every open offer, the member\'s own too', () => {
  const rows = [{id: 'a', kind: 'sale', mine: true}, {id: 'b', kind: 'barter'}, {id: 'c', kind: 'sale'}];
  assert.deepEqual(boardRows(rows, 'all').map(t => t.id), ['a', 'b', 'c']);
  assert.deepEqual(boardRows(rows, 'sale').map(t => t.id), ['a', 'c']);
});

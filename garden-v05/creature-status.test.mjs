// Bệ hạ 26/12/2026: ô trạng thái («sẵn sàng», bữa ăn, quà) đứng trên đầu thú, không che thú nào.
import test from 'node:test';
import assert from 'node:assert/strict';
import {headOf, clearLabelX} from './scene-renderer.mjs';

test('the status stands on the drawn head, and follows a flying or drifting creature', () => {
 const asset = {pivotY: 90, bounds: {x: 0, y: 12, w: 60, h: 80}};
 assert.deepEqual(headOf({xy: [100, 200], asset}), [100, 122]);
 assert.deepEqual(headOf({xy: [100, 200], asset, hop: -40, drift: 6}), [106, 82]);
});

test('a status steps aside from a creature behind it, and stays put when nothing is there', () => {
 assert.equal(clearLabelX(100, 50, 28, 36, []), 100);
 assert.equal(clearLabelX(100, 50, 28, 36, [{l: 100, t: 10, w: 60, h: 60}]), 76, 'away from the one on its right');
 assert.equal(clearLabelX(100, 50, 28, 36, [{l: 100, t: 60, w: 60, h: 60}]), 100, 'a creature below it is not covered');
});

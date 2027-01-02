import test from 'node:test';
import assert from 'node:assert/strict';
import {pickQuality, lowerQuality, tooSlow, normalizeGraphics, QUALITY} from './graphics-quality.mjs';
import {surfaceDensity} from './render-resolution.mjs';

test('graphics level from the device: weak → Nhẹ, mid → Vừa, phone or strong desktop → Đẹp', () => {
  assert.equal(pickQuality({memory: 2, cores: 8}), 'low');
  assert.equal(pickQuality({cores: 2}), 'low');
  assert.equal(pickQuality({cores: 4, mobile: true}), 'high'); // iPhone
  assert.equal(pickQuality({memory: 4, cores: 8, mobile: true}), 'medium');
  assert.equal(pickQuality({cores: 4}), 'medium');
  assert.equal(pickQuality({memory: 4, cores: 8}), 'medium');
  assert.equal(pickQuality({cores: 10}), 'high'); // Safari: no deviceMemory
  assert.equal(pickQuality({}), 'high');
});

test('slow first frames step one level down, never below Nhẹ; one slow build is not enough', () => {
  assert.equal(lowerQuality('high'), 'medium');
  assert.equal(lowerQuality('low'), 'low');
  assert.equal(tooSlow([900, 12, 14, 11, 13, 12, 15, 11, 12, 13]), false);
  assert.equal(tooSlow(Array(12).fill(55)), true);
  assert.equal(tooSlow(Array(5).fill(90)), false);
  assert.equal(normalizeGraphics('bogus'), 'auto');
  assert.equal(normalizeGraphics('low'), 'low');
});

test('the level caps the surface density (Nhẹ and Vừa draw native pixels)', () => {
  assert.deepEqual(Object.values(QUALITY).map((level) => surfaceDensity(2560, 1440, 3, level.maxDensity)), [1, 1, 2]);
});

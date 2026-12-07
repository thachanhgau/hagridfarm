import test from 'node:test';
import assert from 'node:assert/strict';
import {pickQuality, lowerQuality, tooSlow, normalizeGraphics, QUALITY} from './graphics-quality.mjs';
import {surfaceDensity} from './render-resolution.mjs';

test('graphics level from the device: weak → Nhẹ, phone or mid → Vừa, strong desktop → Đẹp', () => {
  assert.equal(pickQuality({memory: 2, cores: 8}), 'low');
  assert.equal(pickQuality({cores: 2}), 'low');
  assert.equal(pickQuality({memory: 8, cores: 8, mobile: true}), 'medium');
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

test('the level caps the surface density (Nhẹ draws native pixels)', () => {
  assert.equal(surfaceDensity(2560, 1440, 3, false, QUALITY.low.maxDensity), 1);
  assert.equal(surfaceDensity(2560, 1440, 3, false, QUALITY.medium.maxDensity), 1.25);
  assert.ok(surfaceDensity(2560, 1440, 3, false, QUALITY.high.maxDensity) > 1.25);
  assert.equal(surfaceDensity(2560, 1440, 3, true, QUALITY.high.maxDensity), 1.25);
});

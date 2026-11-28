import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PUMPKIN_BED, PUMPKIN_SPRITE_Y_OFFSET, PUMPKIN_YARD_ART, PUMPKIN_YARD_FILES, PUMPKIN_YARD_SPOTS, pumpkinBedCorners, drawPumpkinYardGround, drawPumpkinSparkles, pumpkinYardObjects} from './garden-pumpkin-yard.mjs';
import {PUMPKIN_YARD} from './garden-growth.mjs';
import {collectLightSources} from './garden-atmosphere.mjs';
import {HD_ART} from './hd-art.mjs';

const iso = (c, r) => [1120 + (c - r) * 32, 300 + (c + r) * 16];
const recorder = () => ({
  calls: [],
  save() {},
  restore() {},
  fillRect(x, y, w, h) { this.calls.push([x, y, w, h, this.fillStyle]); },
});

test('Vườn Bí Rợ 6×6 bay has exact 2-cell symmetry around its giant pumpkin bed', () => {
  assert.equal(PUMPKIN_YARD.right - PUMPKIN_YARD.col, 6);
  assert.equal(PUMPKIN_YARD.rowBottom - PUMPKIN_YARD.rowTop, 6);
  assert.equal((PUMPKIN_BED.col - 0.5) - PUMPKIN_YARD.col, 2);
  assert.equal(PUMPKIN_YARD.right - (PUMPKIN_BED.col + PUMPKIN_BED.cols - 0.5), 2);
  assert.equal((PUMPKIN_BED.row - 0.5) - PUMPKIN_YARD.rowTop, 2);
  assert.equal(PUMPKIN_YARD.rowBottom - (PUMPKIN_BED.row + PUMPKIN_BED.rows - 0.5), 2);
  assert.equal(PUMPKIN_SPRITE_Y_OFFSET, 8);
});

test('Vườn Bí Rợ stepping stones and sparkles are deterministic and use integer pixels', () => {
  assert.equal(pumpkinBedCorners(iso, PUMPKIN_BED).length, 4);
  for (const weatherMode of ['clear', 'rain', 'autumn', 'snow']) {
    const a = recorder(), b = recorder();
    const res = drawPumpkinYardGround(a, {iso, weatherMode});
    drawPumpkinYardGround(b, {iso, weatherMode});
    assert.deepEqual(a.calls, b.calls);
    assert.equal(res.stones, 6);
    assert.ok(a.calls.every(call => call.slice(0, 4).every(Number.isInteger)));
  }
  const sp = recorder();
  drawPumpkinSparkles(sp, 640, 250, 1200);
  assert.ok(sp.calls.length > 0 && sp.calls.every(call => call.slice(0, 4).every(Number.isInteger)));
});

test('Vườn Bí Rợ HD landmarks exist, are in runtime-webp, and arch lanterns glow at night', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('./runtime-webp-manifest.json', import.meta.url)));
  const sources = new Set(manifest.images.map(i => i.source));
  for (const file of PUMPKIN_YARD_FILES) {
    assert.ok(fs.existsSync(new URL(file, import.meta.url)), file);
    assert.ok(HD_ART[file], `HD registration missing for ${file}`);
    assert.ok(sources.has(file), `runtime-webp missing for ${file}`);
  }
  assert.deepEqual(PUMPKIN_YARD_SPOTS.plinth, [-8.5, 6.5]);
  const objects = pumpkinYardObjects(iso, 'clear');
  assert.equal(objects.length, 3);
  assert.ok(objects.some(o => o.id === 'pumpkin-arch'));
  assert.ok(objects.some(o => o.id === 'pumpkin-wagon'));
  assert.ok(objects.some(o => o.id === 'pumpkin-scale'));
  const lights = collectLightSources([...objects, {kind: 'pumpkin', xy: [640, 278]}]);
  assert.equal(lights.length, 3);
  for (const l of lights) assert.ok(l.radius >= 60);
});

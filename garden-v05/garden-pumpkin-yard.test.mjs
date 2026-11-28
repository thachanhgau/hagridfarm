import test from 'node:test';
import assert from 'node:assert/strict';
import {PUMPKIN_BED, pumpkinBedCorners, drawPumpkinYardGround, pumpkinYardObjects} from './garden-pumpkin-yard.mjs';
import {collectLightSources} from './garden-atmosphere.mjs';

const iso = (c, r) => [1120 + (c - r) * 32, 300 + (c + r) * 16];
const recorder = () => ({
  calls: [],
  save() {},
  restore() {},
  beginPath() {},
  moveTo() {},
  lineTo() {},
  closePath() {},
  fill() {},
  fillRect(x, y, w, h) { this.calls.push([x, y, w, h, this.fillStyle]); },
});

test('Vườn Bí Rợ ground is deterministic across every weather and keeps integer pixel rects', () => {
  const corners = pumpkinBedCorners(iso, PUMPKIN_BED);
  assert.equal(corners.length, 4);
  for (const weatherMode of ['clear', 'rain', 'autumn', 'snow']) {
    const a = recorder(), b = recorder();
    const res = drawPumpkinYardGround(a, {iso, weatherMode});
    drawPumpkinYardGround(b, {iso, weatherMode});
    assert.deepEqual(a.calls, b.calls);
    assert.equal(res.stones, 6);
    assert.ok(a.calls.length > 40);
    assert.ok(a.calls.every(call => call.slice(0, 4).every(Number.isInteger)));
  }
});

test('Vườn Bí Rợ threshold has twin lantern gateposts that emit warm night light', () => {
  const objects = pumpkinYardObjects(iso, 'clear');
  const rails = objects.filter(o => o.kind === 'pumpkin-rail');
  const posts = objects.filter(o => o.kind === 'pumpkin-post');
  assert.equal(rails.length, 2);
  assert.equal(posts.length, 2);
  const lights = collectLightSources(objects);
  assert.equal(lights.length, 2);
  for (const light of lights) assert.ok(light.radius >= 60);
  const ctx = recorder();
  for (const obj of objects) obj.draw(ctx);
  assert.ok(ctx.calls.length > 20);
});

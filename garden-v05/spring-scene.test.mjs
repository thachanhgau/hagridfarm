import test from 'node:test';
import assert from 'node:assert/strict';
import {WEATHER_CHOICES} from './v24-visuals.mjs';
import {HOGWARTS_EVENTS} from './garden-events.mjs';
import fs from 'node:fs';
import {inSpring, springWeather, springEvent, SPRING_PLACES} from './spring-products.mjs';

test('spring: snow, falling leaves and the Yule dressing all show the spring garden', () => {
  assert.equal(inSpring('2027-01-02') && inSpring('2027-04-30'), true);
  assert.equal(inSpring('2027-05-01'), false);
  assert.deepEqual(WEATHER_CHOICES.map(c => springWeather(c.id)), ['clear', 'rain', 'clear', 'clear']);
  assert.deepEqual(HOGWARTS_EVENTS.filter(e => springEvent(e.id) !== e.id).map(e => e.id), ['event_yule']);
});

// «Làng quê» stands in for «Tiên cảnh» in the renderer, so it must offer all the renderer asks a backdrop for.
test('both spring backdrops answer the same calls, each with its own pictures', async () => {
  const tien = await import('./garden-spring.mjs'), lang = await import('./garden-village.mjs');
  const used = [...new Set(fs.readFileSync(new URL('./scene-renderer.mjs', import.meta.url), 'utf8').match(/\bspring\.\w+/g))].map(call => call.slice(7));
  assert.ok(used.length > 15);
  for (const name of used) assert.equal(typeof lang[name], typeof tien[name], name);
  assert.deepEqual(SPRING_PLACES.map(p => p.id), [tien.PLACE, lang.PLACE]);
  const shipped = new Set(JSON.parse(fs.readFileSync(new URL('./runtime-webp-manifest.json', import.meta.url))).images.map(i => i.source));
  for (const kit of [tien, lang]) for (const night of [false, true]) for (const file of kit.springFiles(night)) assert.ok(shipped.has(file), file);
});

// The village pond, bamboo and haystack corner are drawn at the forest lake's place, so each needs the old picture's canvas.
test('«Làng quê» redraws the lake on the same canvases', async () => {
  const {SWAP} = await import('./garden-village.mjs');
  const size = file => {const b = fs.readFileSync(new URL('./' + file, import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)];};
  assert.ok(Object.keys(SWAP).length);
  for (const [old, now] of Object.entries(SWAP)) assert.deepEqual(size(now), size(old), now);
});

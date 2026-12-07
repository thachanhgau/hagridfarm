// Tải nhẹ (07/12/2026): the first frame waits for the ground only; a lost image never stops the garden.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import scene from './scene-data.json' with {type: 'json'};
import motion from './motion-data.json' with {type: 'json'};
import * as E from './progression-engine.mjs';
import {runtimeImageUrl} from './runtime-image-url.mjs';

globalThis.FARM_SCENE = structuredClone(scene);
globalThis.FARM_MOTION = motion;
vm.runInNewContext(fs.readFileSync(new URL('./level-assets.js', import.meta.url), 'utf8'), {window: {FARM_MOTION: motion}});
const {createGarden} = await import('./scene-renderer.mjs');
const manifest = JSON.parse(fs.readFileSync(new URL('./decor-assets-manifest.json', import.meta.url), 'utf8'));

function canvasWith(Image) {
  const drawn = [];
  const context = new Proxy({}, {get: (o, k) => k === 'drawImage' ? (image) => drawn.push(image.source) : k === 'measureText' ? () => ({width: 64}) : k === 'getImageData' ? (x, y, width, height) => ({width, height, data: new Uint8ClampedArray(width * height * 4)}) : (o[k] ??= () => {})});
  const make = () => ({width: 0, height: 0, dataset: {}, getContext: () => context, getBoundingClientRect: () => ({left: 0, top: 0, width: 1, height: 1}), ownerDocument: {createElement: () => make(), defaultView: {Image}}});
  return {canvas: make(), drawn};
}
const settle = () => new Promise((resolve) => setImmediate(resolve));
const level500 = () => { const now = 1_700_000_000_000, state = E.testProfile(500, now); state.creatures = E.DB.animals.filter(a => a.habitat !== 'pond').slice(0, 4).map(a => ({id: 'creature-' + a.id, type: 'creature', species: a.id, adoptedAt: now, mealsCompleted: a.mealsToAdult, meal: null, cyclesClaimed: 0})); return {now, state}; };

test('the first frame waits for the ground only; what the garden draws loads with it, nothing else', async () => {
  const requested = new Set();
  class Image { naturalWidth = 64; naturalHeight = 64; set src(value) { this.source = value; requested.add(value); queueMicrotask(() => this.onload?.()); } }
  const {canvas, drawn} = canvasWith(Image);
  const garden = await createGarden(canvas, {decorAssets: manifest.items});
  assert.ok(requested.size <= 30, `${requested.size} images before the first frame`);
  const {now, state} = level500();
  garden.render(state, {now, clock: 0, propsVisible: true});
  const asked = requested.size;
  assert.ok(asked < 250, `${asked} images for a level-500 garden (was ~580 for every garden)`);
  await settle();
  drawn.length = 0;
  garden.render(state, {now, clock: 0, propsVisible: true});
  const creatureUrls = new Set(motion.items.filter(i => state.creatures.some(c => c.species === i.id)).flatMap(i => i.frames.map(f => runtimeImageUrl(f.file || f))));
  assert.ok(drawn.some(src => creatureUrls.has(src)), 'the garden\'s creatures draw once their art is in');
  assert.ok(garden.groundShown(), 'ground and first-frame art are in: the cover may lift');
});

test('one lost image still draws the garden (it used to stop it with «Không mở được cảnh vườn»)', async () => {
  let lost = null;
  class Image { naturalWidth = 64; naturalHeight = 64; set src(value) { this.source = value; lost ??= value; queueMicrotask(() => (value === lost ? this.onerror : this.onload)?.()); } }
  const {canvas} = canvasWith(Image);
  const garden = await createGarden(canvas, {decorAssets: manifest.items}); // tried 3 times, 1 s then 3 s apart
  assert.equal(garden.missing.length, 1, 'the lost image is given up, not thrown');
  const {now, state} = level500();
  assert.doesNotThrow(() => garden.render(state, {now, clock: 0, propsVisible: true}));
  await settle();
  assert.doesNotThrow(() => garden.render(state, {now, clock: 0, propsVisible: true}));
});

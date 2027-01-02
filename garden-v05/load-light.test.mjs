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

// Ticket #136 (01/01/2027): the day winter art was no longer preloaded, no garden opened («false is not iterable»).
test('outside winter the garden opens with no winter art to preload', async () => {
  class Image { naturalWidth = 64; naturalHeight = 64; set src(value) { this.source = value; queueMicrotask(() => this.onload?.()); } }
  const page = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8').match(/winterFiles:(\(\)=>.+?),groundHost:/)[1];
  const winterFiles = vm.runInNewContext(`const winterSoon=false,winterKit=null,springNow=()=>null,atmosphereMode='day';${page}`);
  await assert.doesNotReject(createGarden(canvasWith(Image).canvas, {decorAssets: manifest.items, winterFiles}));
});

// Đại tu Đợt 1 (24/12/2026): what is on screen first, HD after it, what is outside the screen last.
test('sprites in view load first; those outside the screen and the HD files wait until they are in', async () => {
  const pending = [], asked = [];
  class Image { naturalWidth = 64; naturalHeight = 64; width = 128; height = 128; set src(value) { this.source = value; asked.push(value); if (this.held = asked.live) pending.push(this); else queueMicrotask(() => this.onload?.()); } }
  const {canvas} = canvasWith(Image), context = canvas.getContext('2d');
  context.getTransform = () => ({a: 1, b: 0, c: 0, d: 1, e: 0, f: 0});
  let view = {left: 0, top: 0, width: 2560, height: 1440}; // the whole world on a 200 px screen: most of it is outside
  canvas.getBoundingClientRect = () => view;
  const make = canvas.ownerDocument.createElement; canvas.ownerDocument = {createElement: make, defaultView: {Image, innerWidth: 200, innerHeight: 200, devicePixelRatio: 2}};
  const garden = await createGarden(canvas, {decorAssets: manifest.items});
  const {now, state} = level500(), frame = () => garden.render(state, {now, clock: 0, propsVisible: true});
  asked.length = 0; asked.live = true;
  frame(); frame();
  const first = [...asked];
  assert.ok(!first.some((url) => url.includes('/hd')), 'no HD while the sprites in view are on their way');
  assert.equal(garden.artSettled(), false);
  asked.live = false;
  for (const image of pending.splice(0)) image.onload();
  await settle(); frame(); await settle(); frame();
  assert.ok(asked.length - first.length > first.length, `${first.length} in view, then ${asked.length - first.length}`);
});

test('tray images wait for the first frame: shown ones, then the closed trays\'', async () => {
  const {el, holdImages, releaseImages} = await import('./ui-utils.mjs');
  globalThis.document = {createElement: (tag) => ({tag, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] ?? null; }, getClientRects() { return this.shown ? [1] : []; }})};
  try {
    holdImages();
    const shown = el('img', {src: 'a.png'}), hidden = el('img', {src: 'b.png'}), taken = el('img', {src: 'c.png'}), icon = el('img', {src: 'data:image/svg+xml,x'});
    shown.shown = true;
    assert.equal(shown.attrs.src, undefined); assert.ok(icon.attrs.src, 'an inline icon needs no line');
    taken.setAttribute('src', 'other.png');
    releaseImages(true);
    assert.ok(shown.attrs.src); assert.equal(hidden.attrs.src, undefined);
    assert.ok(el('img', {src: 'd.png'}).attrs.src, 'built after the first release: at once');
    hidden.shown = true; releaseImages(true);
    assert.ok(hidden.attrs.src, 'its tray opened'); assert.equal(taken.attrs.src, 'other.png');
  } finally { delete globalThis.document; }
});

// Ticket #161 (02/01/2027): one failed copy of the sky left the pine forest around the cloud scene for the whole visit.
test('the picture around the garden follows its scene even when the sky copy or a tile fails', async () => {
  class Image { naturalWidth = 64; naturalHeight = 64; set src(value) { this.source = value; this.currentSrc = value; queueMicrotask(() => this.onload?.()); } get src() { return this.source; } }
  const {canvas} = canvasWith(Image), props = {}, realFetch = globalThis.fetch, {createObjectURL, revokeObjectURL} = URL;
  canvas.parentElement = {style: {setProperty: (name, value) => { props[name] = value; }}};
  const make = canvas.ownerDocument.createElement; let encodes = true, n = 0;
  canvas.ownerDocument.createElement = () => Object.assign(make(), {toBlob: (done) => done(encodes ? {} : null)});
  globalThis.fetch = () => Promise.reject(new TypeError('offline')); URL.createObjectURL = () => 'blob:' + ++n; URL.revokeObjectURL = () => {};
  const ground = () => props['--scenic-ground'], wait = () => new Promise((resolve) => setTimeout(resolve, 20));
  try {
    const garden = await createGarden(canvas, {decorAssets: manifest.items}), {now, state} = level500();
    const show = (extra) => garden.render(state, {now, clock: 0, propsVisible: true, ...extra});
    show({}); await wait();
    const forest = ground(); assert.match(forest, /^url\("blob:\d+"\), url\("blob:\d+"\)$/);
    const spring = await import('./garden-spring.mjs'), sky = runtimeImageUrl(spring.SPRING_TILE), springKit = {...spring, drawRoad() {}, drawPetals() {}}; // the pretend canvas has no pixels
    encodes = false; show({springKit}); await settle(); show({springKit});
    assert.equal(ground(), 'none', 'the forest goes at once, before the sky tiles are in');
    await wait(); assert.equal(ground(), `none, url("${sky}")`);
  } finally { globalThis.fetch = realFetch; Object.assign(URL, {createObjectURL, revokeObjectURL}); }
});

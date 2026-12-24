// Gói ảnh (đại tu Đợt 6, 24/12/2026): a pack gives the very bytes of the single files; without it the single files still load.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import {HD_ART} from './hd-art-all.mjs';

const here = (file) => new URL(file, import.meta.url), single = await import('./runtime-image-url.mjs?single');
globalThis.document = {}; // packs are for a page
const decode = (url) => Buffer.from(url.replace('data:image/webp;base64,', ''), 'base64');

test('every pack is on disk, named by its content, and its rule covers what it holds', async () => {
  const files = single.IMAGE_PACKS.map((row) => row[2]);
  assert.deepEqual(fs.readdirSync(here('image-packs')).sort(), files.map((file) => file.split('/')[1]).sort(), 'no stray pack');
  for (const [kind, rule, file] of single.IMAGE_PACKS) {
    assert.equal(/-(\w{12})\.js$/.exec(file)[1], crypto.createHash('sha256').update(fs.readFileSync(here(file))).digest('hex').slice(0, 12), file);
    const keys = Object.keys((await import(here(file))).default), first = single.IMAGE_PACKS.filter((row) => row[0] === kind);
    if (kind === 'hd' || kind === 'tray2') continue; // held under the 2× file's name, asked for by the 1× source
    for (const key of keys) assert.equal(first.find((row) => new RegExp(row[1]).test(key))?.[2], file, key);
    assert.ok(keys.length > 5 && new RegExp(rule).test(keys[0]));
  }
});

test('a packed picture is the single file byte for byte; other kinds and unknown art wait for nothing', async () => {
  const source = 'environment/winter/oak.png', art = await import('./runtime-image-url.mjs?packed');
  assert.match(art.runtimeImageUrl(source), /^runtime-webp\/environment\/winter\/oak\.webp\?v=/, 'single until its pack is in');
  const pack = art.imagePack(source);
  assert.ok(pack instanceof Promise); await pack;
  assert.equal(art.imagePack(source), null, 'in: nothing to wait for');
  assert.deepEqual(decode(art.runtimeImageUrl('./' + source + '?v=old')), fs.readFileSync(here('runtime-webp/environment/winter/oak.webp')));
  for (const value of ['decor-assets/native/decor_pumpkin_lantern.png', 'data:image/svg+xml,x', null, undefined]) assert.equal(art.imagePack(value), null);
  const packed = art.runtimeImageUrl(source); assert.equal(art.runtimeImageUrl(packed), packed);
  await art.imagePack('native-complete-objects/fang/frame-01.png', 'hd');
  const hd = HD_ART['native-complete-objects/fang/frame-01.png'].file;
  assert.deepEqual(decode(art.runtimeImageUrl(hd)), fs.readFileSync(here(hd)));
});

test('a pack that cannot load leaves its pictures to their own files', async () => {
  const code = fs.readFileSync(here('runtime-image-url.mjs'), 'utf8').replaceAll('image-packs/tuyet-', 'image-packs/gone-').replaceAll('import.meta.url', JSON.stringify(import.meta.url));
  const art = await import('data:text/javascript,' + encodeURIComponent(code));
  await art.imagePack('environment/winter/oak.png');
  assert.equal(art.imagePack('environment/winter/oak.png'), null);
  assert.match(art.runtimeImageUrl('environment/winter/oak.png'), /^runtime-webp\/environment\/winter\/oak\.webp/);
});

test('a creature drawn from a motion sheet has its tray cell packed, and the icon places a cell as a cell', async () => {
  const {icon} = await import('./ui-utils.mjs');
  const made = [];
  globalThis.document = {createElement: (tag) => { const e = {tag, style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; if (k === 'src') this.src = v; }, getAttribute(k) { return this.attrs[k] ?? null; }, append() {}}; made.push(e); return e; }, createTextNode: (text) => text};
  try {
    const frame = {file: 'creature-motion-assets/native/merfolk/left-atlas.png', width: 128, height: 128, bounds: {x: 32, y: 27, w: 64, h: 81}, atlasRect: {x: 384, y: 0, w: 128, h: 128}};
    icon(new Map([['merfolk', {frames: [null, null, null, frame]}]]), 'merfolk', 3, 81);
    const img = made.find((e) => e.tag === 'img');
    await single.imagePack(frame.file + '#384,0,128,128', 'tray1');
    assert.match(single.runtimeImageUrl(frame.file + '#384,0,128,128'), /^data:/);
    // A sharp screen shows the srcset picture: `src` still names the sheet (the two empty cells of 24/12/2026).
    Object.assign(img, {src: 'runtime-webp/sheet.webp', currentSrc: 'data:image/webp;base64,x', naturalWidth: 128, naturalHeight: 128}); img.onload();
    assert.deepEqual([img.style.width, img.style.left, img.style.top], ['128px', '-23.5px', '-27px']);
    Object.assign(img, {currentSrc: 'https://x/sheet.webp', naturalWidth: 1536}); img.style.left = 'kept'; img.onload();
    assert.deepEqual([img.style.width, img.style.left], ['1536px', 'kept']);
  } finally { globalThis.document = {}; }
});

test('a decoration\'s tray picture waits until its tray is open (258 of them loaded behind a closed one, 24/12/2026)', async () => {
  const {rowIcon} = await import('./build-decor-dock.mjs');
  globalThis.document = {createElement: (tag) => ({tagName: tag.toUpperCase(), style: {}, setAttribute() {}, append() {}})};
  try { assert.equal(rowIcon(new Map(), {id: 'scene:pond'}, null).loading, 'lazy'); } finally { globalThis.document = {}; }
});

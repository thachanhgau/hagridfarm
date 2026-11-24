// Art contract for the Người cá + Nàng tiên sprites (build-mer-fairy-art.mjs): every file exists, binary alpha, sprite palette only,
// ink off the canvas edge, HD drawn at density 2 (not a 2× upscale), WebP published; pond scenery passes the grid-fit rules of
// docs/grid-fit-guideline.md (audit-grid-fit.mjs FIT) on its footprint.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {SPRITE_PALETTE} from './palette.mjs';
import {MER_FAIRY_CREATURES, MER_FAIRY_SUBMERGED, MER_FAIRY_SCENERY, MER_FAIRY_ITEMS, MER_FAIRY_SKILLS, MER_FAIRY_KEEPSAKES} from './mer-fairy-art.mjs';
import {KEEPSAKE_ART} from './complete-object-art.mjs';
import {runtimeImageUrl} from './runtime-image-url.mjs';
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const palette = new Set(SPRITE_PALETTE.map(h => h.toLowerCase()));
const hex = (d, i) => '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');

async function ink(file) {
  const {data, info: {width: w, height: h}} = await sharp(new URL(file, import.meta.url).pathname).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, a = data[i + 3];
    assert.ok(a === 0 || a === 255, `${file}: alpha ${a} at ${x},${y}`);
    if (!a) continue;
    assert.ok(palette.has(hex(data, i)), `${file}: ${hex(data, i)} is not a sprite colour`);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  assert.ok(x1 >= 0, file + ' is empty');
  assert.ok(x0 > 0 && y0 > 0 && x1 < w - 1 && y1 < h - 1, file + ': ink touches the canvas edge');
  let blocks = 0, flat = 0; // share of one-colour 2×2 blocks; ≥ 0.9 = an upscale, not drawn at this density
  for (let y = 0; y + 1 < h; y += 2) for (let x = 0; x + 1 < w; x += 2) {
    const v = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].map(([px, py]) => data.readUInt32LE((py * w + px) * 4));
    if (!v.some(n => n >>> 24)) continue; blocks++; if (v.every(n => n === v[0])) flat++;
  }
  return {w, h, x0, y0, x1, y1, flat2x2: flat / blocks};
}
const webp = file => assert.ok(fs.existsSync(new URL(runtimeImageUrl(file).split('?')[0], import.meta.url)), 'no WebP for ' + file);

test('creature frames: shared canvas and pivot per sheet, both facings, HD at density 2, atlases published', async () => {
  const sheets = [['merfolk', MER_FAIRY_CREATURES.merfolk, 20], ['fairy', MER_FAIRY_CREATURES.fairy, 24], ['merfolk submerged', MER_FAIRY_SUBMERGED.merfolk, 8]];
  for (const [name, sheet, count] of sheets) {
    for (const direction of ['right', 'left']) {
      assert.equal(sheet.frames[direction].length, count, name);
      assert.equal(sheet.hd[direction].length, count, name + ' HD');
      for (const [i, f] of sheet.frames[direction].entries()) {
        assert.deepEqual([f.width, f.height, f.pivotX, f.pivotY], [sheet.canvas.width, sheet.canvas.height, sheet.canvas.pivotX, sheet.canvas.pivotY], f.file);
        const m = await ink(f.file), hd = sheet.hd[direction][i], mh = await ink(hd.file);
        assert.deepEqual([m.w, m.h], [f.width, f.height], f.file);
        assert.deepEqual([mh.w, mh.h], [f.width * 2, f.height * 2], hd.file);
        assert.ok(mh.flat2x2 < 0.9, hd.file + ' is an upscale');
      }
      webp(sheet.atlases[direction].file);
      assert.equal(sheet.atlases[direction].frames.length, count);
    }
  }
  assert.deepEqual([...new Set(MER_FAIRY_CREATURES.fairy.frames.right.map(f => f.clip))], ['growth', 'idle', 'action', 'eat', 'care', 'night']);
  assert.deepEqual([...new Set(MER_FAIRY_SUBMERGED.merfolk.frames.right.map(f => f.clip))], ['growth', 'swim']);
});

test('pond scenery fits its footprint (grid-fit rules: side, fill, height, feet, pixel density)', async () => {
  const FIT = {side: 4, footAbove: 4, footBelow: 2, minFill: 0.55, maxHeight: 224};
  for (const [id, s] of Object.entries(MER_FAIRY_SCENERY)) {
    const m = await ink(s.file), [long, short] = s.footprint, W = (long + short) * 32, half = {x: W / 2, y: W / 4};
    assert.equal(s.width, W, id);
    const cy = s.pivotY - s.footLift * 32, front = cy + half.y, foot = m.y1 + 1;
    assert.ok(Math.max(s.pivotX - half.x - m.x0, m.x1 + 1 - (s.pivotX + half.x)) <= FIT.side, id + ' spills sideways');
    assert.ok(m.x1 - m.x0 + 1 >= W * FIT.minFill, id + ' too small for its ground');
    assert.ok(m.y1 - m.y0 + 1 <= Math.min(2 * W, FIT.maxHeight), id + ' too tall');
    assert.ok(foot >= cy - FIT.footAbove && foot <= front + FIT.footBelow, `${id} foot ${foot} outside ${cy}..${front}`);
    assert.ok(m.flat2x2 < 0.9, id + ' is an upscale');
    const hd = await ink(s.hd); assert.deepEqual([hd.w, hd.h], [s.width * 2, s.height * 2]); assert.ok(hd.flat2x2 < 0.9, s.hd);
    webp(s.file);
  }
});

test('icons, skill icons and keepsakes keep the shipped canvases', async () => {
  const keep = Object.values(KEEPSAKE_ART)[0];
  for (const [group, entries, size] of [['items', MER_FAIRY_ITEMS, 64], ['skills', MER_FAIRY_SKILLS, 64], ['keepsakes', MER_FAIRY_KEEPSAKES, keep.width]]) {
    for (const [id, e] of Object.entries(entries)) {
      const m = await ink(e.file), hd = await ink(e.hd);
      assert.deepEqual([m.w, m.h, hd.w, hd.h], [size, size, size * 2, size * 2], `${group} ${id}`);
      assert.ok(hd.flat2x2 < 0.9, e.hd + ' is an upscale');
      if (group === 'items') assert.ok(m.x1 - m.x0 < 41 && m.y1 - m.y0 < 41 && m.y1 === 55, `${id}: icon ink ≤ 40×40 on row 56`);
      if (group === 'keepsakes') assert.deepEqual([e.pivotX, e.pivotY, m.y1 + 1], [keep.pivotX, keep.pivotY, keep.pivotY], id);
      webp(e.file);
    }
  }
  assert.deepEqual(Object.keys(MER_FAIRY_ITEMS), ['merfolk_feed', 'fairy_feed', 'produce_merfolk', 'produce_fairy', 'premium_fairy_dew', 'premium_singing_shell']);
});

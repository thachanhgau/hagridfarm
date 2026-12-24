// Gate for docs/grid-fit-guideline.md §6 (Đợt 2 «Đúng lưới», 24/12/2026): every picture that stands on the ground has its base
// centre on the centre of its cells and stays on them. grid-fit-known.json holds what is still off; it only gets shorter.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {rows, KNOWN, MAX_OFF, BY_HAND, FIXED} from './audit-grid-fit.mjs';
import {HD_ART} from './hd-art-all.mjs';

const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const found = new Map();
for (const r of rows) for (const {rule} of r.issues) found.set(r.id, (found.get(r.id) ?? new Set()).add(rule));

test('no picture is off its cells outside the known list', () => {
  const fresh = [...found].flatMap(([id, rules]) => [...rules].filter(rule => !KNOWN[id]?.rules.includes(rule)).map(rule => `${id}: ${rule}`));
  assert.deepEqual(fresh, [], 'node garden-v05/audit-grid-fit.mjs --write, then look at the picture');
});

test('the known list only gets shorter', () => {
  const fixed = Object.entries(KNOWN).flatMap(([id, {rules}]) => rules.filter(rule => !found.get(id)?.has(rule)).map(rule => `${id}: ${rule}`));
  assert.deepEqual(fixed, [], 'fixed: take it out of grid-fit-known.json and lower the number below');
  assert.ok(Object.keys(KNOWN).length <= 43, 'a new picture is drawn to fit, not added to the list');
  for (const [id, {why}] of Object.entries(KNOWN)) assert.ok(why, id);
});

test('pivots are the ones --write would set', () => {
  const stale = rows.filter(r => r.group !== 'crop' && !FIXED.includes(r.id) && Math.hypot(r.aim[0] - r.pivot[0], r.aim[1] - r.allowed.centreY) > 0.75);
  assert.deepEqual(stale.map(r => `${r.id} ${r.facing}`), []);
  const files = new Set(rows.map(r => r.file));
  assert.deepEqual(Object.keys(BY_HAND).filter(file => !files.has(file)), [], 'hand-set centre of a picture that is gone');
});

// Compared by outline, not by groundCentre: at 2× a few stray base pixels move the measured centre, not the picture.
test('the 2× picture stands where the normal one does', async () => {
  const off = [];
  const box = async (file, k) => {
    const {data, info: {width: w, height: h}} = await sharp(readFileSync(new URL(file, import.meta.url))).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    let [l, t, r, b] = [w, h, 0, 0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 128) {l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x + 1); b = Math.max(b, y + 1);}
    return [l / k, t / k, r / k, b / k];
  };
  await Promise.all(rows.filter(r => r.group !== 'crop' && HD_ART[r.file]).map(async r => {
    const [a, b] = await Promise.all([box(r.file, 1), box(HD_ART[r.file].file, HD_ART[r.file].density)]);
    if (a.some((v, i) => Math.abs(v - b[i]) > MAX_OFF)) off.push(`${r.id} ${r.facing} ${a} → ${b}`);
  }));
  assert.deepEqual(off.sort(), []);
});

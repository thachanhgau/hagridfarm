// Export the gia tinh frames (25.0 S2) from their Codex masters into native sprites.
// Masters are detailed pixel art on 3 × 2 sheets of 512 px cells whose block grid is uneven (6–8 px), so sampling one
// block per pixel drifts and breaks pixels (owner 04/11/2026: «không nét, nhìn vỡ»). Instead each sheet is shrunk by
// area average so a reference pose's ink is exactly `height` px, mapped to palette24, then lone pixels (the blur that
// averaging leaves) take their neighbours' colour unless they are a strong accent (pupils, eye highlights), and the
// silhouette gets a #231F2E rim (shrink + tidy below; the Floo frames still use them).
// Since 02/01/2027 (owner «tăng chất lượng hình ảnh nhân vật») a character goes through the garden's item converter
// instead: 40 colours of its own, shared by every pose of its sheet, and each grain takes the colour that fills most of it.
// Usage: HPVNN=<HPVNN checkout> node garden-v05/build-elf-art.mjs [elf ids…]
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {SPRITE_PALETTE} from './palette.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const converter = () => createRequire(import.meta.url)(path.join(process.env.HPVNN || '/Users/thachanh/Downloads/HPVNN.nosync', '.agents/skills/hpvnn-game-ui/scripts/hagrid-item-art.cjs'));
export const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
export const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
export const RGB = SPRITE_PALETTE.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const LUMA = RGB.map(([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b);
const RIM = 0; // '#231F2E'
const CELL = 512;
export const CANVAS = {width: 80, height: 80, pivotX: 40, pivotY: 76};

// Per elf: sheets of [master, pose names in cell order (row 1 left→right, then row 2), reference pose, its ink height,
// columns (3)].
const M = 'environment/elves/masters/';
export const ELF_SOURCES = {
  dobby: [[M + 'v3-dobby.png', ['idle', 'walk-1', 'walk-2', 'sweep', 'water', 'carry'], 'idle', 60], [M + 'v3-dobby-extra.png', ['sleep', 'feed', 'harvest', 'cheer', 'hat', 'sock'], 'hat', 60]],
  winky: [[M + 'v3-winky.png', ['idle', 'walk-1', 'walk-2', 'water', 'carry', 'sleep'], 'idle', 52]],
  'kitchen-a': [[M + 'v3-kitchen-a.png', ['idle', 'walk-1', 'walk-2', 'sweep', 'carry', 'sleep'], 'idle', 60]],
  'kitchen-b': [[M + 'v3-kitchen-b.png', ['idle', 'walk-1', 'walk-2', 'sweep', 'water', 'sleep'], 'idle', 55]],
  // 25.0 S4: baby Norbert, the companion (hatched by S7's egg).
  norbert: [[M + 'v4-norbert.png', ['idle', 'walk-1', 'walk-2', 'sleep', 'play', 'puff'], 'idle', 50]],
  // 25.0 S5: ma lùm (a 2 × 2 sheet), drawn in the weeds of a neglected plot.
  'ma-lum': [['environment/duty/masters/ma-lum.png', ['idle', 'chew-1', 'chew-2', 'flung'], 'idle', 36, 2]],
};
// 25.0 S6: visiting friends, written to environment/friends/<id>/ (Fred and George share `fred`). Chibi children stand a
// little taller than Dobby.
const F = 'environment/friends/masters/';
export const FRIEND_SOURCES = {
  harry: [[F + 'harry.png', ['idle', 'walk-1', 'walk-2', 'fly-throw', 'fly-catch', 'snowball'], 'idle', 66]],
  ron: [[F + 'ron.png', ['idle', 'walk-1', 'walk-2', 'fly-throw', 'fly-catch', 'snowball'], 'idle', 68]],
  hermione: [[F + 'hermione.png', ['idle', 'walk-1', 'walk-2', 'read', 'knit', 'snowball'], 'idle', 64]],
  neville: [[F + 'neville.png', ['idle', 'walk-1', 'walk-2', 'tend', 'pull', 'cheer'], 'idle', 66]],
  luna: [[F + 'luna.png', ['idle', 'walk-1', 'walk-2', 'feed', 'read', 'cheer'], 'idle', 64]],
  ginny: [[F + 'ginny.png', ['idle', 'walk-1', 'walk-2', 'snowball', 'fly-throw', 'cheer'], 'idle', 62]],
  fred: [[F + 'fred.png', ['idle', 'walk-1', 'walk-2', 'light', 'cheer', 'wave'], 'idle', 70]],
};
// The masters of these friends kept bits of their white background between the arm and the body: [x, y, w, h] in the pose's
// cell where near-white is emptied. Standing poses share the first three boxes (beside the jumper, between the legs).
const STANDING = [[0, 285, 215, 227], [291, 285, 221, 227], [0, 371, 512, 141]];
const WHITE_GAPS = {
  harry: {'fly-throw': [[312, 143, 32, 71], [185, 309, 30, 35]]}, ron: {'fly-throw': [[186, 308, 29, 35]]},
  neville: {pull: [[173, 189, 69, 56], [149, 353, 22, 31]]}, ginny: {'fly-throw': [[185, 317, 28, 28]], cheer: [[240, 360, 32, 47]]},
  fred: {cheer: [[153, 139, 22, 42]]},
};
function clearGaps(data, W, [left, top], boxes) {
  for (const [bx, by, w, h] of boxes) for (let y = by; y < by + h; y++) for (let x = bx; x < bx + w; x++) {
    const i = ((top + y) * W + left + x) * 4;
    if (Math.min(data[i], data[i + 1], data[i + 2]) >= 225) data[i + 3] = 0;
  }
}
const dirOf = (id) => (FRIEND_SOURCES[id] ? 'environment/friends' : 'environment/elves');

// Redmean distance: close to perceived difference for this palette (OKLab tipped skin to orange and lost Dobby's hat).
function nearest(r, g, b) {
  let best = 0, bestD = Infinity;
  for (const [i, [pr, pg, pb]] of RGB.entries()) {
    const m = (r + pr) / 2, d = (2 + m / 256) * (r - pr) ** 2 + 4 * (g - pg) ** 2 + (2 + (255 - m) / 256) * (b - pb) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

// Ink rows of a cell (alpha ≥ 128): [top, bottom].
function inkRows(data, W, left, top) {
  let t = -1, b = -1;
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) if (data[((top + y) * W + left + x) * 4 + 3] >= 128) { if (t < 0) t = y; b = y; break; }
  return [t, b];
}

// Area-average a CELL square at `scale` into palette indices, -1 = transparent (coverage < 50 %).
export function shrink(data, W, left, top, scale) {
  const n = Math.round(CELL * scale), f = CELL / n, px = new Int16Array(n * n).fill(-1);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let a = 0, r = 0, g = 0, b = 0;
    const x0 = x * f, x1 = x0 + f, y0 = y * f, y1 = y0 + f;
    for (let sy = Math.floor(y0); sy < y1; sy++) for (let sx = Math.floor(x0); sx < x1; sx++) {
      const k = (Math.min(sx + 1, x1) - Math.max(sx, x0)) * (Math.min(sy + 1, y1) - Math.max(sy, y0)), i = ((top + sy) * W + left + sx) * 4, al = data[i + 3] / 255 * k;
      a += al; r += data[i] * al; g += data[i + 1] * al; b += data[i + 2] * al;
    }
    if (a / (f * f) >= 0.5) px[y * n + x] = nearest(r / a, g / a, b / a);
  }
  return {px, n};
}

const around = (x, y, n, eight) => (eight ? [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] : [[0, -1], [-1, 0], [1, 0], [0, 1]])
  .map(([dx, dy]) => [x + dx, y + dy]).filter(([u, v]) => u >= 0 && v >= 0 && u < n && v < n).map(([u, v]) => v * n + u);

export function tidy(px, n) {
  const next = px.slice();
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, c = px[i];
    if (c < 0) continue;
    const near = around(x, y, n, true).map((j) => px[j]).filter((v) => v >= 0);
    if (near.length < 5 || near.includes(c)) continue;
    const lumas = near.map((v) => LUMA[v]);
    const mean = lumas.reduce((sum, v) => sum + v, 0) / lumas.length;
    if ((LUMA[c] <= Math.min(...lumas) || LUMA[c] >= Math.max(...lumas)) && Math.abs(LUMA[c] - mean) > 60) continue; // a strong accent (pupil, highlight), not blur
    const tally = new Map();
    for (const v of near) tally.set(v, (tally.get(v) || 0) + 1);
    next[i] = [...tally].sort((p, q) => q[1] - p[1])[0][0];
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    if (next[i] >= 0 && around(x, y, n, false).some((j) => next[j] < 0)) next[i] = RIM;
  }
  return next;
}

// Frames of one elf at `density` (1 = the shipped native; 2 = the same reduction at twice the scale on a 2× canvas,
// pivot doubled, for HD). Returns raw RGBA buffers; buildElf writes the native PNGs.
export async function renderElf(id, density = 1) {
  const {samples, solid, paletteOf, grains} = converter();
  const sheets = [], W = CANVAS.width * density, H = CANVAS.height * density, PX = CANVAS.pivotX * density, PY = CANVAS.pivotY * density;
  for (const [masterFile, poses, ref, height, cols = 3] of ELF_SOURCES[id] || FRIEND_SOURCES[id]) {
    const master = await fs.readFile(path.join(root, masterFile));
    const rows = Math.ceil(poses.length / cols), meta = await sharp(master).metadata();
    // A master drawn at another size (the ma lùm came at 627 px cells) is first brought to 512 px cells.
    const sized = meta.width === cols * CELL ? sharp(master) : sharp(master).resize(cols * CELL, rows * CELL, {kernel: 'lanczos3'});
    const {data, info} = await sized.ensureAlpha().raw().toBuffer({resolveWithObject: true});
    const cellOf = (index) => [(index % cols) * CELL, Math.floor(index / cols) * CELL];
    if (WHITE_GAPS[id]) for (const [index, pose] of poses.entries()) clearGaps(data, info.width, cellOf(index), index < 3 ? STANDING : WHITE_GAPS[id][pose] || []);
    const [rt, rb] = inkRows(data, info.width, ...cellOf(poses.indexOf(ref)));
    const scale = height / (rb - rt + 1), frames = [], n = Math.round(CELL * scale * density);
    const cells = await Promise.all(poses.map(async (_, index) => {
      const [left, top] = cellOf(index);
      return samples(await sharp(data, {raw: info}).extract({left, top, width: CELL, height: CELL}).png().toBuffer(), n, n, FRIEND_SOURCES[id] ? 0.85 : 1.05, 1); // the friends' masters are brighter than the garden
    }));
    const colours = paletteOf(cells.flatMap(solid));
    for (const [index, pose] of poses.entries()) {
      const {px, pal} = grains(cells[index], n, n, colours);
      // The silhouette is always the outline colour: the friends' masters keep a white fringe from their old background.
      const rim = [...px.keys()].filter((i) => px[i] >= 0 && around(i % n, Math.floor(i / n), n, false).some((j) => px[j] < 0));
      for (const i of rim) px[i] = colours.dark;
      let bottom = n - 1;
      while (bottom > 0 && !px.slice(bottom * n, bottom * n + n).some((c) => c >= 0)) bottom--;
      // Feet stand on the cell's centre column (the brief puts the body on x = 256).
      const x0 = PX - Math.round(n / 2), y0 = PY - bottom;
      const out = Buffer.alloc(W * H * 4);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const c = px[y * n + x], cx = x0 + x, cy = y0 + y;
        if (c < 0) continue;
        if (cx < density || cy < density || cx >= W - density || cy > PY) throw Error(`${id}/${pose}: ink leaves the canvas margin`);
        out.set([...pal[c].rgb, 255], (cy * W + cx) * 4);
      }
      frames.push({file: `${dirOf(id)}/${id}/${pose}.png`, pose, cell: cellOf(index), raw: out, width: W, height: H});
    }
    sheets.push({master: masterFile, masterSha256: sha256(master), scale: Number(scale.toFixed(4)), frames});
  }
  return sheets;
}

export async function buildElf(id) {
  await fs.mkdir(path.join(root, dirOf(id), id), {recursive: true});
  const sheets = await renderElf(id);
  for (const sheet of sheets) sheet.frames = await Promise.all(sheet.frames.map(async ({file, cell, raw, width, height}) => {
    const png = await sharp(raw, {raw: {width, height, channels: 4}}).png().toBuffer();
    await fs.writeFile(path.join(root, file), png);
    return {file, cell, sha256: sha256(png)};
  }));
  return {id, canvas: CANVAS, sheets};
}

// The 2× files of these characters, written straight into the HD list: a full build-hd-art run also redraws art it can no longer match.
async function saveHd(ids) {
  const list = path.join(root, 'hd-art.mjs'), report = path.join(root, 'hd-art-provenance.json');
  let text = await fs.readFile(list, 'utf8');
  const log = JSON.parse(await fs.readFile(report, 'utf8')), old = [];
  for (const id of ids) for (const sheet of await renderElf(id, 2)) for (const f of sheet.frames) {
    const was = text.match(new RegExp(`"${f.file}":\\{"file":"([^"]+)"`))?.[1];
    if (!was) throw new Error(`${f.file} is not in hd-art.mjs`);
    const bytes = await sharp(f.raw, {raw: {width: f.width, height: f.height, channels: 4}}).webp({lossless: true, exact: true}).toBuffer();
    const sha = sha256(bytes), file = `decor-assets/hd/${sha.slice(0, 24)}.webp`;
    await fs.writeFile(path.join(root, file), bytes);
    text = text.replace(`"${f.file}":{"file":"${was}"`, `"${f.file}":{"file":"${file}"`);
    log.runtime[f.file] = {...log.runtime[f.file], file, bytes: bytes.length, sha256: sha};
    for (const row of log.provenance) if (row.native === f.file) Object.assign(row, {file, master: sheet.master, masterSha256: sheet.masterSha256, method: 'build-elf-art renderElf at density 2'});
    old.push(was);
  }
  log.runtimeBytes = Object.values(log.runtime).reduce((n, r) => n + r.bytes, 0);
  await fs.writeFile(list, text);
  await fs.writeFile(report, JSON.stringify(log, null, 2) + '\n');
  for (const file of old) if (!text.includes(file)) await fs.rm(path.join(root, file), {force: true});
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ELF_SOURCES);
  const elves = [];
  for (const id of ids) elves.push(await buildElf(id));
  // Friends and elves keep separate provenance files; one run builds one kind.
  const file = path.join(root, dirOf(ids[0]), 'provenance.json');
  const provenance = await fs.readFile(file, 'utf8').then(JSON.parse, () => ({}));
  provenance.export = {tool: 'build-elf-art.mjs', method: 'reduced to a reference ink height, 40 colours per sheet, each grain the colour that fills most of it (hagrid-item-art.cjs)', elves: [...(provenance.export?.elves || []).filter((e) => !ids.includes(e.id)), ...elves]};
  await fs.writeFile(file, JSON.stringify(provenance, null, 2) + '\n');
  await saveHd(ids);
  console.log(elves.map((e) => `${e.id}: ${e.sheets.map((s) => `${path.basename(s.master)} ×${s.scale}`).join(', ')}`).join('\n'));
}

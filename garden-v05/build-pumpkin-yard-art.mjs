// Build HD 2× WebP + decoded binary-alpha native PNGs for the dedicated «Vườn Bí Rợ» area.
// Masters live in masters-items/pumpkin-yard/ (arch, props [wagon | scale], plinth).
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read = f => fs.readFile(path.join(root, f));
const write = async (f, data) => { await fs.mkdir(path.dirname(path.join(root, f)), {recursive: true}); await fs.writeFile(path.join(root, f), data); };
const hash = b => createHash('sha256').update(b).digest('hex');

// Remove solid white background via border flood-fill + small pure-white interior cutouts (wheel spokes, chain gaps),
// then clean 1-px bright neutral fringe so sprites sit seamlessly on grass, snow, and night scenes without white halos.
function stripWhiteBg(data, w, h, {interiorHoles = false} = {}) {
  const out = Buffer.from(data);
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0, tail = 0;

  const isBg = (idx, strict = false) => {
    const p = idx * 4;
    if (out[p + 3] < 16) return true;
    const r = out[p], g = out[p + 1], b = out[p + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b), chroma = max - min;
    return strict ? (min >= 242 && chroma <= 12) : (min >= 224 && chroma <= 26);
  };

  const push = idx => {
    if (!visited[idx] && isBg(idx, false)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }

  // BFS from borders: handles outer background AND open arch doorway connected to bottom edge.
  while (head < tail) {
    const idx = queue[head++], x = idx % w, y = (idx / w) | 0;
    const p = idx * 4;
    out[p] = out[p + 1] = out[p + 2] = out[p + 3] = 0;
    if (x > 0) push(idx - 1);
    if (x + 1 < w) push(idx + 1);
    if (y > 0) push(idx - w);
    if (y + 1 < h) push(idx + w);
  }

  // Optional pure-white enclosed pockets (wheel spokes, brass chain loops) while sparing warm cream pumpkins (b < 230).
  if (interiorHoles) {
    for (let i = 0; i < w * h; i++) {
      if (visited[i] || !isBg(i, true)) continue;
      // Flood-fill strict pure white pocket.
      const comp = [i];
      visited[i] = 1;
      for (let q = 0; q < comp.length; q++) {
        const cur = comp[q], cx = cur % w, cy = (cur / w) | 0;
        for (const n of [cx > 0 ? cur - 1 : -1, cx + 1 < w ? cur + 1 : -1, cy > 0 ? cur - w : -1, cy + 1 < h ? cur + w : -1]) {
          if (n >= 0 && !visited[n] && isBg(n, true)) { visited[n] = 1; comp.push(n); }
        }
      }
      if (comp.length >= 6) {
        for (const cur of comp) {
          const p = cur * 4;
          out[p] = out[p + 1] = out[p + 2] = out[p + 3] = 0;
        }
      }
    }
  }

  // Soft 1-pixel anti-halo cleanup along transparent boundaries (removes bright white JPEG edge ringing).
  for (let pass = 0; pass < 2; pass++) {
    const clear = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x, p = idx * 4;
        if (out[p + 3] === 0) continue;
        const touchesZero = out[(idx - 1) * 4 + 3] === 0 || out[(idx + 1) * 4 + 3] === 0 || out[(idx - w) * 4 + 3] === 0 || out[(idx + w) * 4 + 3] === 0;
        if (!touchesZero) continue;
        const r = out[p], g = out[p + 1], b = out[p + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        if (min >= 188 && max - min <= 34) clear.push(idx);
      }
    }
    for (const idx of clear) { const p = idx * 4; out[p] = out[p + 1] = out[p + 2] = out[p + 3] = 0; }
  }
  return out;
}

function bounds(data, w, h, threshold = 1) {
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] >= threshold) {
    if (x < l) l = x; if (y < t) t = y; if (x > r) r = x; if (y > b) b = y;
  }
  if (r < 0) throw Error('Empty artwork');
  return {x: l, y: t, w: r - l + 1, h: b - t + 1};
}

async function isolate(buf, opts = {}) {
  const {data, info} = await sharp(buf).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  const clean = stripWhiteBg(data, info.width, info.height, opts);
  const b = bounds(clean, info.width, info.height, 128);
  return sharp(clean, {raw: {width: info.width, height: info.height, channels: 4}})
    .extract({left: b.x, top: b.y, width: b.w, height: b.h}).png().toBuffer();
}

const hdText = (await read('hd-art.mjs')).toString();
const hd = JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);

async function exportSprite(file, subject, {w, h, targetW, targetH, fit = 'inside', pivotX = w / 2, pivotY, bottom = pivotY}) {
  const sprite = await sharp(subject).resize(targetW * 2, targetH * 2, {fit, kernel: 'lanczos3'}).png().toBuffer();
  const m = await sharp(sprite).metadata();
  const top = Math.max(2, Math.min(h * 2 - m.height - 2, Math.round(bottom * 2 - m.height)));
  const left = Math.max(2, Math.floor((w * 2 - m.width) / 2));
  const painted = await sharp({create: {width: w * 2, height: h * 2, channels: 4, background: '#00000000'}})
    .composite([{input: sprite, left, top}]).png().toBuffer();
  const hdBytes = await sharp(painted).webp({quality: 92, alphaQuality: 100, effort: 6}).toBuffer();
  const hdFile = `decor-assets/hd/${hash(hdBytes).slice(0, 24)}.webp`;
  await write(hdFile, hdBytes);
  const data = await sharp(hdBytes).ensureAlpha().resize(w, h, {kernel: 'lanczos3'}).raw().toBuffer();
  for (let p = 3; p < data.length; p += 4) {
    if (data[p] < 128) data.fill(0, p - 3, p + 1);
    else data[p] = 255;
  }
  const native = await sharp(data, {raw: {width: w, height: h, channels: 4}}).png().toBuffer();
  await write(file, native);
  hd[file] = {file: hdFile, density: 2, width: w, height: h};
  const b = bounds(data, w, h);
  return {file, width: w, height: h, pivotX, pivotY, bounds: b, hd: hdFile};
}

// 1. Ceremonial 2:1 isometric stone & oak giant-pumpkin plinth (tight 200×100 2:1 diamond framing the 120×56 mound cleanly).
const plinthRaw = await isolate(await read('masters-items/pumpkin-yard/plinth-master.jpg'));
const plinth = await exportSprite('environment/pumpkin/yard-plinth.png', plinthRaw, {
  w: 212, h: 112, targetW: 200, targetH: 100, fit: 'fill', pivotX: 106, pivotY: 56, bottom: 106,
});

// 2. Rustic wooden entrance archway with hanging lanterns (compact landmark proportion matching Hagrid's cottage).
const archRaw = await isolate(await read('masters-items/pumpkin-yard/arch-master.jpg'), {interiorHoles: true});
const arch = await exportSprite('environment/pumpkin/yard-arch.png', archRaw, {
  w: 116, h: 128, targetW: 104, targetH: 118, fit: 'inside', pivotX: 58, pivotY: 106, bottom: 122,
});

// 3 & 4. Split props sheet (left: harvest wheelbarrow; right: prize weighing scale & barrel).
const propsBuf = await read('masters-items/pumpkin-yard/props-master.jpg');
const pm = await sharp(propsBuf).metadata();
const half = Math.floor(pm.width / 2);
const wagonRaw = await isolate(await sharp(propsBuf).extract({left: 0, top: 0, width: half, height: pm.height}).png().toBuffer(), {interiorHoles: true});
const scaleRaw = await isolate(await sharp(propsBuf).extract({left: half, top: 0, width: pm.width - half, height: pm.height}).png().toBuffer(), {interiorHoles: true});

const wagon = await exportSprite('environment/pumpkin/yard-wagon.png', wagonRaw, {
  w: 92, h: 84, targetW: 82, targetH: 72, fit: 'inside', pivotX: 46, pivotY: 70, bottom: 78,
});
const scale = await exportSprite('environment/pumpkin/yard-scale.png', scaleRaw, {
  w: 88, h: 96, targetW: 76, targetH: 84, fit: 'inside', pivotX: 44, pivotY: 80, bottom: 90,
});

await write('hd-art.mjs', hdText.replace(/export const HD_ART=\{.*\};/, () => `export const HD_ART=${JSON.stringify(hd)};`));

const artModule = `// Generated by build-pumpkin-yard-art.mjs from masters-items/pumpkin-yard/.
export const PUMPKIN_YARD_ART = Object.freeze(${JSON.stringify({
  plinth: {file: plinth.file, width: plinth.width, height: plinth.height, pivotX: plinth.pivotX, pivotY: plinth.pivotY, bounds: plinth.bounds},
  arch: {file: arch.file, width: arch.width, height: arch.height, pivotX: arch.pivotX, pivotY: arch.pivotY, bounds: arch.bounds},
  wagon: {file: wagon.file, width: wagon.width, height: wagon.height, pivotX: wagon.pivotX, pivotY: wagon.pivotY, bounds: wagon.bounds},
  scale: {file: scale.file, width: scale.width, height: scale.height, pivotX: scale.pivotX, pivotY: scale.pivotY, bounds: scale.bounds},
}, null, 2)});
export const PUMPKIN_YARD_FILES = Object.freeze(Object.values(PUMPKIN_YARD_ART).map((a) => a.file));
`;
await write('pumpkin-yard-art.mjs', artModule);
console.log('Built Vườn Bí Rợ HD + native art:', {plinth: plinth.bounds, arch: arch.bounds, wagon: wagon.bounds, scale: scale.bounds});

// Build true 2× HD WebP (registered in hd-art.mjs) + crisp full 1× native PNGs for the «Vườn Cây Cổ Thụ» landmarks.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const root = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const ART = '/Users/thachanh/.gemini/antigravity/brain/a98f43d8-d2c8-4424-bd65-159d9f023415';
const hash = b => createHash('sha256').update(b).digest('hex');

const hdPath = path.join(root, 'hd-art.mjs');
const hdText = await fs.readFile(hdPath, 'utf8');
const hd = JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);

const JOBS = [
  { id: 'orchard-arch', src: 'orchard_arch_master_1795861703182.jpg', file: 'environment/edge/orchard-arch.png', w: 140, h: 148, targetW: 132, targetH: 144, pivotX: 70, pivotY: 136, bottom: 146 },
  { id: 'orchard-press', src: 'orchard_press_master_1795861702824.jpg', file: 'environment/edge/orchard-press.png', w: 124, h: 108, targetW: 120, targetH: 102, pivotX: 62, pivotY: 96, bottom: 104 },
  { id: 'orchard-basket', src: 'orchard_basket_master_1795861706277.jpg', file: 'environment/edge/orchard-basket.png', w: 96, h: 92, targetW: 92, targetH: 86, pivotX: 48, pivotY: 80, bottom: 88 },
];

await fs.mkdir(path.join(root, 'masters-items/orchard-sanctuary'), { recursive: true });
const results = {};

for (const job of JOBS) {
  const masterPath = path.join(root, 'masters-items/orchard-sanctuary', `${job.id}-master.jpg`);
  let rawMaster;
  try {
    rawMaster = await fs.readFile(masterPath);
  } catch {
    rawMaster = await fs.readFile(path.join(ART, job.src));
    await fs.writeFile(masterPath, rawMaster);
  }

  const { data, info } = await sharp(rawMaster).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const isBg = (r, g, b) => (r > 175 && b > 175 && g < 115 && (r + b - 2 * g) > 210);
  const visited = new Uint8Array(W * H);
  const bg = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;
  const push = (x, y) => {
    const idx = y * W + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    const p = idx * 4;
    if (isBg(data[p], data[p + 1], data[p + 2])) { bg[idx] = 1; q[tail++] = idx; }
  };
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (head < tail) {
    const idx = q[head++], x = idx % W, y = (idx / W) | 0;
    if (x > 0) push(x - 1, y);
    if (x + 1 < W) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < H) push(x, y + 1);
  }
  for (let i = 0; i < W * H; i++) {
    const p = i * 4;
    if (!bg[i] && data[p] > 205 && data[p + 2] > 205 && data[p + 1] < 70) bg[i] = 1;
  }
  for (let pass = 0; pass < 2; pass++) {
    const mark = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      if (bg[idx]) continue;
      if (bg[idx - 1] || bg[idx + 1] || bg[idx - W] || bg[idx + W]) {
        const p = idx * 4;
        if (data[p] > 125 && data[p + 2] > 125 && data[p + 1] < 95 && (data[p] + data[p + 2] - 2 * data[p + 1]) > 140) mark.push(idx);
      }
    }
    for (const idx of mark) bg[idx] = 1;
  }
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let i = 0; i < W * H; i++) {
    const p = i * 4;
    if (bg[i]) { data[p] = data[p + 1] = data[p + 2] = data[p + 3] = 0; continue; }
    if (data[p] > 95 && data[p + 2] > 95 && data[p + 1] < 65 && (data[p] + data[p + 2] - 2 * data[p + 1]) > 130) {
      data[p] = 35; data[p + 1] = 31; data[p + 2] = 46;
    }
    const x = i % W, y = (i / W) | 0;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const isolated = await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .png().toBuffer();

  // Export TRUE 2x HD WebP directly from 1024x1024 master (razor-sharp on HD/Retina canvas!).
  const sprite2x = await sharp(isolated)
    .resize(job.targetW * 2, job.targetH * 2, { fit: 'inside', kernel: 'lanczos3' })
    .png().toBuffer();
  const m = await sharp(sprite2x).metadata();
  const top = Math.max(2, Math.min(job.h * 2 - m.height - 2, Math.round(job.bottom * 2 - m.height)));
  const left = Math.max(2, Math.floor((job.w * 2 - m.width) / 2));
  const painted2x = await sharp({ create: { width: job.w * 2, height: job.h * 2, channels: 4, background: '#00000000' } })
    .composite([{ input: sprite2x, left, top }])
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let p = 0; p < painted2x.data.length; p += 4) {
    if (painted2x.data[p + 3] < 96) { painted2x.data[p] = painted2x.data[p + 1] = painted2x.data[p + 2] = painted2x.data[p + 3] = 0; }
    else if (painted2x.data[p + 3] > 210) { painted2x.data[p + 3] = 255; }
  }
  const hdBytes = await sharp(painted2x.data, { raw: { width: job.w * 2, height: job.h * 2, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100, effort: 6 }).toBuffer();
  const hdFile = `decor-assets/hd/${hash(hdBytes).slice(0, 24)}.webp`;
  await fs.writeFile(path.join(root, hdFile), hdBytes);

  // Also export FULL 1x native PNG (no half-res downscale!) for crisp non-HD fallback.
  const natData = await sharp(hdBytes).ensureAlpha().resize(job.w, job.h, { kernel: 'lanczos3' }).raw().toBuffer();
  for (let p = 3; p < natData.length; p += 4) {
    if (natData[p] < 128) natData.fill(0, p - 3, p + 1);
    else natData[p] = 255;
  }
  const nativePng = await sharp(natData, { raw: { width: job.w, height: job.h, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
  await fs.writeFile(path.join(root, job.file), nativePng);

  hd[job.file] = { file: hdFile, density: 2, width: job.w, height: job.h };
  let bx0 = job.w, by0 = job.h, bx1 = 0, by1 = 0;
  for (let y = 0; y < job.h; y++) for (let x = 0; x < job.w; x++) {
    if (natData[(y * job.w + x) * 4 + 3] > 0) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
      if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  results[job.id] = { hdFile, hdDims: `${job.w * 2}x${job.h * 2}`, nativeDims: `${job.w}x${job.h}`, bounds: { x: bx0, y: by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 } };
}

await fs.writeFile(hdPath, hdText.replace(/export const HD_ART=\{.*\};/, () => `export const HD_ART=${JSON.stringify(hd)};`));
console.log('BUILT TRUE 2X HD ORCHARD SPRITES:', JSON.stringify(results, null, 2));

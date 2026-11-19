// Art only (mở rộng 2 C «Hồ sâu về đêm»): ImageGen 3×2 sheet -> own-colour Lanczos HD -> binary-alpha native.
// One scale for all six cells, so the water ellipse is the same size under every visitor; feet (pivot) on the water line.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {NIGHT_FRAMES, NIGHT_FRAME, nightFile} from './garden-night-pond.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read = f => fs.readFile(path.join(root, f));
async function write(f, data) { await fs.mkdir(path.dirname(path.join(root, f)), {recursive: true}); await fs.writeFile(path.join(root, f), data); }
const hash = b => createHash('sha256').update(b).digest('hex');
const source = JSON.parse(await read('masters-items/night-pond/provenance.json'));
const record = source.records[0];
const master = await read(record.master);
if (hash(master) !== record.sha256) throw Error('Master hash mismatch');
const hdText = (await read('hd-art.mjs')).toString();
const hd = JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);

function bounds(data, w, h, threshold = 1) {
 let l = w, t = h, r = -1, b = -1;
 for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] >= threshold) { l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x); b = Math.max(b, y); }
 if (r < 0) throw Error('Empty artwork');
 return {x: l, y: t, w: r - l + 1, h: b - t + 1};
}
const {width, height} = await sharp(master).metadata(), cells = [];
for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
 const left = Math.floor(col * width / 3), top = Math.floor(row * height / 2);
 const cell = await sharp(master).extract({left, top, width: Math.floor((col + 1) * width / 3) - left, height: Math.floor((row + 1) * height / 2) - top}).png().toBuffer();
 const {data, info} = await sharp(cell).ensureAlpha().raw().toBuffer({resolveWithObject: true});
 const b = bounds(data, info.width, info.height, 128);
 cells.push({png: await sharp(cell).extract({left: b.x, top: b.y, width: b.w, height: b.h}).png().toBuffer(), w: b.w, h: b.h});
}
const {width: W, height: H, pivotY} = NIGHT_FRAME, MAX = 88, bottom = 90;
const scale = Math.min(...cells.map(c => Math.min(MAX / c.w, MAX / c.h)));
const receipt = [];
for (const [i, cell] of cells.entries()) {
 const file = nightFile(NIGHT_FRAMES[i]);
 const sprite = await sharp(cell.png).resize(Math.round(cell.w * scale * 2), Math.round(cell.h * scale * 2), {kernel: 'lanczos3'}).png().toBuffer();
 const m = await sharp(sprite).metadata();
 const painted = await sharp({create: {width: W * 2, height: H * 2, channels: 4, background: '#00000000'}})
  .composite([{input: sprite, left: Math.floor((W * 2 - m.width) / 2), top: bottom * 2 - m.height}]).png().toBuffer();
 const hdBytes = await sharp(painted).webp({quality: 90, alphaQuality: 100, effort: 6}).toBuffer();
 const hdFile = `decor-assets/hd/${hash(hdBytes).slice(0, 24)}.webp`;
 await write(hdFile, hdBytes);
 const data = await sharp(hdBytes).ensureAlpha().resize(W, H, {kernel: 'lanczos3'}).raw().toBuffer();
 for (let p = 3; p < data.length; p += 4) { if (data[p] < 128) data.fill(0, p - 3, p + 1); else data[p] = 255; }
 const native = await sharp(data, {raw: {width: W, height: H, channels: 4}}).png().toBuffer();
 await write(file, native);
 hd[file] = {file: hdFile, density: 2, width: W, height: H};
 receipt.push({file, width: W, height: H, pivotX: W / 2, pivotY, bounds: bounds(data, W, H), sha256: hash(native), hd: hdFile, hdSha256: hash(hdBytes)});
}
await write('hd-art.mjs', hdText.replace(/export const HD_ART=\{.*\};/, () => `export const HD_ART=${JSON.stringify(hd)};`));
await write('masters-items/night-pond/export-receipt.json', JSON.stringify({pipeline: source.pipeline, scale, frames: receipt}, null, 2) + '\n');
console.log(`Exported ${receipt.length} night-pond frames at scale ${scale.toFixed(4)} with HD registrations.`);

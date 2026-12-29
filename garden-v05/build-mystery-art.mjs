// «Ai vặn cổ gà của bác Hagrid?» (30/12/2026): five Codex ImageGen sheets (3 × 2 cells, docs/codex-briefs/mystery-rooster-01.md)
// on flat magenta -> magenta key + edge despill -> per-cell subject crop.
// - decor-assets/mystery/<id>.webp: the notebook's pictures, 112 × 112, shown at 56.
// - environment/mystery/*.png (binary alpha, feet on the pivot) with an HD webp each: what stands in the garden, the rooster
//   (one scale for all six poses), the henhouse and the notebook that marks a clue.
// Writes mystery-art.mjs and the HD_ART rows. Then run build-runtime-webp.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const CELL = 512, CLEAR = '#00000000';
const SHEETS = {
  rooster: ['idle', 'walk-1', 'walk-2', 'peck', 'crow', 'sleep'],
  'clues-a': ['feathers', 'latch', 'fox', 'hens', 'shoe', 'shadow'],
  'clues-b': ['lockhart', 'robe', 'crow', 'spiders', 'pipe', 'ginny'],
  'clues-c': ['fang', 'mandrakes', 'forest', 'lamp', 'harvest', 'diary'],
  'clues-d': ['home', 'log', 'box', 'notebook', 'henhouse', 'tea'],
};
const ROOSTER = {w: 56, h: 48, baseY: 46, tall: 36}, BOOK = {w: 40, h: 40, baseY: 38, tall: 28}, COOP = {w: 72, h: 68, baseY: 64, tall: 58, pivotY: 52};
const read = file => fs.readFile(path.join(root, file));
const write = async (file, data) => { await fs.mkdir(path.dirname(path.join(root, file)), {recursive: true}); await fs.writeFile(path.join(root, file), data); };

function bounds(data, w, h, threshold = 1) {
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] >= threshold) { l = Math.min(l, x); t = Math.min(t, y); r = Math.max(r, x); b = Math.max(b, y); }
  if (r < 0) throw Error('Empty artwork');
  return {x: l, y: t, w: r - l + 1, h: b - t + 1};
}
/** One cell's subject, cropped, its magenta gone and the spill taken off the pixels beside it. */
async function subject(sheet, cell) {
  const input = await read(`masters-items/mystery/${sheet}.png`);
  const {data} = await sharp(input).extract({left: cell % 3 * CELL, top: Math.floor(cell / 3) * CELL, width: CELL, height: CELL}).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  const key = new Uint8Array(CELL * CELL);
  for (let i = 0; i < key.length; i++) { const [r, g, b] = data.subarray(i * 4, i * 4 + 3); if (r > 150 && b > 150 && g < 120 && Math.abs(r - b) < 90) key[i] = 1; }
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    const i = y * CELL + x;
    if (key[i]) { data[i * 4 + 3] = 0; continue; }
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < CELL && yy < CELL && key[yy * CELL + xx]) { near = true; break; } }
    const cap = data[i * 4 + 1] + 40;
    if (near && data[i * 4] > cap && data[i * 4 + 2] > cap) { data[i * 4] = Math.min(data[i * 4], cap); data[i * 4 + 2] = Math.min(data[i * 4 + 2], cap); }
  }
  const b = bounds(data, CELL, CELL, 128);
  return {image: await sharp(data, {raw: {width: CELL, height: CELL, channels: 4}}).extract({left: b.x, top: b.y, width: b.w, height: b.h}).png().toBuffer(), w: b.w, h: b.h};
}
const canvas = (w, h, input, left, top) => sharp({create: {width: w, height: h, channels: 4, background: CLEAR}}).composite([{input, left, top}]).png().toBuffer();
const webp = image => sharp(image).webp({quality: 88, alphaQuality: 100, effort: 6}).toBuffer();

const hdText = (await read('hd-art.mjs')).toString(), hd = JSON.parse(hdText.match(/export const HD_ART=(\{.*\});/)[1]);
/** A garden sprite: its foot on baseY, `k` HD px per master px; the henhouse's pivot is the middle of its floor. */
async function sprite(name, {image, w: sw, h: sh}, {w, h, baseY, tall, pivotY = baseY}, k = tall * 2 / sh) {
  const small = await sharp(image).resize(Math.round(sw * k), Math.round(sh * k), {kernel: 'lanczos3'}).png().toBuffer(), m = await sharp(small).metadata();
  const bytes = await webp(await canvas(w * 2, h * 2, small, Math.floor((w * 2 - m.width) / 2), Math.max(0, baseY * 2 - m.height)));
  const file = `environment/mystery/${name}.png`, hdFile = `decor-assets/hd/${createHash('sha256').update(bytes).digest('hex').slice(0, 24)}.webp`;
  await write(hdFile, bytes);
  const data = await sharp(bytes).ensureAlpha().resize(w, h, {kernel: 'lanczos3'}).raw().toBuffer();
  for (let p = 3; p < data.length; p += 4) { if (data[p] < 128) data.fill(0, p - 3, p + 1); else data[p] = 255; }
  await write(file, await sharp(data, {raw: {width: w, height: h, channels: 4}}).png().toBuffer());
  hd[file] = {file: hdFile, density: 2, width: w, height: h};
  return {file, width: w, height: h, pivotX: w / 2, pivotY, bounds: bounds(data, w, h)};
}

const scene = {}, icons = [];
let k = 0;
for (const [sheet, ids] of Object.entries(SHEETS)) for (const [cell, id] of ids.entries()) {
  const cut = await subject(sheet, cell);
  if (sheet === 'rooster') {
    k ||= ROOSTER.tall * 2 / cut.h; // the standing pose sets the bird's size
    scene[`rooster-${id}`] = await sprite(`rooster-${id}`, cut, ROOSTER, k);
    if (id !== 'crow') continue;
  }
  if (id === 'notebook') scene.notebook = await sprite('notebook', cut, BOOK);
  if (id === 'henhouse') scene.henhouse = await sprite('henhouse', cut, COOP);
  const name = sheet === 'rooster' ? 'rooster' : id, small = await sharp(cut.image).resize(104, 104, {fit: 'inside', kernel: 'lanczos3'}).png().toBuffer(), m = await sharp(small).metadata();
  await write(`decor-assets/mystery/${name}.webp`, await webp(await canvas(112, 112, small, Math.floor((112 - m.width) / 2), Math.floor((112 - m.height) / 2))));
  icons.push(name);
}
await write('hd-art.mjs', hdText.replace(/export const HD_ART=\{.*\};/, () => `export const HD_ART=${JSON.stringify(hd)};`));
await write('mystery-art.mjs', `// Generated by build-mystery-art.mjs: «Ai vặn cổ gà của bác Hagrid?», what stands in the garden and the notebook's pictures.\nexport const MYSTERY_SCENE=${JSON.stringify(scene)};\nexport const mysteryPicture=id=>\`./decor-assets/mystery/\${id}.webp\`;\n`);

// Contact sheet: the garden sprites on grass at 3×, then every picture at its shown size on parchment and on dark green.
const layers = [], put = async (input, left, top) => layers.push({input, left, top}), names = Object.keys(scene);
for (const [i, name] of names.entries()) await put(await sharp(await read(scene[name].file)).resize({width: scene[name].width * 3, kernel: 'nearest'}).png().toBuffer(), 8 + i * 176, 8);
for (const [bg, top] of [['#F3E6C4', 170], ['#24483F', 420]]) {
  await put(await sharp({create: {width: 1240, height: 240, channels: 4, background: bg}}).png().toBuffer(), 0, top);
  for (const [i, name] of icons.entries()) await put(await sharp(await read(`decor-assets/mystery/${name}.webp`)).resize(88, 88).png().toBuffer(), 8 + i % 13 * 94, top + 16 + Math.floor(i / 13) * 108);
}
await write('../docs/codex-briefs/mystery-rooster-01-preview.png', await sharp({create: {width: 1240, height: 660, channels: 4, background: '#4C6B3A'}}).composite(layers).png().toBuffer());
console.log(names.length, 'garden sprites,', icons.length, 'pictures', JSON.stringify(Object.fromEntries(names.map(n => [n, scene[n].bounds]))));

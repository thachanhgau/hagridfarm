// The plants of «Nhà kính số ba»: masters-items/greenhouse/greenhouse-<name>.png (docs/codex-briefs/greenhouse.md, 3 × 2 cells of 512,
// 8 px a game pixel) → one strip environment/greenhouse/plants/<name>.png of five 64 × 64 frames: seedling, young, grown, ripe, harvest.
// The foot of every frame stands on y = 58. `node build-greenhouse-art.mjs [name…] [--preview=<png>]`
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {SPRITE_PALETTE} from './palette.mjs';
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');

const NAMES = ['tentacula', 'bulb', 'geranium', 'daffodil', 'toadstool', 'asphodel', 'wormwood',
  'snargaluff', 'mallowsweet', 'snapper', 'flutterby', 'gurdyroot', 'dirigible', 'sopophorous', 'hellebore', 'cabbage'];
const K = 8, CELL = 512, SIZE = 64, FOOT = 58, BOX = [[24, 16], [36, 28], [46, 38], [54, 50], [44, 40]];
const PAL = SPRITE_PALETTE.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
// Hellebore: its plum petals reach 160 in red and blue (the background never falls under 200) and their lit side has no
// nearer colour than violet or grey, so it stays plum.
const PLUM = SPRITE_PALETTE.indexOf('#874056');
const args = process.argv.slice(2), preview = args.find(a => a.startsWith('--preview='))?.slice(10), names = args.filter(a => !a.startsWith('--'));
const at = file => new URL(file, import.meta.url);

/** One cell: magenta out, each game pixel = the commonest palette colour of its 8 × 8 block, then centred on its foot. */
async function cut(master, i, plum) {
  const {data} = await sharp(master).extract({left: (i % 3) * CELL, top: Math.floor(i / 3) * CELL, width: CELL, height: CELL}).removeAlpha().raw().toBuffer({resolveWithObject: true});
  const px = new Int16Array(SIZE * SIZE).fill(-1);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const votes = new Map(); let key = 0;
    for (let dy = 1; dy < K - 1; dy++) for (let dx = 1; dx < K - 1; dx++) {
      const o = ((y * K + dy) * CELL + x * K + dx) * 3, [r, g, b] = [data[o], data[o + 1], data[o + 2]];
      if (Math.min(r, b) > (plum ? 185 : 130) && g < 110 && Math.abs(r - b) < 90) { key += 1; continue; }
      // Redmean distance: cheap and close enough to the eye for 24 colours.
      const best = plum && r > 120 && b > g + 20 ? PLUM : PAL.reduce((m, c, k) => { const rm = (r + c[0]) / 2, d = (2 + rm / 256) * (r - c[0]) ** 2 + 4 * (g - c[1]) ** 2 + (2 + (255 - rm) / 256) * (b - c[2]) ** 2; return d < m.d ? {d, k} : m; }, {d: Infinity}).k;
      votes.set(best, (votes.get(best) || 0) + 1);
    }
    if (key < (K - 2) ** 2 / 2) px[y * SIZE + x] = [...votes].sort((a, b) => b[1] - a[1])[0][0];
  }
  const xs = [], ys = [];
  px.forEach((c, n) => { if (c >= 0) { xs.push(n % SIZE); ys.push(Math.floor(n / SIZE)); } });
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const moveX = 32 - Math.round((x0 + x1 + 1) / 2), moveY = FOOT - 1 - y1, out = Buffer.alloc(SIZE * SIZE * 4);
  px.forEach((c, n) => { const x = n % SIZE + moveX, y = Math.floor(n / SIZE) + moveY; if (c >= 0 && x >= 0 && x < SIZE && y >= 0) out.set([...PAL[c], 255], (y * SIZE + x) * 4); });
  return {out, w: x1 - x0 + 1, h: y1 - y0 + 1};
}

const strips = [], wide = [];
for (const name of names.length ? names : NAMES) {
  const master = await fs.readFile(at(`masters-items/greenhouse/greenhouse-${name}.png`)), cells = [];
  for (let i = 0; i < 5; i++) cells.push(await cut(master, i, name === 'hellebore'));
  cells.forEach(({w, h}, i) => { if (w > BOX[i][0] + 2 || h > BOX[i][1] + 2) wide.push(`${name} hình ${i + 1}: ${w}×${h}, khung ${BOX[i].join('×')}`); });
  const strip = await sharp({create: {width: SIZE * 5, height: SIZE, channels: 4, background: '#00000000'}})
    .composite(cells.map(({out}, i) => ({input: out, raw: {width: SIZE, height: SIZE, channels: 4}, left: i * SIZE, top: 0}))).png({palette: true}).toBuffer();
  await fs.mkdir(at('environment/greenhouse/plants/'), {recursive: true});
  await fs.writeFile(at(`environment/greenhouse/plants/${name}.png`), strip);
  strips.push(strip);
  console.log(name, cells.map(c => `${c.w}×${c.h}`).join(' '), `${strip.length} B`);
}
if (preview) {
  const z = 4, rows = await Promise.all(strips.map(s => sharp(s).resize(SIZE * 5 * z, SIZE * z, {kernel: 'nearest'}).png().toBuffer()));
  await sharp({create: {width: SIZE * 5 * z, height: rows.length * SIZE * z, channels: 3, background: '#735044'}}).composite(rows.map((input, i) => ({input, left: 0, top: i * SIZE * z}))).png().toFile(preview);
}
if (wide.length) { console.error('Quá khung:\n' + wide.join('\n')); process.exit(1); }

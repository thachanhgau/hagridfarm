// Người cá + Nàng tiên art (HPVNN docs/garden/merfolk-fairy-plan.md §5 «2. Hình»; briefs docs/codex-briefs/mer-fairy-01.md, -02.md).
// Reduces the Codex masters with the existing reducers (authoredCells + rasterize like build-art-refresh / build-submerged-creatures,
// place + quantize like build-pond-art / build-edge-art), at density 1 (shipped) and 2 (HD, decor-assets/hd-mer-fairy/), and writes
// mer-fairy-art.mjs. Wiring into the garden (creature-motion-data, ITEM_ART, KEEPSAKE_ART, HD_ART, scene) is Phần 3. Masters stay untouched.
// Usage: node build-mer-fairy-art.mjs   (then node build-runtime-webp.mjs)
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {authoredCells} from './authored-atlas.mjs';
import {rasterize} from './build-creature-motion.mjs';
import {packNativeAtlas} from './native-atlas.mjs';
import {inkBox, place, write, load, sceneryPixels, quantize, ICON_BOX as ICON} from './build-pond-art.mjs';
const root = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const HD = 'decor-assets/hd-mer-fairy/';
const M = 'creature-motion-assets/masters/';
const median = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const masters = {};
const master = async file => {const bytes = await fs.readFile(path.join(root, file)); masters[file] = hash(bytes); return sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject: true});};
const png = (data, w, h) => sharp(data, {raw: {width: w, height: h, channels: 4}}).png().toBuffer();
async function save(file, bytes) {await fs.mkdir(path.dirname(path.join(root, file)), {recursive: true}); await fs.writeFile(path.join(root, file), bytes);}

// Right-facing sheets (rows of 4); left = mirror, as for every refreshed creature. Pivot = the sprite's lowest main pixel
// (merfolk: hips/tail on the rock seat; fairy: dangling feet; submerged: the waterline).
const SHEETS = [
  {id: 'merfolk', master: M + 'refresh-20261124/merfolk.png', clips: ['growth', 'idle', 'action', 'eat', 'care'], canvas: {width: 128, height: 128, pivotX: 64, pivotY: 108}, target: {w: 86, h: 83}},
  // The fairy's night halo is not joined to her body, so her cells are cut on the sheet's grid (anchor = feet line at 75% of the cell).
  {id: 'fairy', grid: {anchorY: 0.75}, master: M + 'refresh-20261124/fairy.png', clips: ['growth', 'idle', 'action', 'eat', 'care', 'night'], canvas: {width: 96, height: 96, pivotX: 48, pivotY: 80}, target: {w: 56, h: 56}},
  {id: 'merfolk', submerged: true, master: M + 'submerged-20261124/merfolk.png', clips: ['growth', 'swim'], canvas: {width: 128, height: 96, pivotX: 64, pivotY: 64}, target: {w: 80, h: 56}},
];
// Ink box (alpha ≥ 192, the reducers' threshold) of one rectangle of the sheet, in sheet coordinates.
function cellInk(raw, left, top, width, height) {
  const W = raw.info.width; let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = top; y < top + height; y++) for (let x = left; x < left + width; x++) if (raw.data[(y * W + x) * 4 + 3] >= 192) {x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);}
  if (x1 < 0) throw Error('empty cell'); return {x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1};
}
// Grid cut: one scale for the whole sheet (Codex placed every age at its size), each cell's (centre, anchorY) on the canvas pivot.
async function gridCreature(sheet, raw) {
  const cols = 4, rows = sheet.clips.length, cw = raw.info.width / cols, ch = raw.info.height / rows, {canvas, target} = sheet;
  const cells = Array.from({length: cols * rows}, (_, i) => {
    const left = Math.round(i % cols * cw), top = Math.round(Math.floor(i / cols) * ch), width = Math.round(cw), height = Math.round(ch);
    return {left, top, width, height, box: cellInk(raw, left, top, width, height)};
  });
  const day = cells.slice(4, -4); // adults without the night halo
  const scale = Math.min((target.w - 2) / median(day.map(c => c.box.w)), (target.h - 2) / median(day.map(c => c.box.h)));
  const out = {canvas, target, master: sheet.master, frames: {right: [], left: []}, hd: {right: [], left: []}, atlases: {}};
  for (const [index, c] of cells.entries()) {
    const clip = sheet.clips[Math.floor(index / 4)], n = String(index % 4 + 1).padStart(2, '0');
    for (const density of [1, 2]) {
      const W = canvas.width * density, H = canvas.height * density, k = scale * density, ax = c.left + c.width / 2, ay = c.top + c.height * sheet.grid.anchorY;
      const w = Math.max(1, Math.round(c.box.w * k)), h = Math.max(1, Math.round(c.box.h * k));
      const left = Math.round(canvas.pivotX * density + (c.box.x - ax) * k), top = Math.round(canvas.pivotY * density + (c.box.y - ay) * k);
      if (left < density || top < density || left + w > W - density || top + h > H - density) throw Error(`${sheet.id} ${clip} ${n} does not fit at density ${density}`);
      const right = await png(await place(raw, c.box, w, h, W, H, left, top), W, H);
      for (const direction of ['right', 'left']) {
        const bytes = direction === 'right' ? right : await sharp(right).flop().png().toBuffer();
        const name = `${direction}-${clip}-${n}.png`, file = density === 1 ? `creature-motion-assets/native/${sheet.id}/${name}` : `${HD}${sheet.id}/${name}`;
        await save(file, bytes);
        const meta = await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject: true}), bounds = inkBox(meta.data, W, H);
        (density === 1 ? out.frames : out.hd)[direction].push({file, width: W, height: H, pivotX: canvas.pivotX * density, pivotY: canvas.pivotY * density, bounds, clip, sha256: hash(bytes)});
      }
    }
  }
  return out;
}
async function creature(sheet) {
  const raw = await master(sheet.master);
  const out = sheet.grid ? await gridCreature(sheet, raw) : await cutCreature(sheet, raw);
  for (const direction of ['right', 'left']) {
    const atlas = await packNativeAtlas(root, `creature-motion-assets/native/${sheet.id}/${sheet.submerged ? 'submerged-' : ''}${direction}-atlas.png`, out.frames[direction]);
    out.atlases[direction] = {file: atlas.file, sha256: atlas.sha256, frames: atlas.frames.map((f, i) => ({...f, clip: out.frames[direction][i].clip}))};
  }
  return out;
}
async function cutCreature(sheet, raw) {
  const poses = authoredCells(raw, sheet.clips.map(() => 4));
  const adult = poses.slice(4), {canvas, target} = sheet;
  const scale = Math.min((target.w - 2) / median(adult.map(p => p.mainBounds.w)), (target.h - 2) / median(adult.map(p => p.mainBounds.h)));
  const growthScale = Math.min((target.w - 2) / poses[3].mainBounds.w, (target.h - 2) / poses[3].mainBounds.h);
  const out = {canvas, target, master: sheet.master, frames: {right: [], left: []}, hd: {right: [], left: []}, atlases: {}};
  for (const [index, pose] of poses.entries()) {
    const clip = sheet.clips[Math.floor(index / 4)], n = String(index % 4 + 1).padStart(2, '0'), s = index < 4 ? growthScale : scale;
    for (const density of [1, 2]) {
      const c = {width: canvas.width * density, height: canvas.height * density, pivotX: canvas.pivotX * density, pivotY: canvas.pivotY * density};
      const r = rasterize(pose, c, {w: target.w * density, h: target.h * density}, s * density, new Map());
      if (r.clippedPixels) throw Error(`${sheet.id} ${clip} ${n} clips at density ${density}`);
      const right = await png(r.output, c.width, c.height);
      for (const direction of ['right', 'left']) {
        const bytes = direction === 'right' ? right : await sharp(right).flop().png().toBuffer();
        const name = `${sheet.submerged ? 'submerged-' : ''}${direction}-${clip}-${n}.png`;
        const file = density === 1 ? `creature-motion-assets/native/${sheet.id}/${name}` : `${HD}${sheet.id}/${name}`;
        await save(file, bytes);
        const b = r.bounds, bounds = direction === 'right' ? b : {...b, x: c.width - b.x - b.w};
        (density === 1 ? out.frames : out.hd)[direction].push({file, ...c, bounds, clip, sha256: hash(bytes)});
      }
    }
  }
  return out;
}

// Pond scenery: footprint [long, short] like POND_SCENERY (pivot = decoration foot); headroom from the master's aspect so the
// ink, fitted to the ground width by sceneryPixels, always fits.
const footLift = (a, b) => Math.ceil((a + b) / 2 - 1) / 2;
async function scenery(id, long, short, masterName = id) {
  const file = `environment/pond/masters/${masterName}.png`, raw = await master(file), box = inkBox(raw.data, raw.info.width, raw.info.height);
  const width = (long + short) * 32, H = (long + short) * 16, inkH = Math.ceil(box.h * (width - 2) / box.w), headroom = Math.max(4, inkH + 4 - H);
  const height = headroom + H + 2, groundCentre = {x: width / 2, y: height - 2 - H / 2}, lift = footLift(short, long);
  const s = {id, master: file, footprint: [long, short], width, height, pivotX: groundCentre.x, pivotY: groundCentre.y + 32 * lift, groundCentre, footLift: lift, masterScale: 0};
  const bounds = await write(`environment/pond/${id}.png`, await sceneryPixels(s, 1), width, height);
  const hd = await sceneryPixels(s, 2); await save(`${HD}environment/${id}.png`, await png(hd, width * 2, height * 2));
  const {master: _m, masterScale: _k, ...runtime} = s;
  return {...runtime, file: `environment/pond/${id}.png`, hd: `${HD}environment/${id}.png`, bounds};
}

// One cell of a sheet (cols × rows) fitted into a W×H canvas: ink ≤ max×max, bottom on `base`, centred.
// `smooth`: area-average the ink down before the palette snap (a finely drawn master breaks into noise under nearest).
async function placeSmooth(raw, box, w, h, W, H, left, top) {
  const ink = quantize(await sharp(raw.data, {raw: raw.info}).extract({left: box.x, top: box.y, width: box.w, height: box.h}).resize(w, h, {kernel: 'mitchell', fit: 'fill'}).raw().toBuffer());
  const out = Buffer.alloc(W * H * 4); for (let y = 0; y < h; y++) ink.copy(out, ((top + y) * W + left) * 4, y * w * 4, (y + 1) * w * 4); return out;
}
async function icon(sheetFile, cols, rows, i, file, {size, base, max, maxH = max, smooth = false}) {
  const sheet = await master(sheetFile), cw = Math.floor(sheet.info.width / cols), ch = Math.floor(sheet.info.height / rows);
  const cell = {info: {width: cw, height: ch, channels: 4}};
  cell.data = await sharp(sheet.data, {raw: sheet.info}).extract({left: (i % cols) * cw, top: Math.floor(i / cols) * ch, width: cw, height: ch}).raw().toBuffer();
  const box = inkBox(cell.data, cw, ch), out = {};
  for (const density of [1, 2]) {
    const k = Math.min(max * density / box.w, maxH * density / box.h), w = Math.round(box.w * k), h = Math.round(box.h * k), S = size * density;
    const pixels = await (smooth ? placeSmooth : place)(cell, box, w, h, S, S, Math.floor((S - w) / 2), base * density - h);
    if (density === 1) out.bounds = await write(file, pixels, S, S); else {out.hd = HD + file; await save(out.hd, await png(pixels, S, S));}
  }
  return {file, width: size, height: size, pivotX: size / 2, pivotY: base, ...out};
}

const creatures = {}, submerged = {};
for (const sheet of SHEETS) (sheet.submerged ? submerged : creatures)[sheet.id] = await creature(sheet);
const pond = {'merfolk-rock': await scenery('merfolk-rock', 2, 2), 'kelp-garden': await scenery('kelp-garden', 3, 2, 'kelp-garden-v2')}; // v2 (brief 03): v1's mussels read as eyes
const ITEMS = ['merfolk_feed', 'fairy_feed', 'produce_merfolk', 'produce_fairy', 'premium_fairy_dew', 'premium_singing_shell'];
const items = {};
for (const [i, id] of ITEMS.entries()) items[id] = await icon('masters-items/mer-fairy/items-sheet.png', 3, 2, i, `native-items/${id}.png`, ICON);
// v2 (brief 03): the sheet's «Quà của hồ» was a dark bowl at 64 px.
items.merfolk_feed = await icon('masters-items/mer-fairy/merfolk_feed-v2.png', 1, 1, 0, 'native-items/merfolk_feed.png', {...ICON, smooth: true});
// Skill icons: 64 px cells like skills-s2 (ink ≤ 58), one file each; the card shows them at 40 px.
const SKILLS = ['merfolk_song', 'merfolk_lord', 'fairy_dust', 'fairy_lantern'];
const skills = {};
for (const [i, id] of SKILLS.entries()) skills[id] = await icon('masters-items/mer-fairy/skills-sheet.png', 2, 2, i, `native-items/skill_${id}.png`, {size: 64, base: 61, max: 58});
// Keepsake statues: same canvas as KEEPSAKE_ART (56×56, foot at y 50, ink ≤ 44 tall).
const keepsakes = {};
for (const id of ['merfolk', 'fairy']) {
  const file = `masters-complete-objects/keepsake_${id}.png`, raw = await master(file), box = inkBox(raw.data, raw.info.width, raw.info.height);
  const k = Math.min(40 / box.w, 44 / box.h), w = Math.round(box.w * k), h = Math.round(box.h * k), native = `native-complete-objects/keepsake_${id}/frame-01.png`;
  const bounds = await write(native, await place(raw, box, w, h, 56, 56, Math.floor((56 - w) / 2), 50 - h), 56, 56);
  await save(HD + native, await png(await place(raw, box, w * 2, h * 2, 112, 112, Math.floor((112 - w * 2) / 2), 100 - h * 2), 112, 112));
  keepsakes[id] = {id: `keepsake_${id}`, file: native, hd: HD + native, width: 56, height: 56, pivotX: 28, pivotY: 50, bounds, frames: [native], authored: true};
}

const json = v => JSON.stringify(v);
await fs.writeFile(path.join(root, 'mer-fairy-art.mjs'), `// Generated by build-mer-fairy-art.mjs (Người cá + Nàng tiên, Phần 2 hình). Not wired into the garden yet (Phần 3).
// Creature frames face right in the masters; left = mirror. Every entry's \`hd\` is the same art at density 2.
// MER_FAIRY_CREATURES: merfolk (seated on an invisible rock: pivot = hips on the seat) and fairy (always flying: pivot = feet;
// clip «night» = glowing hover). MER_FAIRY_SUBMERGED: merfolk in the water, pivot = waterline (clips growth, swim; swim 3 = singing).
export const MER_FAIRY_CREATURES = Object.freeze(${json(creatures)});
export const MER_FAIRY_SUBMERGED = Object.freeze(${json(submerged)});
// Pond scenery, same shape as POND_SCENERY: the mermaid's rock (2×2, seat on top) and the underwater kelp garden (3×2).
export const MER_FAIRY_SCENERY = Object.freeze(${json(pond)});
// 64×64 icons, same shape as POND_ART / EDGE_ART (ids as in balance-data / premium-products art keys).
export const MER_FAIRY_ITEMS = Object.freeze(${json(items)});
// Skill icons (64×64): Khúc hát dưới hồ, Vua của hồ, Bụi tiên, Đèn tiên.
export const MER_FAIRY_SKILLS = Object.freeze(${json(skills)});
// Keepsake statues, same shape as KEEPSAKE_ART.
export const MER_FAIRY_KEEPSAKES = Object.freeze(${json(keepsakes)});
export const MER_FAIRY_MASTERS = Object.freeze(${json(masters)});
`);
console.log(json({
  creatures: Object.fromEntries(Object.entries(creatures).map(([k, v]) => [k, v.frames.right.filter(f => f.clip === 'idle').map(f => f.bounds)[0]])),
  submerged: submerged.merfolk?.frames.right[4].bounds, scenery: Object.fromEntries(Object.entries(pond).map(([k, v]) => [k, [v.width, v.height, v.bounds]])),
}));

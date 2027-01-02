// Counts pictures standing on each other's ground, on the garden the renderer itself lays out (Đại tu Đợt 3, 24/12/2026).
//   node garden-v05/audit-overlaps.mjs   → every milestone and season, one line per clash
// A picture's real ground is the ground it declares, grown wherever its ink leaves the prism above that ground. So a picture
// drawn bigger than its ground clashes with its neighbour here even though the two declared grounds do not touch.
// Gate: overlap.test.mjs.
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

const sharp = createRequire(import.meta.url)(process.env.SHARP_MODULE || '/Users/thachanh/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
globalThis.FARM_SCENE ??= JSON.parse(read('./scene-data.json'));
globalThis.FARM_MOTION ??= JSON.parse(read('./motion-data.json'));
vm.runInNewContext(read('./level-assets.js'), {window: {FARM_MOTION: globalThis.FARM_MOTION}});
const {COMPLETE_SCENERY, KEEPSAKE_ART} = await import('./complete-object-art.mjs');
const {MER_FAIRY_KEEPSAKES} = await import('./mer-fairy-art.mjs');
const {POND_SCENERY} = await import('./pond-art.mjs');
const {WIZARD_LAYOUT} = await import('./wizard-scenery.mjs');
const {pondBedCount} = await import('./default-decor.mjs');
const {sceneryGroundRect} = await import('./garden-object-metrics.mjs');
const {createGarden} = await import('./scene-renderer.mjs');
const E = await import('./progression-engine.mjs');
const {rectsOverlap} = await import('./decor-runtime.mjs');
const {reservedZones, groundRect} = await import('./garden-spatial-registry.mjs');
const {decorSpotProblem} = await import('./decor-placement-ui.mjs');
const winterKit = await import('./garden-winter.mjs');
const xmasKit = await import('./garden-xmas.mjs');
const worksKit = await import('./garden-works.mjs');
const guestKit = await import('./garden-guests.mjs');
const pumpkinKit = await import('./garden-pumpkin.mjs');
const mysteryKit = await import('./garden-mystery-ui.mjs');

export const MILESTONES = [1, 10, 24, 48, 72, 100, 110, 260, 500];
export const SEASONS = [
  {name: 'thường', eventMode: 'none'}, {name: 'Halloween', eventMode: 'event_halloween'}, {name: 'hội chợ', eventMode: 'event_herbology_fair'},
  {name: 'tuyết', eventMode: 'none', snow: true}, {name: 'tuyết, Giáng Sinh', eventMode: 'event_yule', snow: true},
];
const SLACK = 2 / 32;
export const LEAN = 0.25; // cells a tuft or a stone may lean over the ground line (8 × 4 px) before the ground counts as outgrown


const outlines = new Map();
/** Lowest ink pixel of every column, [x, y] in the picture's own world pixels; `asset.file` is read once. */
export function outline(asset) {
  if (!outlines.has(asset.file)) outlines.set(asset.file, (async () => {
    const {data, info: {width: w, height: h}} = await sharp(new URL(asset.file, import.meta.url).pathname).ensureAlpha().raw().toBuffer({resolveWithObject: true});
    const out = [], k = asset.width / w;
    for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (data[(y * w + x) * 4 + 3] > 128) {out.push([(x + 0.5) * k, (y + 1) * k]); break;}
    return out;
  })());
  return outlines.get(asset.file);
}

/**
 * The ground `rect` grown wherever the picture standing at grid point `at` leaves the prism above it: ink below a front edge
 * pushes that edge out, ink beside the prism pushes the back edge on that side. `scale` draws the picture bigger about its pivot.
 */
export function realGround(rect, at, points, {pivotX, pivotY}, scale = 1) {
  const [col, row] = at, cells = points.map(([x, y]) => [(x - pivotX) * scale / 32, (y - pivotY) * scale / 16]);
  const c1 = Math.max(...cells.map(([x, y]) => col + (x + y) / 2)), r1 = Math.max(...cells.map(([x, y]) => row + (y - x) / 2));
  const left = col - row + Math.min(...cells.map(([x]) => x)), right = col - row + Math.max(...cells.map(([x]) => x)); // screen x = c − r
  const out = {c1: c1 > rect.c1 + LEAN ? c1 : rect.c1, r1: r1 > rect.r1 + LEAN ? r1 : rect.r1};
  return {...out, c0: left < rect.c0 - rect.r1 - LEAN ? Math.min(rect.c0, left + out.r1) : rect.c0, r0: right > rect.c1 - rect.r0 + LEAN ? Math.min(rect.r0, out.c1 - right) : rect.r0};
}

function fakeCanvas() {
  class Image { naturalWidth = 64; naturalHeight = 64; set src(value) { this.source = value; queueMicrotask(() => this.onload?.()); } }
  const context = new Proxy({}, {get: (o, k) => k === 'measureText' ? () => ({width: 64}) : k === 'getImageData' ? (x, y, w, h) => ({width: w, height: h, data: new Uint8ClampedArray(w * h * 4)}) : (o[k] ??= () => {})});
  const make = () => ({width: 0, height: 0, dataset: {}, getContext: () => context, getBoundingClientRect: () => ({left: 0, top: 0, width: 1, height: 1}), ownerDocument: {createElement: () => make(), defaultView: {Image}}});
  return make();
}

const NOW = Date.UTC(2026, 11, 24, 5);
/** Everything a member of this level can have standing in the garden, nothing moved, on the old map or on «Chữ L» (`map` 'l'). */
export function fullState(level, map) {
  const state = E.testProfile(level, NOW), all = E.DB.expansions.filter(e => e.level <= level);
  if (map) state.layout = {...state.layout, map};
  state.built = all.map(e => e.id);
  while (state.plots.length < 3 + all.filter(e => e.kind === 'plot').length) state.plots.push(structuredClone(state.plots[0]));
  state.decorations = E.DB.decorations.filter(d => d.level <= level).map(d => d.id);
  state.keepsakes = Object.fromEntries(E.DB.animals.filter(a => a.level <= level).map(a => [a.id, 1]));
  return state;
}

const FLAT = new Set(['pen-fence', 'sign', 'fx', 'gnome', 'boundary-fence']); // rails and labels hold no ground
// Things whose object does not carry its own picture, or stands in a kept-free zone.
const WIZARD = {gardener: 'gardener_friend', fang: 'fang', owl: 'owl_post', greenhouse: 'herbology_greenhouse'};
const ZONE_OF = {'xmas-hearth': 'zone:hearth', 'xmas-feast': 'zone:feast', 'pumpkin-arch': 'zone:pumpkin-arch', 'pumpkin-wagon': 'zone:pumpkin-yard', 'pumpkin-scale': 'zone:pumpkin-yard', pumpkin: 'zone:pumpkin-yard'};
const zonesOf = map => new Map(reservedZones(map).map(z => [z.id, z.rect]));
const statues = {...KEEPSAKE_ART, ...MER_FAIRY_KEEPSAKES};
function pictureOf(o, tier, zones) {
  if (o.kind === 'wizard-scenery') return {asset: COMPLETE_SCENERY.find(a => a.id === WIZARD[o.id]), ground: sceneryGroundRect(WIZARD[o.id], WIZARD_LAYOUT[o.id].col, WIZARD_LAYOUT[o.id].row)};
  if (o.kind === 'keepsake') return {asset: statues[o.species]};
  if (o.kind === 'pond') return {asset: POND_SCENERY[`pond-${tier}`], flip: true};
  if (ZONE_OF[o.id]) return {asset: o.asset, ground: zones.get(ZONE_OF[o.id]), zone: ZONE_OF[o.id]};
  return {asset: o.asset};
}
let garden;
/** Every standing thing of one garden: {id, ground (declared), at, asset}; plots, pens and kept-free zones carry no picture. */
export async function gardenThings(level, season, mapId, {probe} = {}) {
  garden ??= await createGarden(fakeCanvas(), {decorAssets: JSON.parse(read('./decor-assets-manifest.json')).items, hd: false, winterFiles: () => winterKit.WINTER_FILES});
  const state = fullState(level, mapId), decorations = {}, taken = [];
  const free = id => (map, stage, st, d) => (c, r) => decorSpotProblem(c, r, {map, stage, state: st, decorations: d, itemId: id, footprint: [2, 2]});
  const options = {
    now: NOW, clock: 0, propsVisible: true, decorations, winterKit, xmasKit, eventMode: season.eventMode, weatherMode: season.snow ? 'snow' : 'clear',
    winter: {active: Boolean(season.snow)}, xmas: season.snow ? {eve: true, chapter: {socks: []}} : null,
    pumpkin: level >= 30 ? {kit: pumpkinKit, kg: 200, cracked: false, gnome: false, place: () => pumpkinKit.PUMPKIN_PATCH} : null,
    works: {kit: worksKit, files: worksKit.worksFiles('hut', 3), place: (...a) => {const problem = free('works_part')(...a), at = worksKit.worksSpots(3, (c, r) => (worksKit.worksByScenery(c, r) ? 'busy' : problem(c, r)), [pumpkinKit.PUMPKIN_PATCH, ...taken]); taken.push(...at); return at;}},
    mystery: level >= 10 ? {kit: mysteryKit, scene: mysteryKit.mysteryScene({over: true}), place: (...a) => {
      probe?.(...a);
      const at = mysteryKit.mysterySpots(mysteryKit.mysteryScene({over: true}), (c, r, n) => decorSpotProblem(c, r, {map: a[0], stage: a[1], state: a[2], decorations: a[3], itemId: 'mystery', footprint: [n, n]}), [pumpkinKit.PUMPKIN_PATCH]);
      if (at.coop) taken.push(at.coop);
      return at;
    }} : null,
    pond: {beds: Array.from({length: pondBedCount(state.built)}, () => [])},
    guest: {...guestKit.guestSprite('buckbeak'), place: (...a) => guestKit.guestSpot(free('guest_visitor')(...a), [pumpkinKit.PUMPKIN_PATCH, ...taken])},
  };
  garden.render(state, options); await new Promise(setImmediate); taken.length = 0;
  garden.render(state, options);
  const map = garden.map, stage = garden.growthStage(), zones = zonesOf(map), things = [];
  map.plots.slice(0, state.plots.length).forEach((p, i) => things.push({id: `plot_${i + 1}`, ground: groundRect('plot', p, map)}));
  map.pens.filter(p => state.built.includes(p.id)).forEach(p => things.push({id: p.id, ground: groundRect('pen', p, map)}));
  const tier = ['pond_1', 'pond_2', 'pond_3'].filter(id => state.built.includes(id)).length, drawn = new Set();
  for (const o of garden.standing()) {
    if (FLAT.has(o.kind) || o.kind === 'elf' && !ZONE_OF[o.id] && o.id !== 'mystery-coop') continue; // gia tinh walk round what stands
    const {asset, ground = o.ground, flip = false, zone = null} = pictureOf(o, tier, zones);
    if (!asset?.file) {if (ground ?? o.rect) things.push({id: o.id, kind: o.kind, ground: ground ?? o.rect}); continue;}
    const file = season.snow && winterKit.WINTER_ART[asset.file] || asset.file;
    things.push({id: o.id, kind: o.kind, zone, ground, flip, at: o.at, asset: {...asset, file}});
    drawn.add(zone);
  }
  // A zone kept free for one season holds nothing in the others; the pumpkin yard is always there.
  for (const [id, rect] of zones) if (id === 'zone:pumpkin-yard') things.push({id, zone: id, ground: rect});
  return things;
}

/** Real grounds, what sticks out of its declared ground, and every pair that touches. `grow` = {id: scale} enlarges a picture (tests). */
export async function census(level, season, grow = {}, mapId) {
  const things = await gardenThings(level, season, mapId), out = [], clashes = [];
  for (const t of things) {
    t.real = t.ground;
    if (!t.asset || !t.ground) continue;
    const points = await outline(t.asset), {width, pivotX} = t.asset;
    t.real = realGround(t.ground, t.at, t.flip ? points.map(([x, y]) => [width - x, y]) : points, t.flip ? {...t.asset, pivotX: width - pivotX} : t.asset, grow[t.id] ?? 1);
    const over = ['c0', 'c1', 'r0', 'r1'].map(k => Math.abs(t.real[k] - t.ground[k]));
    if (Math.max(...over) > 0) out.push({id: t.id, cells: Math.max(...over), ground: t.ground, real: t.real});
  }
  for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) {
    const a = things[i], b = things[j];
    if (!a.real || !b.real || a.zone && a.zone === b.zone) continue;
    const c = Math.min(a.real.c1, b.real.c1) - Math.max(a.real.c0, b.real.c0), r = Math.min(a.real.r1, b.real.r1) - Math.max(a.real.r0, b.real.r0);
    if (c > SLACK && r > SLACK) clashes.push({pair: [a.id, b.id].sort().join(' × '), declared: rectsOverlap(a.ground, b.ground), cells: [c, r].map(v => +v.toFixed(2))});
  }
  return {things, out, clashes, bare: things.filter(t => !t.ground).map(t => t.id)};
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const seen = new Map(), outs = new Map(), bare = new Set();
  for (const mapId of [undefined, 'l']) for (const level of MILESTONES) for (const season of SEASONS) {
    const {things, out, clashes, bare: none} = await census(level, season, {}, mapId);
    console.log(`${mapId ? 'Chữ L, mốc' : 'Mốc'} ${level}, ${season.name}: ${things.length} vật, ${clashes.length} chỗ đè, ${out.length} hình rời nền`);
    for (const c of clashes) seen.set(c.pair, {...c, where: [...(seen.get(c.pair)?.where ?? []), `${level} ${season.name}`]});
    for (const o of out) outs.set(o.id, o);
    none.forEach(id => bare.add(id));
  }
  for (const {pair, declared, cells, where} of seen.values()) console.log(`ĐÈ ${pair} ${cells.join('×')} ô${declared ? '' : ' (chỉ hình đè)'} · ${where.length} vườn, đầu tiên ${where[0]}`);
  for (const o of outs.values()) console.log(`RỜI NỀN ${o.id} ${o.cells.toFixed(2)} ô`, ...['ground', 'real'].map(k => Object.values(o[k]).map(v => v.toFixed(1)).join(' ')));
  if (bare.size) console.log('KHÔNG NỀN', ...bare);
}

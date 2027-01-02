import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {GARDEN_MAPS, KEEPSAKE_ORDER, L_POND_PATHS, activeMap, lKeepsakeAt, lPaths, mapIdOf, penGround, plotGround} from './garden-maps.mjs';
import {EXTENSION_PENS} from './garden-grid.mjs';
import {GARDEN_STAGES, POND_OPENINGS, stageContains} from './garden-growth.mjs';
import {DEFAULT_DECOR_IDS, defaultDecorFootprint} from './default-decor.mjs?v=27.1.43';
import {decorFootprintRect} from './decor-runtime.mjs?v=27.1.43';
import {DB} from './balance-data.mjs?v=27.1.43';
import {FIXED_GROUNDS, fixedGround} from './fixed-grounds.mjs';
import {freeLand} from './audit-free-land.mjs';

const context = {window: {}}; vm.runInNewContext(readFileSync(new URL('./scene-data.js', import.meta.url), 'utf8'), context);
const scene = context.window.FARM_SCENE, plain = value => JSON.parse(JSON.stringify(value));
const hit = (a, b) => a.c0 < b.c1 && b.c0 < a.c1 && a.r0 < b.r1 && b.r0 < a.r1;
const square = ([c, r], n) => (n === 2 ? {c0: c - 1.5, c1: c + 0.5, r0: r - 1.5, r1: r + 0.5} : {c0: c - 0.5, c1: c + 0.5, r0: r - 0.5, r1: r + 0.5});
const alongPath = path => path.slice(1).map(([c, r], i) => ({c0: Math.min(c, path[i][0]) - 0.5, c1: Math.max(c, path[i][0]) + 0.5, r0: Math.min(r, path[i][1]) - 0.5, r1: Math.max(r, path[i][1]) + 0.5}));
const homeRect = (id, at) => decorFootprintRect(...at, defaultDecorFootprint(id));
const buildings = map => [
  ...map.plots.map((at, i) => ({id: `plot_${i + 1}`, level: scene.plots[i].requiredLevel, rect: plotGround(at)})),
  ...map.pens.map((at, i) => ({id: `pen_${i + 1}`, level: scene.pens[i].requiredLevel, rect: penGround(at)})),
  ...map.extensionPens.map((at, i) => ({id: `pen_ext_${i + 1}`, level: EXTENSION_PENS[i].requiredLevel, rect: penGround(at)})),
];

test('the classic table is the garden old saves already have', () => {
  const {classic} = GARDEN_MAPS;
  assert.deepEqual(plain(classic.plots), plain(scene.plots.map(p => [p.col, p.row])));
  assert.deepEqual(plain(classic.pens), plain(scene.pens.map(p => [p.col, p.row])));
  assert.deepEqual(plain(classic.extensionPens), EXTENSION_PENS.map(p => [p.col, p.row]));
  assert.deepEqual(plain(classic.pondOpenings), plain(POND_OPENINGS));
});

test('a save that names no map, or one this build does not know, stays classic', () => {
  for (const layout of [undefined, null, {}, {map: 'x'}, {map: 'toString'}, {map: 3}]) assert.equal(mapIdOf(layout), 'classic');
  assert.equal(mapIdOf({map: 'l'}), 'l');
  assert.equal(activeMap({layoutMap: 'l'}), GARDEN_MAPS.l);
  assert.equal(activeMap({}), GARDEN_MAPS.classic);
});

test('«Chữ L»: six whole beds, two cells between them, nothing on anything else', () => {
  const map = GARDEN_MAPS.l, all = buildings(map);
  assert.equal(all.length, 27);
  for (let bed = 0; bed < 6; bed++) {
    const [a, b, c] = map.plots.slice(bed * 3, bed * 3 + 3).map(plotGround);
    assert.ok(a.c1 === b.c0 && b.c1 === c.c0 && a.r0 === b.r0 && b.r0 === c.r0, `luống ${bed + 1}`);
    for (const other of map.plots.slice(bed * 3 + 3).map(plotGround)) {
      assert.ok(!hit({c0: a.c0 - 2, c1: c.c1 + 2, r0: a.r0 - 2, r1: a.r1 + 2}, other), `lối cạnh luống ${bed + 1}`);
    }
  }
  const paths = [...lPaths(), ...L_POND_PATHS].flatMap(alongPath);
  const fixed = [
    ...all, {id: 'hearth', rect: square(map.hearth, 2)}, {id: 'feast', rect: square(map.feast, 2)}, {id: 'snowman', rect: square(map.snowman, 1)},
    {id: 'hut', rect: fixedGround('hut', 0, 4)}, {id: 'greenhouse', rect: fixedGround('herbology_greenhouse', 2.5, -1)}, ...Object.entries(map.homes).map(([id, at]) => ({id, rect: homeRect(id, at)})),
    {id: 'gardener', rect: fixedGround('gardener_friend', -2, 8)}, {id: 'fang', rect: fixedGround('fang', -3.5, 8.5)}, {id: 'owl', rect: fixedGround('owl_post', 1, 8)},
  ];
  fixed.forEach((a, i) => {
    for (const b of fixed.slice(i + 1)) assert.ok(!hit(a.rect, b.rect), `${a.id} × ${b.id}`);
    // The cottage's own path starts at its door, on its last row.
    if (a.id !== 'hut') for (const p of paths) assert.ok(!hit(a.rect, p), `${a.id} × lối đi`);
  });
  // Six cells by six of open lawn beside the cottage, with every gift out and no path through it.
  const lawn = {c0: 1.5, c1: 7.5, r0: 4.5, r1: 10.5};
  for (const a of [...fixed.map(f => f.rect), ...paths]) assert.ok(!hit(lawn, a));
  // The cottage stands on more ground than a field (owner 24/12/2026).
  assert.ok(FIXED_GROUNDS.hut.size.every(n => n > 3));
});

test('«Chữ L»: every field and pen stands on land its own level has opened', () => {
  for (const {id, level, rect} of buildings(GARDEN_MAPS.l)) {
    const stage = GARDEN_STAGES.findLast(s => s.level <= level);
    for (const c of [rect.c0, rect.c1]) for (const r of [rect.r0, rect.r1]) assert.ok(stageContains(stage, c, r), `${id} cấp ${level} ở (${c}, ${r})`);
  }
});

test('«Chữ L»: every gift and statue has a home, on land open at the level that gives it, statues clear of the gifts at every chapter', () => {
  const {homes} = GARDEN_MAPS.l, stageAt = level => GARDEN_STAGES.findLast(s => s.level <= level);
  const inside = (stage, r) => [r.c0, r.c1].every(c => [r.r0, r.r1].every(row => stageContains(stage, c, row)));
  assert.deepEqual(Object.keys(homes).sort(), [...DEFAULT_DECOR_IDS].sort());
  for (const d of DB.decorations) assert.ok(inside(stageAt(d.level), homeRect(d.id, homes[d.id])), `${d.id} cấp ${d.level}`);
  assert.deepEqual(KEEPSAKE_ORDER, DB.animals.map(a => a.id).sort((a, b) => DB.animals.find(x => x.id === a).level - DB.animals.find(x => x.id === b).level));
  for (const stage of GARDEN_STAGES) {
    const last = (GARDEN_STAGES.find(s => s.level > stage.level)?.level ?? 999) - 1, map = GARDEN_MAPS.l;
    const taken = [...DB.decorations.filter(d => d.level <= last).map(d => homeRect(d.id, homes[d.id])), ...buildings(map).filter(b => b.level <= last).map(b => b.rect), ...lPaths(stage.bottom).flatMap(alongPath), fixedGround('owl_post', 1, 8), fixedGround('hut', 0, 4)];
    for (const a of DB.animals.filter(x => x.level <= last)) {
      const [c, r] = lKeepsakeAt(a.id, stage.level), rect = {c0: c - 0.5, c1: c + 0.5, r0: r - 0.5, r1: r + 0.5};
      assert.ok(inside(stage, rect), `${a.id} ở chặng ${stage.id}`);
      taken.forEach((t, i) => assert.ok(!hit(rect, t), `${a.id} chặng ${stage.id} vướng ${i}`));
      taken.push(rect);
    }
  }
});

// Owner 24/12/2026: «cái chòi bác Hagrid thì đảm bảo nó to hơn cái vườn nhé».
test("Hagrid's cottage is wider and taller than a field, on both maps", async () => {
  const {sceneryGroundRect} = await import('./garden-object-metrics.mjs');
  const hut = scene.props.find(a => a.id === 'hut'), ground = sceneryGroundRect('hut', 0, 4);
  for (const map of Object.values(GARDEN_MAPS)) for (const plot of map.plots) {
    const f = plotGround(plot), wide = (f.c1 - f.c0 + f.r1 - f.r0) * scene.tileWidth / 2, tall = (f.c1 - f.c0 + f.r1 - f.r0) * scene.tileHeight / 2;
    assert.ok(hut.width > wide && hut.height > tall, `${hut.width}×${hut.height} cạnh thửa ${wide}×${tall}`);
    assert.ok(ground.c1 - ground.c0 > f.c1 - f.c0 && ground.r1 - ground.r0 > f.r1 - f.r0);
    assert.ok(ground.c0 >= f.c1 || ground.c1 <= f.c0 || ground.r0 >= f.r1 || ground.r1 <= f.r0, 'no field reaches under the cottage');
  }
});

// 25/12/2026: 18, 32 and 31 % against 49, 58 and 71 % on the old map. The rest is the aisles of the statue court and the strips by the cottage.
// 02/01/2027: 27, 35 and 34 % since the strips along the fence and the pens take decorations too; the whole blocks grew as well
// (273 → 316, 508 → 562, 483 → 539 cells).
test('«Chữ L» keeps its free ground whole: the crumbs do not grow back (node audit-free-land.mjs --map)', () => {
  for (const [level, most] of [[48, 0.28], [110, 0.36], [330, 0.35]]) {
    const {crumbs} = freeLand('l', level);
    assert.ok(crumbs < most && crumbs < freeLand('classic', level).crumbs * 0.7, `cấp ${level}: ${crumbs}`);
  }
});

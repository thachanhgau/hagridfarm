import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import scene from './scene-data.json' with {type: 'json'};
import motion from './motion-data.json' with {type: 'json'};
import {GARDEN_STAGES} from './garden-growth.mjs';
import {EXTENSION_PENS} from './garden-grid.mjs';
import {sceneOnMap} from './garden-maps.mjs';
globalThis.FARM_SCENE = structuredClone(scene);
globalThis.FARM_MOTION = motion;
const {decorSpotProblem, decorSpotGrid, decorOnGround, groundRect, evaluateDecorSpot} = await import('./decor-placement-ui.mjs');

const {iso} = await import('./scene-renderer.mjs');
const {decorFootprintRect, snapDecorSpot} = await import('./decor-runtime.mjs');
const {CREATURE, DB} = await import('./balance-data.mjs');
const manifest = JSON.parse(fs.readFileSync(new URL('./decor-assets-manifest.json', import.meta.url)));
const assetOf = id => manifest.items.find(item => item.id === id);
const last = GARDEN_STAGES.at(-1);
const decorations = {owned: ['decor_cauldron', 'decor_mandrake_planter'], placements: ['decor_cauldron', null, null, null, null, null], positions: {decor_cauldron: [12.5, 8]}};
const at = (col, row, extra = {}) => decorSpotProblem(col, row, {map: scene, stage: last, state: {decorations: []}, decorations, itemId: 'decor_mandrake_planter', ...extra});
const free = (id, facing) => {
  for (let row = -1; row <= 27; row += 0.5) for (let col = -5; col <= 33; col += 0.5) {
    if (!decorSpotProblem(col, row, {map: scene, stage: last, state: {decorations: []}, decorations: {}, itemId: id, facing, asset: assetOf(id), iso})) return [col, row];
  }
  return null;
};

test('free placement: open ground is free; plots, pens, buildings, locked land and crowding are not', () => {
  assert.equal(at(6, 7.5), '');
  assert.equal(at(-3, 2), '');
  assert.match(at(3, 4), /thửa/);
  // Unbuilt plot and pen bases are free ground (owner 20/10/2026); built or queued ones are not.
  assert.equal(at(29, 1), '');
  assert.match(at(29, 1, {state: {decorations: [], built: ['pen_1']}}), /chuồng/);
  assert.match(at(29, 1, {state: {decorations: [], construction: [{id: 'pen_1'}]}}), /chuồng/);
  // Owner 18/11/2026: a plot or pen put away (level 200, decorations.storedBuildings) is free ground again.
  assert.equal(at(29, 1, {state: {decorations: [], built: ['pen_1']}, decorations: {...decorations, storedBuildings: ['pen_1']}}), '');
  assert.equal(at(3, 4, {decorations: {...decorations, storedBuildings: ['plot_1']}}), '');
  // Owner 02/01/2027: the lawn round the greenhouse takes decorations; its own ground only once it is put away (18/11/2026).
  assert.equal(at(5, -2), '');
  assert.notEqual(at(2, -2), '');
  assert.equal(at(2, -2, {decorations: {...decorations, storedBuildings: ['greenhouse']}}), '');
  assert.ok(decorSpotGrid(last, () => '', s => s, {storedBuildings: ['greenhouse']}).some(g => g.at[0] === 2 && g.at[1] === -2));
  assert.ok(!decorSpotGrid(last, () => '').some(g => g.at[1] < -1 && (g.at[0] < -0.5 || g.at[0] > 5.5)), 'nothing past the fence but the bay');
  assert.match(at(0, 4), /cảnh vật/);
  assert.match(at(1, 8), /công trình/);
  assert.match(at(12.5, 8.5), /Chồng/);
  // Moving the item itself never collides with its own spot.
  assert.equal(at(12.5, 8.5, {itemId: 'decor_cauldron'}), '');
  assert.match(at(6, 20, {stage: GARDEN_STAGES[0]}), /chưa mở/);
  // An earned decoration's aisle cell is taken only once the garden has it.
  assert.equal(at(6, 4), '');
  assert.match(at(6, 4, {state: {decorations: ['decoration-7']}}), /đồ trang trí của vườn/);
});

test('large pieces: the whole footprint counts, turned with the facing, off paths and the fence', () => {
  // The front tile alone is free aisle ground, but a 3×2 reaches back onto plot 1.
  // Long side along the rows in the default view, along the columns in the right view; centred under the foot.
  assert.deepEqual(decorFootprintRect(6.5, 7, [3, 2]), {c0: 4.5, c1: 6.5, r0: 4.5, r1: 7.5});
  assert.deepEqual(decorFootprintRect(6, 7.5, [3, 2], 'right'), {c0: 3.5, c1: 6.5, r0: 5.5, r1: 7.5});
  assert.deepEqual(decorFootprintRect(6, 7, [1, 1]), {c0: 5.5, c1: 6.5, r0: 6.5, r1: 7.5});
  assert.equal(at(6, 7), '');
  assert.match(at(6, 7, {itemId: 'sp_whomping_anglia'}), /thửa|lối đi/);
  // A 1×1 may sit at the aisle edge; a 2×2 there would cover the path.
  assert.equal(at(7, 8), '');
  assert.match(at(7, 8, {itemId: 'sp_aragog_hollow'}), /lối đi/);
  // Owner 02/01/2027: every piece may stand flush against the fence, none may reach past it.
  assert.equal(at(-4, 1), '');
  assert.equal(at(-3, 1, {itemId: 'sp_buckbeak_pumpkins'}), '');
  assert.match(at(-4.5, 1, {itemId: 'sp_buckbeak_pumpkins'}), /rào/);
  // A placed Knight Bus reaches back along the rows in its default view; turned right, it lies along the columns.
  const bus = {owned: ['sp_knight_bus'], placements: ['sp_knight_bus'], positions: {sp_knight_bus: [5, 24]}, rotations: {}};
  const near = (col, row, rotations) => decorSpotProblem(col, row, {map: scene, stage: last, state: {decorations: []}, decorations: {...bus, rotations}, itemId: 'decor_mandrake_planter'});
  assert.match(near(5, 22, {}), /Chồng/);
  assert.equal(near(5, 22, {sp_knight_bus: 'right'}), '');
  assert.match(near(4, 23, {sp_knight_bus: 'right'}), /Chồng/);
});

test('every footprint snaps onto whole cells, in both views, for bought pieces and garden defaults', () => {
  const onLine = value => Math.abs(((value % 1) + 1) % 1 - 0.5) < 1e-9;
  for (const footprint of [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [3, 3]]) for (const facing of ['default', 'right']) for (const centred of [false, true]) {
    for (const spot of [[6, 7], [6.5, 7], [6.25, 7.75], [-2.5, 4]]) {
      const snapped = snapDecorSpot(spot, footprint, facing, centred);
      assert.ok(snapped.every(n => Number.isInteger(n * 2)), 'server half-tile spot');
      assert.ok(Math.hypot(snapped[0] - spot[0], snapped[1] - spot[1]) <= Math.SQRT1_2 + 1e-9);
      const rect = decorFootprintRect(...snapped, footprint, facing, centred);
      assert.ok(Object.values(rect).every(onLine), `${footprint} ${facing} ${centred}: ${JSON.stringify(rect)}`);
    }
  }
});

test('owner 27/10/2026: only the ground decides, so a tall piece may stand in front of a plot', () => {
  // Just below plot 2's front corner: free ground; the 188 px perch is drawn in front of the plot.
  assert.equal(at(11, 7, {itemId: 'sp_fawkes_perch', asset: assetOf('sp_fawkes_perch'), iso}), '');
  // A full level-400 garden keeps most open cells usable (the screen-overlap rule left 130 for a 1×1).
  const full = {plots: Array(18).fill({}), built: scene.pens.map(p => p.id), decorations: DB.decorations.map(d => d.id), keepsakes: Object.fromEntries(Object.keys(CREATURE).map(s => [s, 1]))};
  let free = 0;
  for (let row = -1; row <= last.bottom; row++) for (let col = -5; col <= last.right; col++) if (!decorSpotProblem(col, row, {map: scene, stage: last, state: full, decorations: {}, itemId: 'hw_pumpkin_stack'})) free++;
  assert.ok(free >= 600, `${free} free cells`);
});

test('every special and Halloween product fits somewhere in the full garden, in both views', () => {
  for (const item of manifest.items.filter(item => ['special','festival'].includes(item.collection))) {
    for (const facing of ['default', 'right']) assert.ok(free(item.id, facing), `${item.id} ${facing}`);
  }
});

test('placement grid: green where the item fits, grey where it cannot, only on opened ground', () => {
  const stage = GARDEN_STAGES[0];
  const grid = decorSpotGrid(stage, ([c, r]) => decorSpotProblem(c, r, {map: scene, stage, state: {decorations: []}, decorations: {}, itemId: 'decor_cauldron', asset: assetOf('decor_cauldron'), iso}));
  const ok = grid.filter(g => g.ok).length;
  assert.ok(grid.every(g => g.at[0] <= stage.right && g.at[1] <= stage.bottom));
  assert.ok(ok > 0 && ok < grid.length);
  // The starter garden is mostly plots, hut and buildings; about a tenth of its half-tile spots stay green for a 1×1.
  assert.ok(ok / grid.length > 0.08, `${ok}/${grid.length}`);
});

test('a plot or pen is not built over a placed decoration', () => {
  const pen = scene.pens.find(p => p.id === 'pen_1');
  const on = {owned: ['decor_cauldron'], placements: ['decor_cauldron'], positions: {decor_cauldron: [pen.col + 1, pen.row + 1]}};
  assert.equal(decorOnGround(groundRect('pen', pen, scene), on), 'decor_cauldron');
  assert.equal(decorOnGround(groundRect('pen', pen, scene), {...on, positions: {decor_cauldron: [6, 7.5]}}), null);
});

test('2×1 and 3×1 pieces may stand on a path; 2×2 and up may not', () => {
  assert.equal(at(7, 8.5, {itemId: 'decor_broom_rack'}), '');
  assert.match(at(7, 8.5, {itemId: 'sp_aragog_hollow'}), /lối đi/);
});

 test('zero-count keepsake keys reserve no land; earned keepsakes protect their own base, not a whole strip',()=>{
 const state={plots:[],built:[],decorations:[],keepsakes:{puffskein:0}};
 assert.equal(at(10,30,{state,decorations:{}}),'');
 state.keepsakes.puffskein=1;assert.equal(at(10,30,{state,decorations:{}}),'');
 assert.equal(at(10,26,{state,decorations:{}}),'');
 assert.match(at(4.5,24.5,{state,decorations:{}}),/kỷ vật/);
 });

// Owner 25/10/2026: pieces stood over plots, pens, the hut and each other. Owner 27/10/2026: the ground
// decides — no footprint covers a plot, pen, scenery, the cottage or another piece; sprites may overlap.
test('full garden: no footprint covers a plot, pen, scenery or another piece, and each fits many areas', () => {
  const full = {plots: Array(18).fill({}), built: scene.pens.map(p => p.id), decorations: []};
  const check = (id, col, row, decorations = {}) => decorSpotProblem(col, row, {map: scene, stage: last, state: full, decorations, itemId: id, asset: assetOf(id), iso, assetOf});
  assert.match(check('hw_caramel_apple_cart', 9, 11), /thửa/);
  assert.match(check('sp_vanishing_cabinet', -2, 5), /Lều/);
  const placed = {owned: ['sp_sorting_hat'], placements: ['sp_sorting_hat'], positions: {sp_sorting_hat: [5, 23]}};
  assert.equal(check('sp_sorting_hat', 5, 23), '');
  // Footprints touch but do not overlap: allowed, the renderer draws the front piece over the back one.
  assert.equal(check('sp_goblet_fire', 5, 24, placed), '');
  assert.match(check('sp_goblet_fire', 5, 23, placed), /Chồng lên/);
  for (const item of manifest.items.filter(item => ['special', 'festival'].includes(item.collection))) {
    for (const facing of ['default', 'right']) {
      let spots = 0;
      const regions = new Set();
      for (let row = -1; row <= last.bottom; row += 0.5) for (let col = -5; col <= last.right; col += 0.5) {
        if (decorSpotProblem(col, row, {map: scene, stage: last, state: full, decorations: {}, itemId: item.id, facing, asset: item, iso})) continue;
        spots++;
        regions.add(`${Math.floor(col / 8)},${Math.floor(row / 8)}`);
      }
      assert.ok(spots >= 60 && regions.size >= 4, `${item.id} ${facing}: ${spots} spots in ${regions.size} areas`);
    }
  }
});

test('Bờ hồ meadow takes decorations once the pond is dug, off the lake, paddies, willow and fence (owner 16/11/2026)', () => {
  const built = ['pond_1', 'pond_2', 'pond_3'], pond = {...last, pond: true};
  const on = (col, row, stage = pond) => decorSpotProblem(col, row, {map: scene, stage, state: {decorations: [], built}, decorations, itemId: 'decor_mandrake_planter'});
  assert.equal(on(13, -2), '', 'open shore meadow');
  assert.notEqual(on(13, -2, last), '', 'no meadow before the pond');
  assert.match(on(20, -8), /hồ/);
  assert.match(on(7, -10), /ruộng nước/);
  assert.notEqual(on(3, -9), '', 'the willow nook at the forest edge');
  assert.match(on(13, -0.5), /rào/);
});

test('gates and arches may stand on a path; other large pieces may not (owner 16/11/2026)', async () => {
  const {walksThrough} = await import('./decor-placement-ui.mjs');
  assert.deepEqual(['sp_department_veil', 'decor_vine_arch', 'nh_gryffindor_sword_holly_gate', 'nh_ravenclaw_constellation_arch', 'nh_gryffindor_commonroom_hearth', 'decor_cauldron'].map(walksThrough), [true, true, true, true, false, false]);
  const on = id => decorSpotProblem(20, 23, {map: scene, stage: last, state: {decorations: []}, decorations: {}, itemId: id, footprint: [2, 2]});
  assert.match(on('nh_gryffindor_commonroom_hearth'), /lối đi/);
  assert.doesNotMatch(on('sp_department_veil'), /lối đi/);
});

// Owner 02/01/2027, screenshot of a sundial refused on bare lawn: «fix những chỗ có ô trống mà không thể trang trí được».
test('no bare cell refuses a small piece: fence side, meadow edge, lake ring, aisles, old tree spots, Noel spots', () => {
  const pond = {...last, pond: true}, built = ['pond_1', 'pond_2', 'pond_3'];
  for (const id of ['classic', 'l']) {
    const map = {...sceneOnMap(scene, id), layoutMap: id};
    globalThis.FARM_SCENE = map;
    try {
      const why = (c, r) => decorSpotProblem(c, r, {map, stage: pond, state: {decorations: [], built}, decorations: {}, itemId: 'decor_mandrake_planter'});
      const ground = [...map.plots.map(g => groundRect('plot', g, map))], on = (c, r) => ground.some(g => c > g.c0 && c < g.c1 && r > g.r0 && r < g.r1);
      const refused = [];
      const bare = (c, r) => { if (!on(c, r) && why(c, r)) refused.push(`${c},${r}: ${why(c, r)}`); };
      for (let c = 4; c <= 28; c++) bare(c, -13); // the row by the meadow's far edge, but for the bush at 12–14
      for (let r = -11; r <= -7; r++) bare(4, r); // between the nook and the paddies
      for (let r = -13; r <= -2; r++) bare(14, r); // beside the lake
      for (let c = 6; c <= 33; c++) bare(c, 0); // along the north fence
      for (let r = 15; r <= 33; r++) bare(33, r); // along the east fence
      for (const at of [[16, 1], [12, 0], [19, 1]]) bare(...at); // Noel spots, out of season
      assert.deepEqual(refused.filter(s => !/Bụi|cảnh vật/.test(s)), [], id);
      assert.ok(refused.length < 12, `${id}: ${refused.join(' | ')}`); // only the bushes' own cells
    } finally { globalThis.FARM_SCENE = structuredClone(scene); }
  }
});

// Owner 02/01/2027: the path runs under «Chuồng mở rộng 2», so a put-away pen there still refused every big piece.
test('a big piece stands on the ground of a pen put away, path or not; beside it the path still counts', () => {
  for (const id of ['classic', 'l']) {
    const pens = [...scene.pens, ...EXTENSION_PENS.filter(e => !scene.pens.some(p => p.id === e.id))];
    const map = {...sceneOnMap({...scene, pens}, id), layoutMap: id};
    const ids = pens.map(p => p.id);
    for (const pen of map.pens) {
      const spot = snapDecorSpot([pen.col + 3, pen.row + 3], [2, 2]);
      const put = storedBuildings => evaluateDecorSpot(...spot, {map, stage: last, state: {decorations: [], built: ids}, decorations: {storedBuildings}, itemId: 'x', footprint: [2, 2]});
      assert.equal(put(ids).reason, '', `${id} ${pen.id}`);
      assert.match(put([]).reason, /nền chuồng/, `${id} ${pen.id}`);
    }
  }
  const beside = {map: scene, stage: last, state: {decorations: []}, decorations: {storedBuildings: ['pen_4']}, itemId: 'x', footprint: [2, 2]};
  assert.match(evaluateDecorSpot(...snapDecorSpot([27, 15], [2, 2]), beside).reason, /lối đi/);
});

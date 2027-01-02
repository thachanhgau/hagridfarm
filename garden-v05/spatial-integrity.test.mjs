// Update-protection spatial integrity suite: guarantees that fixed landmarks, reserved update zones,
// plots, pens, keepsakes, sanctuaries, dynamic entities, and player decorations never overlap silently.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import scene from './scene-data.json' with {type: 'json'};
import motion from './motion-data.json' with {type: 'json'};
globalThis.FARM_SCENE = structuredClone(scene);
globalThis.FARM_MOTION = motion;

const {GARDEN_STAGES} = await import('./garden-growth.mjs?v=27.1.11');
const {EXTENSION_PENS, plotPhysicalBounds} = await import('./garden-grid.mjs?v=27.1.11');
const {WIZARD_LAYOUT} = await import('./wizard-scenery.mjs?v=27.1.11');
const {sceneryGroundRect} = await import('./garden-object-metrics.mjs?v=27.1.11');
const {decorFootprintRect, rectsOverlap} = await import('./decor-runtime.mjs?v=27.1.11');
const {KEEPSAKE_DISPLAY_LAYOUT, keepsakeGroundRect} = await import('./decor-placement-geometry.mjs?v=27.1.11');
const {pondHome, pondFootprint, pondBedRects, POND_NOOK, POND_FACING} = await import('./default-decor.mjs?v=27.1.11');
const {
  RESERVED_ZONES,
  PUMPKIN_ARCH_GROUND,
  HEARTH_GROUND,
  FEAST_GROUND,
  evaluateDecorSpot,
  blockingDecorOnGround,
  auditGardenOverlaps,
  planOverlapResolution,
  seasonalZones,
} = await import('./garden-spatial-registry.mjs?v=27.1.11');
const {worksSpots} = await import('./garden-works.mjs?v=27.1.11');
const {festivalObjects} = await import('./garden-seasonal-world.mjs?v=27.1.11');

const stage = Object.freeze({...GARDEN_STAGES.at(-1), pond: true});

test('update guard: zero pairwise overlap among all structural plots, pens, keepsakes, wizard landmarks, pond & reserved zones', () => {
  const fixed = [];
  for (const z of RESERVED_ZONES) fixed.push({id: z.id, rect: z.rect});
  for (const p of scene.plots) {
    const b = plotPhysicalBounds(p, scene);
    fixed.push({id: `plot_${p.id + 1}`, rect: {c0: b.col, c1: b.col + b.width, r0: b.row, r1: b.row + b.height}});
  }
  for (const p of [...scene.pens, ...EXTENSION_PENS]) {
    fixed.push({id: p.id, rect: {c0: p.col, c1: p.col + p.width, r0: p.row, r1: p.row + p.height}});
  }
  fixed.push({id: 'hut', rect: sceneryGroundRect('hut', 0, 4)});
  for (const w of Object.values(WIZARD_LAYOUT)) {
    const sid = {gardener: 'gardener_friend', greenhouse: 'herbology_greenhouse', owl: 'owl_post', fang: 'fang'}[w.id];
    fixed.push({id: `wizard:${w.id}`, rect: sceneryGroundRect(sid, w.col, w.row)});
  }
  for (const k of KEEPSAKE_DISPLAY_LAYOUT) fixed.push({id: `keepsake:${k.species}`, rect: keepsakeGroundRect(k, {level: 500})});
  const built = ['pond_1', 'pond_2', 'pond_3'];
  fixed.push({id: 'pond:lake', rect: decorFootprintRect(...pondHome(null, built), pondFootprint(built), POND_FACING)});
  pondBedRects(null, built, 10).forEach((r, i) => fixed.push({id: `pond:bed:${i}`, rect: r}));
  fixed.push({id: 'pond:nook', rect: POND_NOOK.ground});

  const clashes = [];
  for (let i = 0; i < fixed.length; i++) {
    for (let j = i + 1; j < fixed.length; j++) {
      if (rectsOverlap(fixed[i].rect, fixed[j].rect)) clashes.push(`${fixed[i].id} <-> ${fixed[j].id}`);
    }
  }
  assert.deepEqual(clashes, []);
});

test('evaluateDecorSpot blocks Vườn Bí Rợ archway, seasonal zones, and dynamic works/guest obstacles with exact labels', () => {
  const base = {map: scene, stage, state: {plots: Array(3).fill({}), built: ['pond_1'], decorations: []}, decorations: {}, itemId: 'decor_cauldron'};
  const archHit = evaluateDecorSpot(-5, 7, base);
  assert.equal(archHit.ok, false);
  assert.match(archHit.reason, /Cổng Vườn Bí Rợ|rào/);

  // The Noel spots are plain lawn until their props stand (owner 02/01/2027).
  for (const spot of [[16, 1.5], [12, 0.5], [19, 1]]) assert.equal(evaluateDecorSpot(...spot, base).ok, true, String(spot));
  assert.deepEqual(seasonalZones(scene), []);
  const noel = {...base, dynamicObstacles: seasonalZones(scene, {eve: true, fest: {snowman: true}})};
  assert.equal(evaluateDecorSpot(19, 1, noel).obstacle?.id, 'zone:snowman');
  const hearthHit = evaluateDecorSpot(16, 1.5, noel);
  assert.equal(hearthHit.ok, false);
  assert.equal(hearthHit.obstacle?.id, 'zone:hearth');
  assert.deepEqual(hearthHit.obstacle?.rect, HEARTH_GROUND);

  const feastHit = evaluateDecorSpot(12, 0.5, noel);
  assert.equal(feastHit.ok, false);
  assert.equal(feastHit.obstacle?.id, 'zone:feast');
  assert.deepEqual(feastHit.obstacle?.rect, FEAST_GROUND);

  const dyn = [{id: 'works:5:6', layer: 4, kind: 'works', label: 'Công trình chung', reason: 'Đang có Công trình chung ở đây.', rect: {c0: 5.5, c1: 7.5, r0: 6.5, r1: 8.5}}];
  const worksHit = evaluateDecorSpot(6, 7.5, {...base, dynamicObstacles: dyn});
  assert.equal(worksHit.ok, false);
  assert.equal(worksHit.obstacle?.id, 'works:5:6');
  assert.match(worksHit.reason, /Công trình chung/);
});

test('blockingDecorOnGround catches BOTH bought decorations and moved defaults on a building footprint', () => {
  const plot1 = {c0: 1.5, c1: 4.5, r0: 2.5, r1: 5.5};
  const decorations = {
    owned: ['decor_cauldron'],
    placements: ['decor_cauldron', null, null, null, null, null],
    positions: {decor_cauldron: [2.5, 3.5]},
    defaultPositions: {'keepsake:puffskein': [3.5, 4.5]},
  };
  const blockers = blockingDecorOnGround(plot1, decorations, {state: {built: []}});
  assert.deepEqual(blockers.map(b => [b.id, b.isDefault]), [['decor_cauldron', false], ['keepsake:puffskein', true]]);
});

test('auditGardenOverlaps + planOverlapResolution resolve update-introduced overlaps with zero remaining clashes', () => {
  const state = {plots: Array(3).fill({}), built: [], decorations: ['decoration-7'], keepsakes: {puffskein: 1}};
  // Simulate an older save where items sit on a newly reserved Hearth zone, Vườn Bí Rợ arch, and a plot.
  const decorations = {
    owned: ['decor_cauldron', 'decor_pumpkin_lantern'],
    placements: ['decor_cauldron', 'decor_pumpkin_lantern', null, null, null, null],
    positions: {decor_cauldron: [16, 1.5], decor_pumpkin_lantern: [3, 4]},
    rotations: {},
    defaultPositions: {'keepsake:puffskein': [12, 0.5]},
  };
  const dynamicObstacles = seasonalZones(scene, {eve: true});
  const conflicts = auditGardenOverlaps({map: scene, stage, state, decorations, dynamicObstacles});
  assert.equal(conflicts.length, 3);
  const moves = planOverlapResolution({conflicts, map: scene, stage, state, decorations, mode: 'relocate', dynamicObstacles});
  assert.equal(moves.length, 3);
  assert.ok(moves.every(m => Array.isArray(m.to)), 'all three items should relocate to free cells');

  // Apply planned moves and verify ZERO remaining overlaps!
  const after = structuredClone(decorations);
  for (const m of moves) {
    if (m.isDefault) after.defaultPositions[m.itemId] = [...m.to];
    else { after.positions[m.itemId] = [...m.to]; after.rotations[m.itemId] = m.facing; }
  }
  assert.deepEqual(auditGardenOverlaps({map: scene, stage, state, decorations: after, dynamicObstacles}), []);
});

test('worksSpots never draws over blocked ground and festivalObjects respects blockedRects', () => {
  assert.deepEqual(worksSpots(3, () => 'busy'), []);
  const iso = (c, r) => [(c - r) * 32, (c + r) * 16];
  const blocked = [{c0: 8, c1: 10, r0: 1, r1: 3}, {c0: -4, c1: -2, r0: 1, r1: 6}];
  const objs = festivalObjects({
    eventMode: 'event_yule',
    stage,
    map: scene,
    iso,
    decorAssets: new Map([['decor_floating_candles', {id: 'decor_floating_candles', width: 32, height: 32, pivotX: 16, pivotY: 30}]]),
    blockedRects: blocked,
  });
  assert.ok(!objs.some(o => o.hero), 'hero must skip blocked rects rather than overlapping them');
});

test('openGardenLayout wires previewLayout and onMoveBuilding to showVisualLayoutModal', () => {
  const src = fs.readFileSync(new URL('./garden-layout-ui.mjs', import.meta.url), 'utf8');
  assert.match(src, /previewLayout\s*:\s*preview/);
  assert.match(src, /onMoveBuilding\s*:/);
});

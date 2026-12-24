// «Bày gọn» (Đại tu Đợt 4): the plan leaves nothing standing on a field, moves only what is in the way, and undoes exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import scene from './scene-data.json' with {type: 'json'};
import motion from './motion-data.json' with {type: 'json'};
globalThis.FARM_SCENE = structuredClone(scene);
globalThis.FARM_MOTION = motion;
const {fullState} = await import('./audit-overlaps.mjs');
const {mapLayoutToScene} = await import('./scene-renderer.mjs');
const {EXTENSION_PENS} = await import('./garden-grid.mjs');
const {GARDEN_MAPS, sceneOnMap} = await import('./garden-maps.mjs');
const {gardenStage} = await import('./garden-growth.mjs');
const {defaultDecorFootprint} = await import('./default-decor.mjs');
const {defaultDecorHome} = await import('./decor-placement-ui.mjs');
const {STORE_CATALOG} = await import('./garden-store-catalog.mjs');
const {auditGardenOverlaps, evaluateDecorSpot, findNearestFreeSpot} = await import('./garden-spatial-registry.mjs');
const {planRestore, planTidy, restoredDecorations, withMoves} = await import('./garden-tidy.mjs');

const same = Array.from({length: 18}, (_, i) => i);
const setOut = (state, map) => {
  const id = map ?? 'classic', layout = {plots: same, pens: [0, 1, 2, 3, 4, 5], ...(map && {map})}, on = sceneOnMap(scene, id);
  const drawn = {...scene, objects: on.objects, ...mapLayoutToScene(on, layout), layoutMap: map};
  drawn.pens = [...drawn.pens, ...sceneOnMap({pens: EXTENSION_PENS}, id).pens];
  const next = {...state, layout};
  return {scene: drawn, stage: gardenStage(next, drawn), state: next};
};
/** A garden of this level with `n` bought pieces standing on free ground of the old map. */
function garden(level, n, seed) {
  let s = seed; const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const old = setOut(fullState(level)), shop = STORE_CATALOG.filter(i => i.kind === 'decoration').map(i => i.id);
  const decorations = {owned: [], placements: [], positions: {}, rotations: {}, defaultPositions: {}, hiddenDefaults: []};
  for (let i = 0; i < n; i++) {
    const id = shop.splice(Math.floor(rand() * shop.length), 1)[0];
    decorations.owned.push(id);
    const spot = findNearestFreeSpot({anchor: [rand() * old.stage.right, rand() * old.stage.bottom], map: old.scene, stage: old.stage, state: old.state, decorations, itemId: id});
    if (spot) { decorations.placements.push(id); decorations.positions[id] = spot.at; decorations.rotations[id] = spot.facing; }
  }
  return {old, decorations, next: setOut(old.state, 'l')};
}

for (const [level, n] of [[12, 6], [60, 20], [500, 60]]) test(`level ${level}, ${n} bought pieces: tidy leaves no overlap, moves only what is in the way, restore is exact`, () => {
  const {old, decorations, next} = garden(level, n, level + 7);
  const before = structuredClone(decorations), plan = planTidy({...next, decorations}), after = withMoves(decorations, plan.moves);
  assert.deepEqual(decorations, before, 'planning changes nothing');
  assert.deepEqual(auditGardenOverlaps({map: next.scene, stage: next.stage, state: next.state, decorations: after}), []);
  const hidden = new Set(after.hiddenDefaults);
  for (const id of next.state.decorations.filter(d => !hidden.has(d) && !after.defaultPositions[d])) {
    const at = defaultDecorHome(id, next.scene, next.stage, {}, next.state.built);
    const spot = evaluateDecorSpot(at[0], at[1], {map: next.scene, stage: next.stage, state: next.state, decorations: after, itemId: id, footprint: defaultDecorFootprint(id)});
    assert.ok(spot.ok, `${id}: ${spot.reason}`);
  }
  // A piece the plan moves really was in the way.
  const moved = new Set(plan.moves.map(m => m.itemId)), wrong = auditGardenOverlaps({map: next.scene, stage: next.stage, state: next.state, decorations}).map(c => c.id);
  for (const id of moved) if (!id.startsWith('decoration-') && !id.startsWith('keepsake:') && id !== 'scene:pond') assert.ok(wrong.includes(id), id);
  assert.equal(plan.relocated + plan.stashed, plan.moves.length);

  const backup = {layout: old.state.layout, built: [...old.state.built, ...old.state.plots.map((_, i) => `plot_${i + 1}`)], decorations: before,
    defaults: [...old.state.decorations, ...Object.keys(old.state.keepsakes).map(k => `keepsake:${k}`), 'scene:pond']};
  const back = planRestore({...old, decorations: after, backup});
  assert.deepEqual(back.moves, []);
  for (const key of ['placements', 'positions', 'defaultPositions', 'hiddenDefaults']) assert.deepEqual(back.decorations[key], before[key], key);
});

test('a piece put out after tidying keeps its spot on the way back, or finds the nearest free one', () => {
  const {old, decorations, next} = garden(60, 0, 3), backup = {layout: old.state.layout, built: [...old.state.built, 'plot_1', 'plot_2', 'plot_3', 'plot_5'], defaults: [...old.state.decorations, ...Object.keys(old.state.keepsakes).map(k => `keepsake:${k}`), 'scene:pond'], decorations};
  const [c, r] = GARDEN_MAPS.classic.plots[4]; // Thửa 5 of the old map: open lawn on «Chữ L»
  const later = {...decorations, owned: ['decor_cauldron'], placements: ['decor_cauldron'], positions: {decor_cauldron: [c + 1, r + 1]}};
  assert.equal(restoredDecorations({state: next.state, decorations: later, backup}).later[0], 'decor_cauldron');
  const back = planRestore({...old, decorations: later, backup});
  assert.equal(back.relocated, 1);
  assert.deepEqual(auditGardenOverlaps({map: old.scene, stage: old.stage, state: old.state, decorations: withMoves(back.decorations, back.moves)}), []);
});

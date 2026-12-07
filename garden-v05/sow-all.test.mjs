import test from 'node:test';
import assert from 'node:assert/strict';
import { planPlantAllClient, countOpenGardenPlots, SOW_ALL_LEVEL } from './garden-sow-all-ui.mjs?v=27.1.10';
import { passTimeLeft } from './premium-products.mjs?v=27.1.10';

function emptyState(plotCount = 18) {
 return {
  level: 250,
  plots: Array.from({ length: plotCount }, (_, i) => ({
   id: `plot_${i + 1}`,
   slots: Array(9).fill(null),
   cooldowns: Array(9).fill(0),
   patterns: [],
  })),
 };
}

test('planPlantAllClient splits 1, 3, and 4 crops evenly across 18 plots', () => {
 assert.equal(SOW_ALL_LEVEL, 250);
 const s1 = emptyState(18);
 const p1 = planPlantAllClient({ state: s1, speciesList: ['pumpkin'] });
 assert.equal(p1.openPlots, 18);
 assert.equal(p1.plannedCells, 162);
 assert.equal(p1.bySpecies.get('pumpkin').plots.size, 18);

 const p3 = planPlantAllClient({ state: emptyState(18), speciesList: ['pumpkin', 'daisy', 'carrot'] });
 assert.deepEqual(
  ['pumpkin', 'daisy', 'carrot'].map(sp => [p3.bySpecies.get(sp).plots.size, p3.bySpecies.get(sp).cells]),
  [[6, 54], [6, 54], [6, 54]],
 );

 const p4 = planPlantAllClient({ state: emptyState(18), speciesList: ['pumpkin', 'daisy', 'carrot', 'oats'] });
 assert.deepEqual(
  ['pumpkin', 'daisy', 'carrot', 'oats'].map(sp => [p4.bySpecies.get(sp).plots.size, p4.bySpecies.get(sp).cells]),
  [[5, 45], [5, 45], [4, 36], [4, 36]],
 );
});

test('planPlantAllClient splits across rows when K > openPlots and honors 3-species plot limit, stored plots, and shortages', () => {
 const state = emptyState(3);
 const pMany = planPlantAllClient({ state, speciesList: ['pumpkin', 'daisy', 'carrot', 'oats', 'lettuce'] });
 assert.equal(pMany.plannedCells, 27);
 const perPlot = new Map();
 for (const step of pMany.steps) {
  if (!perPlot.has(step.plotIndex)) perPlot.set(step.plotIndex, new Set());
  perPlot.get(step.plotIndex).add(step.species);
 }
 for (const kinds of perPlot.values()) assert.ok(kinds.size <= 3);

 const stored = countOpenGardenPlots(emptyState(4), ['plot_2']);
 assert.deepEqual(stored, { openPlots: 3, freeCells: 27 });

 const short = planPlantAllClient({
  state: emptyState(2),
  speciesList: ['pumpkin', 'daisy'],
  supplies: { water: 12, seeds: { pumpkin: 4, daisy: 20 } },
 });
 assert.equal(short.bySpecies.get('pumpkin').cells, 4);
 assert.equal(short.bySpecies.get('pumpkin').shortSeeds, 5);
 assert.deepEqual(short.shortSeedIds, ['pumpkin']);
 assert.equal(short.shortWater, 6); // ideal 18 water, have 12
});

test('passTimeLeft formats days, hours, and minutes cleanly', () => {
 const now = Date.UTC(2026, 10, 28, 6, 0, 0);
 assert.equal(passTimeLeft(now + 7 * 86_400_000 - 60_000, now), 'còn 6n 23g');
 assert.equal(passTimeLeft(now + 5 * 3_600_000 + 12 * 60_000, now), 'còn 5g 12p');
 assert.equal(passTimeLeft(now + 18 * 60_000, now), 'còn 18p');
 assert.equal(passTimeLeft(now - 1000, now), '');
});

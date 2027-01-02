// V27.2 tests: Noel chain world sprites, Snowman spatial protection, Snowball aim logic,
// Interactive Toy Decor, Herd Call Whistle, 31/12 House Fireworks & audio patterns.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {GARDEN_STAGES, stageContains} from './garden-growth.mjs';
import {SNOWMAN_GROUND, RESERVED_ZONES, decorSpotProblem} from './decor-placement-ui.mjs';
import {seasonalZones} from './garden-spatial-registry.mjs';
import {hearthObjects, xmasNudge} from './garden-xmas.mjs';
import {
  SNOWMAN_SPOT, SNOWDRIFT_SPOTS, SANTA_GNOME_SPOT,
  drawSnowmanSprite, drawSnowdriftSprite, drawSantaGnomeSprite,
  festWorldObjects, snowballAimPosition, isSnowballBullseye,
} from './garden-xmas-fest-ui.mjs';
import {
  decorToyReaction, triggerDecorToy, triggerHerdCall,
  spawnSnowBurst, spawnConfettiBurst, spawnTapFirework,
  drawToyEffects, activeToyBurstCount, clearToyBursts,
} from './garden-toys.mjs';
import {SOUND_PATTERNS} from './garden-audio.mjs';

const iso = (c, r) => [(c - r) * 32, (c + r) * 16];

function mockCtx() {
  const ops = [];
  return {
    ops,
    fillStyle: '',
    strokeStyle: '',
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    save() { ops.push('save'); },
    restore() { ops.push('restore'); },
    fillRect(...a) { ops.push(['fillRect', ...a]); },
    fillText(...a) { ops.push(['fillText', ...a]); },
  };
}

test('Snowman zone [19, 1] is registered in RESERVED_ZONES and blocks decoration placement while he stands', () => {
  assert.ok(RESERVED_ZONES.some((z) => z.id === 'zone:snowman'));
  assert.deepEqual(SNOWMAN_GROUND, {c0: 18.5, c1: 19.5, r0: 0.5, r1: 1.5});
  const map = JSON.parse(fs.readFileSync(new URL('./scene-data.json', import.meta.url), 'utf8'));
  const reason = decorSpotProblem(19, 1, {
    map, stage: GARDEN_STAGES.at(-1), state: {decorations: []}, decorations: {}, itemId: 'decor_cauldron', dynamicObstacles: seasonalZones(map, {fest: {snowman: true}}),
  });
  assert.equal(reason, 'Chỗ này là Người Tuyết Giáng sinh.');
  for (const spot of [SNOWMAN_SPOT, ...SNOWDRIFT_SPOTS, SANTA_GNOME_SPOT]) {
    assert.ok(stageContains(GARDEN_STAGES[0], ...spot), `spot ${spot} must sit inside Stage 1`);
  }
});

test('festWorldObjects & hearthObjects add Snowman, 3 Snowdrifts, Santa Gnome only when fest/visitSnowman present', () => {
  // Legacy call without fest leaves elves with only xmas-hearth.
  const legacyElves = [];
  hearthObjects(iso, {hearth: true, chapter: null, egg: null}, legacyElves);
  assert.deepEqual(legacyElves.map((e) => e.id), ['xmas-hearth']);

  // Own garden with fest adds snowman + 3 drifts + santaGnome.
  const festElves = [];
  const festView = {
    hearth: true,
    chapter: null,
    egg: null,
    fest: {
      snowman: {stage: 4, pats: 9, house: 'ravenclaw', pattedToday: false},
      drifts: {today: 0, cap: 3, remainingSlots: [0, 1, 2]},
      santaGnome: {open: true, caughtToday: false},
    },
  };
  hearthObjects(iso, festView, festElves, {clock: 500});
  assert.deepEqual(festElves.map((e) => e.id), [
    'xmas-hearth', 'xmas-snowman', 'xmas-drift-0', 'xmas-drift-1', 'xmas-drift-2', 'xmas-santa-gnome',
  ]);
  // Every custom entity draws cleanly onto a 2D canvas without throwing.
  const ctx = mockCtx();
  for (const e of festElves) if (e.draw) e.draw(ctx);
  assert.ok(ctx.ops.length > 20);

  // Friend visit shows friend's Snowman without own drifts/gnome.
  const visitElves = [];
  festWorldObjects(iso, {hearth: true}, visitElves, {visitSnowman: {stage: 3, pats: 5, house: 'slytherin'}});
  assert.deepEqual(visitElves.map((e) => e.id), ['xmas-snowman']);

  // All 5 Snowman stages + 4 Houses render cleanly.
  for (const stage of [1, 2, 3, 4, 5]) {
    for (const house of ['gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff']) {
      const c = mockCtx();
      drawSnowmanSprite(c, 32, 64, {stage, house, clock: 1000});
      assert.ok(c.ops.length > 4);
    }
  }
  drawSnowdriftSprite(mockCtx(), 20, 20, 1, 500);
  drawSantaGnomeSprite(mockCtx(), 20, 20, 500);
});

test('Snowball aiming mini-game math sweeps [0, 1] and detects bullseye sweet spot [0.38, 0.62]', () => {
  assert.equal(snowballAimPosition(0, 1500), 0);
  assert.equal(snowballAimPosition(375, 1500), 0.5);
  assert.equal(snowballAimPosition(750, 1500), 1);
  assert.equal(snowballAimPosition(1125, 1500), 0.5);
  assert.equal(isSnowballBullseye(0.5), true);
  assert.equal(isSnowballBullseye(0.38), true);
  assert.equal(isSnowballBullseye(0.62), true);
  assert.equal(isSnowballBullseye(0.2), false);
  assert.equal(isSnowballBullseye(0.85), false);
});

test('xmasNudge falls back to V27.2 Noel activities without breaking legacy priority', () => {
  const base = {letters: {ready: false}, chapter: null, egg: {hatched: true}};
  assert.match(xmasNudge({...base, fest: {santaGnome: {open: true, caughtToday: false}}}), /Ma Lùm/);
  assert.match(xmasNudge({...base, fest: {wishes: {open: true, todayDone: false, picked: [], total: 5}}}), /Điều Ước 2027/);
  assert.match(xmasNudge({...base, fest: {snowman: {pattedToday: false}}}), /Người Tuyết/);
  assert.match(xmasNudge({...base, fest: {drifts: {today: 1, cap: 3}}}), /2 đống tuyết/);
});

test('garden-toys: Interactive Toy Decor, Herd Call Whistle, Fireworks & Web Audio patterns', () => {
  clearToyBursts();
  assert.equal(decorToyReaction('decor_cauldron', 'Vạc thuốc').sound, 'bubble');
  assert.equal(decorToyReaction('mandrake_pot', 'Chậu Nhân sâm').glyph, 'Ééé!');
  assert.equal(decorToyReaction('decor_pumpkin_lantern', 'Đèn bí ngô').sound, 'buy');
  assert.equal(decorToyReaction('xmas_bell', 'Chuông Noel').sound, 'snow');

  triggerDecorToy('decor_cauldron', [100, 100], 'Vạc thuốc', 1000);
  const herd = triggerHerdCall({
    creatures: [{species: 'niffler', xy: [120, 140], affinityLevel: 8}, {species: 'bowtruckle', xy: [180, 160], affinityLevel: 2}],
    elves: [{id: 'dobby', xy: [200, 120]}],
  }, 1000);
  assert.deepEqual(herd, {creatures: 2, elves: 1});
  spawnSnowBurst([80, 80], 1000);
  spawnConfettiBurst([90, 90], 1000);
  spawnTapFirework([150, 150], 'gryffindor', 1000);
  assert.equal(activeToyBurstCount(), 7);

  const ctx = mockCtx();
  drawToyEffects(ctx, 1300);
  assert.ok(ctx.ops.length > 20);
  // After duration expires, all bursts prune to 0.
  drawToyEffects(ctx, 5000);
  assert.equal(activeToyBurstCount(), 0);

  for (const key of ['whistle', 'cracker', 'snow', 'bubble']) {
    assert.ok(Array.isArray(SOUND_PATTERNS[key]) && SOUND_PATTERNS[key].length >= 3, `missing audio pattern ${key}`);
  }
});

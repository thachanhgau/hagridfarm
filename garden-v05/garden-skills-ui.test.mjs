// Season 2 skill UI (garden-skills-ui.mjs, garden-skills-card.mjs): targets, marks, receipt lines and passive diffs read the server views only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {skillOf, isReady, skillTargets, sceneMarks, passiveRuns} from './garden-skills-ui.mjs';
import {SKILL_ORDER, todoLines, skillText} from './garden-skills-card.mjs';
import {CREATURE} from './progression-engine.mjs';

const H = 3_600_000, now = 100 * H;
const crop = (plantedAt, growMs = H) => ({type: 'crop', species: 'pumpkin', plantedAt, growMs});
const skill = (species, more = {}) => ({species, name: species, passive: false, rank: 1, cap: 1, left: 1, blocked: null, ...more});
const snap = (more = {}) => ({
  garden: {progression: {offsetMs: 0, level: 140, plots: [{slots: [crop(now - 2 * H)]}, {slots: [crop(now - 10 * 60_000)]}, {slots: [null, null]}],
    creatures: [{species: 'puffskein'}, {species: 'kneazle', meal: {readyAt: now - 1}}, {species: 'grindylow'}]}},
  duty: {on: true, since: 0, dead: [{plot: 1, slot: 0}], gnomes: [{plot: 2}], sick: [{species: 'puffskein'}], fled: [{species: 'thestral'}], clocks: {sick: {species: 'kneazle', at: now + H}}},
  soil: [null, {tired: 0.75}, {tired: 1}],
  skills: {dayKey: '2026-11-13', creatures: [skill('puffskein'), skill('kneazle', {passive: true, cap: 0, left: 0, rank: 2}), skill('hippogriff', {left: 0, cap: 2})]},
  ...more,
});

test('the atlas holds every species once, in the brief order', () => {
  assert.equal(SKILL_ORDER.length, 18);
  assert.equal(new Set(SKILL_ORDER).size, 18);
  for (const sp of SKILL_ORDER) assert.ok(CREATURE[sp], sp);
});

test('targets follow the server checks: ripe, growing, empty, dead or ma lùm, tired, sick', () => {
  const s = snap();
  assert.deepEqual(skillTargets('puffskein', s, now), [0]);
  for (const id of ['bowtruckle', 'mooncalf', 'knarl']) assert.equal(skillTargets(id, s, now), null); // the whole garden
  assert.deepEqual(skillTargets('bowtruckle', snap({garden: {progression: {...s.garden.progression, plots: []}}}), now), []);
  assert.equal(skillTargets('niffler', s, now).length, s.garden.progression.plots.filter(Boolean).length);
  assert.deepEqual(skillTargets('dragon', s, now), [1, 2]);
  assert.deepEqual(skillTargets('knarl', snap({soil: [null, {tired: 1, seeds: {}}]}), now), []);
  assert.equal(skillTargets('knarl', snap({soil: [null, {tired: 1, seeds: {beet: 0.75}}]}), now), null); // tired at the next harvest
  assert.deepEqual(skillTargets('unicorn', s, now), ['puffskein']);
  assert.deepEqual(skillTargets('unicorn', snap({duty: {on: false}}), now), ['puffskein', 'kneazle']); // pond ones live apart
  assert.equal(skillTargets('hippogriff', s, now), null);
});

test('a fled creature shows as blocked; ready needs an active skill with a charge', () => {
  const s = snap();
  assert.equal(skillOf(s, 'thestral').blocked, 'fled');
  assert.equal(isReady(skillOf(s, 'puffskein')), true);
  assert.equal(isReady(skillOf(s, 'hippogriff')), false);
  assert.equal(isReady(skillOf(s, 'kneazle')), false);
});

test('marks: a star on a ready skill with a target, Kneazle meal-done and sick-soon, wilting plots', () => {
  const s = snap(), wilting = snap();
  wilting.garden.progression.plots[0].slots[0] = crop(now - 23 * H); // ripe 22 h ago: wilts in 2 h
  const m = sceneMarks(wilting, now);
  assert.deepEqual(m.pens.get('puffskein'), ['star']);
  assert.deepEqual(m.pens.get('kneazle'), ['feed', 'heart_empty']);
  assert.deepEqual([...m.plots.keys()], [0]);
  assert.equal(sceneMarks(s, now).plots.size, 0);
  assert.deepEqual(todoLines(wilting, now), ['Thửa 1 sắp héo', `${CREATURE.kneazle.label} xong bữa`, `${CREATURE.kneazle.label} sắp ốm`]);
  const sleepy = snap({skills: {...s.skills, creatures: s.skills.creatures.map(c => c.species === 'kneazle' ? {...c, blocked: 'sad'} : c)}});
  assert.equal(sceneMarks(sleepy, now).pens.get('kneazle'), undefined);
});

test('receipt and passive lines', () => {
  assert.match(skillText({species: 'hippogriff', water: 10, left: 1}), /\+10 Nước · còn 1 lượt hôm nay\.$/);
  assert.match(skillText({species: 'mooncalf', plots: 2, crops: 18, cutMs: 1_800_000, left: 0}), /giúp 2 thửa: 18 cây chín sớm tới 30 phút/);
  assert.match(skillText({species: 'bowtruckle', plots: 1, crops: 1, cutMs: 9_000_000, left: 0}), /chín sớm tới 2 giờ 30 phút/);
  assert.match(skillText({species: 'knarl', healedPlots: 4, water: 20, left: 0}), /xới 4 thửa: đất hết mệt, \+20 Nước/);
  assert.match(skillText({species: 'fwooper', cheered: ['a', 'b'], gain: 12, lifted: ['a'], capped: [], left: 0}), /2 bé thêm 12 tâm trạng \(1 bé buồn thêm 24\)/);
  assert.match(skillText({species: 'dragon', plotIndex: 0, gnome: true, left: 1}), /ma lùm chạy mất/);
  assert.match(skillText({species: 'merfolk', lots: 2, cells: 5, cleaned: true, items: {fish: 6, silver_kelp: 5}, fed: ['puffskein'], left: 0}), /hát: vớt 2 ô cá chép, gặt 5 ô Ruộng nước, \+11 vào kho, hồ trong lại, 1 bé xong bữa · còn 0 lượt/);
  assert.match(skillText({species: 'fairy', crops: 12, trees: 3, soil: 2, left: 1}), /bụi tiên: 12 cây chín ngay, 3 cây ăn quả chín, 2 thửa hồi sức · còn 1 lượt/);
  const day = creatures => ({skills: {dayKey: 'd', creatures}});
  const before = day([skill('crup', {passive: true, left: 3}), skill('kappa', {passive: true})]);
  assert.deepEqual(passiveRuns(before, day([skill('crup', {passive: true, left: 2}), skill('kappa', {passive: true})])).map(r => r[0]), ['crup']);
  assert.deepEqual(passiveRuns({skills: {...before.skills, dayKey: 'old'}}, day([skill('crup', {passive: true, left: 0})])), []);
});

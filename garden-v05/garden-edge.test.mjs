// Garden expansion phase 3 (docs/garden-expansion-plan.md §11): the orchard dock helpers, Hagrid's three requests
// text and the sapling store wiring, from the server's snapshot.orchard / snapshot.edge.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DB} from './balance-data.mjs';
import {edgeProgress, edgeStepText, treeTiles, ripeCount, saplingChoices, harvestText, harvestSummaryText, canBrewAny, SAPLINGS, pitInfo, defaultPit} from './garden-orchard-ui.mjs';
import {shakePos, shakeBand, brewResultText} from './garden-orchard-modals.mjs';
import {itemDisplayName, levelName} from './ui-utils.mjs';

test('the Vườn cây button leads to Hagrid\'s next request from the unlock level until the orchard stands', () => {
 assert.equal(edgeProgress({step: 0, unlockLevel: 260}, 259), null);
 assert.deepEqual(edgeProgress({step: 0, unlockLevel: 260}, 260), {next: 'edge_1', text: '0/3'});
 assert.deepEqual(edgeProgress({step: 2, unlockLevel: 260}, 300), {next: 'edge_3', text: '2/3'});
 assert.equal(edgeProgress({step: 3, unlockLevel: 260}, 300), null);
 assert.equal(edgeProgress(undefined, 300), null);
});

test('levels read as the HUD counts them', () => {
 assert.equal(levelName(100), 'Cấp 100');
 assert.equal(levelName(260), 'Tận Sức 160');
});

const NOW = 1_000_000;
const orchard = {trees: [null, {kind: 'apple', readyAt: NOW + 5000, ripe: false}, {kind: 'pear', readyAt: NOW - 1, ripe: false}, {kind: 'plum', readyAt: NOW + 9, ripe: true}, null, null],
 saplings: {apple: 0, pear: 2, plum: 0}};

test('the three edge steps read «Việc bác Hagrid nhờ» step N/3 at 0 Galleons', () => {
 const edge = DB.expansions.filter(e => e.kind === 'edge');
 assert.equal(edge.length, 3);
 assert.deepEqual(edge.map((e, i) => edgeStepText(i + 1, edge.length, e.galleons)),
  ['Việc bác Hagrid nhờ · bước 1/3 · 0 Galleons', 'Việc bác Hagrid nhờ · bước 2/3 · 0 Galleons', 'Việc bác Hagrid nhờ · bước 3/3 · 0 Galleons']);
});

test('pits are empty, growing or ripe by readyAt or the server ripe flag', () => {
 assert.deepEqual(treeTiles(orchard, NOW).map(t => t.state), ['empty', 'growing', 'ripe', 'ripe', 'empty', 'empty']);
 assert.equal(ripeCount(orchard, NOW), 2);
 assert.deepEqual(treeTiles(null, NOW), []);
 assert.equal(ripeCount(null, NOW), 0);
});

test('the orchard header reads a pit: state, clock, one harvest, same kind, and «Hái» ripe count / next ripe time', () => {
 const o = {...orchard, fruitPerTree: 4, treeMs: 72 * 3600000, trees: [...orchard.trees.slice(0, 4), {kind: 'apple', readyAt: NOW + 900, ripe: false}, null]};
 assert.deepEqual(pitInfo(o, 1, NOW), {index: 1, state: 'growing', kind: 'apple', readyAt: NOW + 5000, perHarvest: 4, treeMs: 72 * 3600000, sameKind: 2, ripeTotal: 2, nextRipeAt: NOW + 900});
 assert.equal(pitInfo(o, 0, NOW).state, 'empty');
 assert.equal(pitInfo(o, 0, NOW).sameKind, 0);
 assert.equal(pitInfo(o, 9, NOW), null);
 assert.equal(pitInfo({trees: [{kind: 'pear', readyAt: NOW - 1}]}, 0, NOW).nextRipeAt, null);
 assert.equal(defaultPit(treeTiles(o, NOW)), 2, 'first ripe tree');
 assert.equal(defaultPit(treeTiles({trees: [null, {kind: 'pear', readyAt: NOW + 1}]}, NOW)), 1, 'else first tree');
 assert.equal(defaultPit(treeTiles({trees: [null, null]}, NOW)), 0, 'else pit 0');
});

test('the sapling picker falls to a kind in stock and labels read Táo / Lê / Mận', () => {
 assert.equal(saplingChoices(orchard, 'apple').selected, 'pear');
 assert.equal(saplingChoices(orchard, 'pear').selected, 'pear');
 assert.deepEqual(saplingChoices(orchard, 'apple').choices.map(c => [c.label, c.count]), [['Táo', 0], ['Lê', 2], ['Mận', 0]]);
 assert.equal(saplingChoices({saplings: {}}, 'plum').selected, 'plum');
 assert.deepEqual(Object.values(SAPLINGS).map(s => s.label), ['Táo', 'Lê', 'Mận']);
 assert.equal(harvestText({apple: 4, plum: 4, pear: 0}), 'Táo ×4 · Mận ×4');
 assert.equal(itemDisplayName('sapling_pear'), 'Cây lê non');
});

test('the store has the «Cây non» tab and the edge icon fallback exists', () => {
 const store = fs.readFileSync(new URL('./garden-store-catalog.mjs', import.meta.url), 'utf8');
 assert.match(store, /"sapling_apple"/);
 const storeUi = fs.readFileSync(new URL('./garden-store-ui.mjs', import.meta.url), 'utf8');
 assert.match(storeUi, /\["sapling","Cây non"\]/);
 assert.match(storeUi, /item\.kind==="sapling"/);
 assert.match(fs.readFileSync(new URL('./ui-utils.mjs', import.meta.url), 'utf8'), /\^edge_\(\\d\+\)\$/);
});

test('orchard overhaul UI helpers: golden harvest summary, brew readiness, and shake rhythm bands', () => {
 const txt = harvestSummaryText({items: {apple: 16}, golden: [{spot: 0, kind: 'apple', bonus: 8}], boost: 1, xp: 720, tieredUp: [{spot: 0, kind: 'apple', tier: 4, label: 'Cổ thụ'}]});
 assert.match(txt, /Táo ×16/);
 assert.match(txt, /Trái Hoàng Kim/);
 assert.match(txt, /Cổ thụ/);
 const o = {brews: [{id: 'apple_cider', cost: {apple: 4}, cap: 2, used: 0}]};
 assert.equal(canBrewAny(o, {apple: 4}), true);
 assert.equal(canBrewAny(o, {apple: 3}), false);
 assert.equal(canBrewAny({brews: [{id: 'apple_cider', cost: {apple: 4}, cap: 2, used: 2}]}, {apple: 9}), false);
 const tok = {periodMs: 1000, zone: [0.35, 0.65], sweet: [0.45, 0.55]};
 assert.equal(shakePos(tok, 250), 0.5);
 assert.equal(shakeBand(tok, 0.5), 'sweet');
 assert.equal(shakeBand(tok, 0.4), 'zone');
 assert.equal(shakeBand(tok, 0.1), 'miss');
 assert.match(brewResultText({label: 'Rượu Táo Ấm', cheered: 5, cured: 'unicorn'}), /Rượu Táo Ấm/);
});

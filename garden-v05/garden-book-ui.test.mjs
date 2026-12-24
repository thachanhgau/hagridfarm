// «Sổ Việc Rừng Cấm» and «Nhà kính số ba»: the pure parts. The server rules live in HPVNN functions/test/garden-book.test.js and
// garden-greenhouse.test.js; the pages run against the real handlers in HPVNN scripts/garden/book-ui-qa.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bookReady, bookReceiptText, chapterLetter, chaptersToRead, sceneLetter} from './garden-book-ui.mjs';
import {bedStart, cellAt, greenhouseReady, greenhouseReceiptText, hitRoom, missingSeeds, windowOf} from './garden-greenhouse-ui.mjs';
import {planState} from './greenhouse-rules.mjs';
import {BOOK_ART, BOOK_ICONS, GREENHOUSE_ROOMS} from './book-art.mjs';
import {TRAITS, happyCells, isBest} from './greenhouse-rules.mjs';
import {slotArt, slotLabel} from './garden-shelf.mjs';
import {plantStage, plantStrip} from './greenhouse-plants.mjs';

const CROPS = [['a', 'cling'], ['b', 'hop'], ['c', 'bite'], ['d', 'wail'], ['e', 'shy']].map(([id, trait]) => ({id, trait, label: id.toUpperCase(), hours: 12}));

test('the badge lights for a task to hand in or a gold page, never for an idle book', () => {
 const view = (ready, gold) => ({chapter: {tasks: [{ready}], gold: {ready: gold}}});
 assert.equal(bookReady(null), false);
 assert.equal(bookReady({opensAt: 500}), false);
 assert.equal(bookReady({chapter: null}), false);
 assert.equal(bookReady(view(false, false)), false);
 assert.equal(bookReady(view(true, false)), true);
 assert.equal(bookReady(view(false, true)), true);
});

test('finished chapters can be read again, in order', () => {
 assert.deepEqual(chaptersToRead({id: 2, done: 9}), []);
 assert.deepEqual(chaptersToRead({id: 2, done: 27}), ['2.1', '2.2']);
 assert.deepEqual(chaptersToRead({id: 1, done: 50}), ['1.1', '1.2', '1.3', '1.4', '1.5']);
});

test('letters: the parchment draws the greeting and the name; a finished book leaves its keepsake', () => {
 assert.deepEqual(chapterLetter({letter: 'Con thân mến! Chuyện là vầy. — Hagrid'}).letter.paragraphs, ['Chuyện là vầy.']);
 assert.equal(sceneLetter({scene: 'Hết.'}).letter.keepsake, undefined);
 const end = sceneLetter({scene: 'Hết.', book: {id: 1, keepsake: {name: 'Mũ', note: 'Ấm.'}}}).letter;
 assert.deepEqual([end.paragraphs, end.keepsake.label], [['Hết.', 'Ấm.'], 'Mũ']);
 assert.match(end.keepsake.src, /book-keepsakes\/1\./);
 assert.equal(bookReceiptText({op: 'gold', chapter: '1.1', reward: {label: '+1'}}), 'Xong chương 1.1: +1');
});

test('every picture of the book and the greenhouse is there, and the shelf shows a book keepsake', () => {
 for (const file of [...Object.values(BOOK_ART).map(art => art.file), ...Object.values(BOOK_ICONS), ...Object.values(GREENHOUSE_ROOMS)]) assert.ok(fs.existsSync(new URL(`./${file}`, import.meta.url)), file);
 for (const trait of Object.keys(TRAITS)) assert.ok(BOOK_ICONS[trait], trait);
 assert.deepEqual(slotArt({kind: "book", book: 3}), BOOK_ART[3]);
 assert.equal(slotLabel({kind: 'book', id: 'book:3', label: 'Quái Thư'}), 'Quái Thư');
});

test('all sixteen plants have a strip of five frames; growth moves through the first four', () => {
 for (const id of ['tentacula', 'bulb', 'geranium', 'daffodil', 'toadstool', 'asphodel', 'wormwood', 'snargaluff', 'mallowsweet', 'snapper', 'flutterby', 'gurdyroot', 'dirigible', 'sopophorous', 'hellebore', 'cabbage'].map(name => `gh_${name}`)) {
  const png = fs.readFileSync(new URL(`./${plantStrip(id)}`, import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [320, 64], id);
 }
 assert.deepEqual([-1, 0, 0.3, 0.34, 0.67, 0.99, 1, 2].map(plantStage), [0, 0, 0, 1, 2, 2, 3, 3]);
});

test('a tap finds the cell it lands on, in every bed, and nothing on the floor between them', () => {
 for (let bed = 0; bed < 6; bed++) {
  const [c, r] = bedStart(bed), win = windowOf(bed);
  for (let cell = 0; cell < 9; cell++) {
   const [x, y] = cellAt(c + cell % 3, r + Math.floor(cell / 3));
   for (const [dx, dy] of [[0, 0], [-28, 0], [28, 0], [0, -14], [0, 13]]) assert.deepEqual(hitRoom(x + dx, y + dy), {bed, cell});
   assert.ok(x - 32 >= win.x && x + 32 <= win.x + win.w && y - 52 >= win.y && y + 16 <= win.y + win.h, 'the plants fit the close-up');
  }
 }
 assert.equal(hitRoom(...cellAt(4, 2)), null);
 assert.equal(hitRoom(0, 0), null);
});

test('a layout: what is wrong first, then what is missing, then «Xuất sắc»', () => {
 const nine = (...ids) => Array.from({length: 9}, (_, i) => ids[i] ?? null);
 assert.equal(planState(nine(), CROPS).text, 'Chọn hạt rồi chạm vào ô đất');
 assert.match(planState(nine('a'), CROPS).text, /^A: cần 2 cây/);
 assert.match(planState(nine('b'), CROPS).text, /^Thêm 2 tính nết/);
 // Plan §3.2: Kêu Hiền Hiền / Cắn Quấn Nảy / Quấn Quấn trống.
 const best = nine('d', 'e', 'e', 'c', 'a', 'b', 'a', 'a');
 assert.deepEqual([planState(best, CROPS).best, planState(best, CROPS).text], [true, 'Xuất sắc']);
 assert.deepEqual(missingSeeds(best, {a: 1, e: 5}), {d: 1, c: 1, a: 2, b: 1});
 const two = CROPS.slice(0, 2), pair = nine('a', 'a', null, 'a', 'a', 'b');
 assert.equal(planState(pair, two).best, true, 'two traits are enough while only two are open');
 assert.equal(isBest(happyCells([]).concat(Array(9).fill(null)), ['cling']), false, 'an empty bed is not «Xuất sắc»');
});

test('a ripe bed is seen from its own time; receipts stay short', () => {
 assert.equal(greenhouseReady({beds: [null, {readyAt: 10}]}, 9), false);
 assert.equal(greenhouseReady({beds: [null, {readyAt: 10}]}, 10), true);
 assert.equal(greenhouseReceiptText({op: 'harvest', items: {a: 3}, xp: 645, fresh: ['a']}, {crops: CROPS}), 'Gặt 3 cây, +645 kinh nghiệm, 1 mẫu mới');
});

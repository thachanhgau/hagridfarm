// The reader's coin (owner 31/12/2026): with HPVN's window.hpvnCoin in Knuts every sum the garden prints is in Knuts; without it,
// or in the contest garden (its own gals), the figures stay as they are.
import test from 'node:test';
import assert from 'node:assert/strict';
import {el, say, purse, coinUnit} from './ui-utils.mjs?v=27.1.34';
import {shortPrice} from './bag-ui.mjs?v=27.1.34';
import {pixelIcon} from './pixel-icons.mjs?v=27.1.34';

const root = {classList: {contest: false, contains(name) { return name === 'contest-garden' && this.contest; }}};
globalThis.document = {
  documentElement: root,
  createElement: () => ({attrs: {}, kids: [], setAttribute(k, v) { this.attrs[k] = v; }, append(c) { this.kids.push(c); }}),
  createTextNode: text => text,
};
const knuts = {rate: () => 493, inCoin: text => text.replace(/(\d+) (?:Galleons?|G)(?![\p{L}\d])/gu, (_, n) => `${n * 493} K`)};

test('a member reads every sum in Knuts; staff and the contest garden keep theirs', () => {
  const read = () => [el('b', {text: 'Mua · 2 G', title: 'Mua 2 Galleons', 'data-price': '2 G'}, ['2 G']), purse(2), coinUnit(), shortPrice(5000), say('Thiếu 2 G')];
  const face = () => pixelIcon('coin').attrs.src, galleon = face();
  const plain = read();
  assert.deepEqual([plain[0].textContent, plain[0].attrs.title, ...plain.slice(1)], ['Mua · 2 G', 'Mua 2 Galleons', 2, 'G', '5.000', 'Thiếu 2 G']);

  globalThis.hpvnCoin = knuts;
  const [node, ...rest] = read();
  assert.deepEqual([node.textContent, node.attrs.title, node.attrs['data-price'], node.kids[0]], ['Mua · 986 K', 'Mua 986 K', '2 G', '986 K']);
  assert.deepEqual(rest.map(v => String(v).replace(/\s/g, ' ')), ['986', 'K', '2,5 Tr', 'Thiếu 986 K']);
  assert.equal(shortPrice(1), '493');
  assert.notEqual(face(), galleon, 'a member’s coin is the bronze Knut');

  root.classList.contest = true;
  assert.deepEqual([say('2 G'), purse(2), coinUnit(), face()], ['2 G', 2, 'G', galleon]);
});

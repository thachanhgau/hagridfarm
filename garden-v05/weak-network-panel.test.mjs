import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const source = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8');

// Phiếu #97: on a weak network the rooster goal and «Bậc trách nhiệm» did nothing when tapped.
test('a panel whose code did not load says so and offers a reload', () => {
  const part = source.slice(source.indexOf('function weakNet()'), source.indexOf('\n', source.indexOf("addEventListener('unhandledrejection'")));
  const said = []; let listen, reloads = 0;
  const need = new Function('addEventListener', 'message', 'location', `${part}\nreturn need;`)((type, run) => { listen = run; }, (text, refusal, action) => said.push(action), { reload: () => reloads++ });
  for (const text of ['Importing a module script failed.', 'Failed to fetch dynamically imported module: https://x/chunk-A.js', 'error loading dynamically imported module: https://x/chunk-A.js']) listen({ reason: new TypeError(text) });
  assert.equal(said.length, 3);
  said[0].run(); assert.equal(reloads, 1);
  listen({ reason: new Error('garden-busy') }); listen({ reason: undefined });
  assert.equal(said.length, 3, 'other failures keep their own message');
  const kit = {}; assert.equal(need(kit), kit); assert.equal(said.length, 3);
  assert.equal(need(null), null); assert.equal(said.length, 4);
});

test('no panel opener leaves in silence when its code is missing', () => {
  const openers = source.split('\n').filter(line => /^(?:async )?(?:function|const) (?:open[A-Z]\w*|guestTap)\b/.test(line));
  assert.ok(openers.length > 15);
  assert.deepEqual(openers.filter(line => /!load\w+Kit\(\)/.test(line)).map(line => line.slice(0, 60)), []);
});

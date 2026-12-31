import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

// Phiếu #97: the letter button and «Bậc trách nhiệm» did nothing after a failed import() on a weak network.
test('a panel whose code did not load says so and offers a reload', () => {
  const line = fs.readFileSync(new URL('./mobile-game.mjs', import.meta.url), 'utf8').split('\n').find(l => l.startsWith("addEventListener('unhandledrejection'"));
  const said = []; let listen, reloads = 0;
  new Function('addEventListener', 'message', 'location', line)((type, run) => { listen = run; }, (text, refusal, action) => said.push(action), { reload: () => reloads++ });
  for (const text of ['Importing a module script failed.', 'Failed to fetch dynamically imported module: https://x/chunk-A.js', 'error loading dynamically imported module: https://x/chunk-A.js']) listen({ reason: new TypeError(text) });
  assert.equal(said.length, 3);
  said[0].run(); assert.equal(reloads, 1);
  listen({ reason: new Error('garden-busy') }); listen({ reason: undefined });
  assert.equal(said.length, 3, 'other failures keep their own message');
});

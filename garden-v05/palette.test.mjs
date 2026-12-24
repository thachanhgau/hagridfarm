import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {PALETTE} from './palette.mjs';

// Drawn before the gate saw them and live since: the Noel yard and the toys keep their own colours. How many may only go down.
const OWN_COLOURS = {'garden-toys.mjs': 19, 'garden-xmas-fest-ui.mjs': 29};

test('runtime modules draw only with palette colours', () => {
  const allowed = new Set(PALETTE.map((c) => c.toLowerCase()));
  const dir = new URL('./', import.meta.url);
  const offenders = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.mjs') || name.endsWith('.test.mjs') || /^(build|generate)-/.test(name)) continue;
    for (const hex of readFileSync(new URL(name, dir), 'utf8').match(/#[0-9a-fA-F]{6}\b/g) || []) {
      if (!allowed.has(hex.toLowerCase())) offenders.push(`${name} ${hex}`);
    }
  }
  const found = [...new Set(offenders)], of = name => found.filter((o) => o.startsWith(name + ' '));
  assert.deepEqual(found.filter((o) => !(o.split(' ')[0] in OWN_COLOURS)), []);
  for (const [name, most] of Object.entries(OWN_COLOURS)) assert.ok(of(name).length <= most, `${name}: ${of(name).length} màu riêng > ${most}`);
});

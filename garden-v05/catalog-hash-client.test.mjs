import test from 'node:test';
import assert from 'node:assert/strict';
import {createGardenClient} from './garden-emulator-client.mjs?v=27.1.10';

test('the client sends the catalog hash it holds and keeps its catalog when the server leaves it out', async () => {
  const sent = [];
  const garden = {progression: {revision: 1}};
  const replies = [
    {garden, catalog: [{id: 'pumpkin'}], catalogHash: 'h1'},
    {garden, catalogHash: 'h1'},
    {garden, catalog: [{id: 'pumpkin'}, {id: 'carrot'}], catalogHash: 'h2'},
  ];
  const client = createGardenClient(async (name, data) => { sent.push(data); return replies.shift(); });
  await client.read();
  assert.equal(sent[0].catalogHash, undefined);
  await client.free('care');
  assert.equal(sent[1].catalogHash, 'h1');
  assert.deepEqual(client.snapshot.catalog, [{id: 'pumpkin'}]);
  await client.free('care');
  assert.deepEqual(client.snapshot.catalog.map(i => i.id), ['pumpkin', 'carrot']);
});

test('a seeded snapshot (HPVN garden-cache) shows at once; the queued read replaces it before any action', async () => {
  const sent = [];
  let answer;
  const client = createGardenClient((name, data) => { sent.push({name, data}); return name === 'getHagridGarden' ? new Promise(r => { answer = r; }) : Promise.resolve({garden: {progression: {revision: 8}}}); });
  const read = client.read();
  assert.equal(client.seed({garden: {progression: {revision: 3}}, catalog: [{id: 'old'}]}), true);
  assert.equal(client.snapshot.garden.progression.revision, 3);
  const act = client.free('care');
  await new Promise(r => setImmediate(r));
  assert.equal(sent.length, 1, 'the action waits behind the real read');
  answer({garden: {progression: {revision: 7}}, catalog: [{id: 'pumpkin'}], catalogHash: 'h1'});
  await read; await act;
  assert.equal(sent[1].data.expectedRevision, 7, 'the action carries the real revision, never the cached one');
  assert.equal(client.seed({garden: {progression: {revision: 3}}}), false, 'a late cache never replaces the real snapshot');
  assert.equal(client.snapshot.garden.progression.revision, 8);
});

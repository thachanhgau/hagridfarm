import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './progression-engine.mjs';
import {GUIDE, guideFacts, guideAutoDone, nextLesson} from './garden-guide.mjs';

const facts = (state, extra = {}) => guideFacts({E, state, now: Date.now(), connected: true, ...extra});

test('every lesson has a unique id the server accepts, a level and something to press or read', () => {
  const ids = GUIDE.map(l => l.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length <= 64);
  for (const l of GUIDE) {
    assert.match(l.id, /^[a-z0-9-]{1,32}$/);
    assert.ok(l.level >= 1 && l.title && l.line);
  }
  assert.deepEqual(GUIDE.map(l => l.level), [...GUIDE.map(l => l.level)].sort((a, b) => a - b));
});

test('a lesson waits for its level and for something to act on, then for its own fact', () => {
  const state = E.newGame(Date.now());
  const quiet = facts(state);
  // Level 1, nothing growing, no quest ready, supplies unknown: nothing to show yet.
  assert.equal(nextLesson(1, quiet, new Set()), null);
  const planted = E.plant(state, 0, [0, 1, 2], 'pumpkin', Date.now());
  assert.equal(nextLesson(1, facts(planted), new Set()).id, 'care');
  assert.equal(nextLesson(1, facts(planted, {ev: new Set(['care'])}), new Set()), null);
  // Done ids from the server skip a lesson; level 2 opens «Gieo xen».
  assert.equal(nextLesson(2, facts(planted), new Set(['care'])).id, 'mix');
});

test('lessons already done in the garden finish silently instead of being shown', () => {
  const state = E.testProfile(12, Date.now());
  const done = guideAutoDone(12, facts(state), new Set());
  assert.ok(done.includes('pen') && done.includes('plot4') && done.includes('craft'), done.join(','));
  assert.ok(!done.includes('level20'));
});

test('a card shows only within 20 levels of its lesson: old lessons rest, new ones open', () => {
  const state = E.testProfile(75, Date.now());
  // Nothing from levels 1–55 comes back at level 75; nothing is sent for them either.
  assert.equal(nextLesson(75, facts(state), new Set()), null);
  assert.deepEqual(guideAutoDone(75, facts(state), new Set()), []);
  // Level 130 with a wallet: «Trách nhiệm» is the first card; past 150 it rests.
  const duty = E.testProfile(130, Date.now());
  assert.equal(nextLesson(130, facts(duty), new Set()).id, 'duty');
  assert.equal(nextLesson(150, facts(E.testProfile(150, Date.now())), new Set()), null);
  // Without a wallet the server-only lessons never show.
  assert.equal(nextLesson(130, facts(duty, {connected: false}), new Set()), null);
});

test('a gnome card waits for a gnome that is up and not thrown', () => {
  const state = E.testProfile(15, Date.now()), now = Date.now(), done = new Set(GUIDE.filter(l => l.id !== 'gnome').map(l => l.id));
  assert.equal(nextLesson(15, facts(state, {snapshot: {gnome: {slots: [{at: now + 60000, thrown: false}]}}}), done), null);
  assert.equal(nextLesson(15, facts(state, {snapshot: {gnome: {slots: [{at: now - 60000, thrown: false}]}}}), done).id, 'gnome');
});

test('the week, the day weather, «Bày gọn», the greenhouse and «Sổ Việc» wait for what the server sends', () => {
  const only = (level, id, snapshot, ev) => nextLesson(level, facts(E.testProfile(level, Date.now()), {snapshot, ev}), new Set(GUIDE.filter(l => l.id !== id).map(l => l.id)))?.id ?? null;
  for (const [level, id, on, action] of [[30, 'week', {week: {id: 'works'}}, 'week'], [30, 'day-weather', {dayWeather: {today: 'fair'}}, 'grass'],
    [500, 'greenhouse', {greenhouse: {beds: []}}, 'greenhouse'], [500, 'book', {book: {}}, 'book']]) {
    assert.equal(only(level, id, {}), null, id);
    assert.equal(only(level, id, on), id);
    assert.equal(only(level, id, on, new Set([action])), null, `${id} done`);
  }
  const garden = E.testProfile(30, Date.now()), rest = new Set(GUIDE.filter(l => l.id !== 'tidy').map(l => l.id));
  assert.equal(nextLesson(30, facts(garden), rest)?.id, 'tidy');
  assert.equal(nextLesson(30, facts({...garden, layout: {...garden.layout, map: 'l'}}), rest), null);
});

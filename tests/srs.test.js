'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers');

const LD = load();
const S = LD.srs;
const T0 = Date.UTC(2026, 0, 10, 12);

test('a new card walks the learning steps, then graduates to one day', () => {
  let c = S.newCard(T0);
  assert.equal(c.s, 'learning');
  c = S.answer(c, S.GOOD, T0);
  assert.equal(c.s, 'learning');
  assert.equal(c.due - T0, 10 * S.MIN);
  c = S.answer(c, S.GOOD, T0 + 10 * S.MIN);
  assert.equal(c.s, 'review');
  assert.equal(c.ivl, 1);
  assert.equal(c.due - (T0 + 10 * S.MIN), S.DAY);
});

test('"again" while learning returns to the first step', () => {
  let c = S.answer(S.newCard(T0), S.GOOD, T0);
  c = S.answer(c, S.AGAIN, T0);
  assert.equal(c.step, 0);
  assert.equal(c.due - T0, 1 * S.MIN);
  assert.equal(c.s, 'learning');
});

test('"easy" on a new card graduates at once with a longer interval', () => {
  const c = S.answer(S.newCard(T0), S.EASY, T0);
  assert.equal(c.s, 'review');
  assert.equal(c.ivl, 4);
});

test('intervals grow with each successful review', () => {
  let c = S.answer(S.answer(S.newCard(T0), S.GOOD, T0), S.GOOD, T0);
  let now = c.due;
  const seen = [c.ivl];
  for (let i = 0; i < 6; i++) {
    c = S.answer(c, S.GOOD, now);
    seen.push(c.ivl);
    now = c.due;
  }
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i] > seen[i - 1], seen.join(','));
  assert.deepEqual(seen.slice(0, 4), [1, 3, 8, 20]);
  assert.equal(S.stage(c), 'mature');
});

test('forgetting a review card shrinks the interval and lowers ease', () => {
  let c = { s: 'review', due: T0, ivl: 20, ease: 2.5, step: 0, reps: 5, lapses: 0, seen: 5, right: 5, first: T0 };
  const lapsed = S.answer(c, S.AGAIN, T0);
  assert.equal(lapsed.s, 'relearning');
  assert.equal(lapsed.lapses, 1);
  assert.equal(lapsed.ease, 2.3);
  assert.equal(lapsed.ivl, 8);
  assert.equal(lapsed.due - T0, 10 * S.MIN);
  const back = S.answer(lapsed, S.GOOD, T0 + 10 * S.MIN);
  assert.equal(back.s, 'review');
  assert.equal(back.ivl, 8);
});

test('hard < good < easy for the same card', () => {
  const c = { s: 'review', due: T0, ivl: 10, ease: 2.5, step: 0, reps: 3, lapses: 0, seen: 3, right: 3, first: T0 };
  const p = S.preview(c, T0);
  assert.ok(p[S.AGAIN] < p[S.HARD]);
  assert.ok(p[S.HARD] < p[S.GOOD]);
  assert.ok(p[S.GOOD] < p[S.EASY]);
});

test('ease and interval stay inside their limits', () => {
  let c = { s: 'review', due: T0, ivl: 300, ease: 2.95, step: 0, reps: 9, lapses: 0, seen: 9, right: 9, first: T0 };
  c = S.answer(c, S.EASY, T0);
  assert.equal(c.ease, 3);
  assert.equal(c.ivl, 365);
  let d = { s: 'review', due: T0, ivl: 2, ease: 1.35, step: 0, reps: 1, lapses: 3, seen: 9, right: 4, first: T0 };
  d = S.answer(d, S.AGAIN, T0);
  assert.equal(d.ease, 1.3);
  assert.equal(d.ivl, 1);
});

test('answering never mutates the card passed in', () => {
  const c = Object.freeze(S.newCard(T0));
  assert.doesNotThrow(() => S.answer(c, S.GOOD, T0));
  assert.equal(c.seen, 0);
});

test('accuracy counters track every answer', () => {
  let c = S.newCard(T0);
  c = S.answer(c, S.AGAIN, T0);
  c = S.answer(c, S.GOOD, T0);
  c = S.answer(c, S.GOOD, T0);
  assert.equal(c.seen, 3);
  assert.equal(c.right, 2);
});

test('stage and strength describe a card', () => {
  assert.equal(S.stage(null), 'new');
  assert.equal(S.stage(S.newCard(T0)), 'learning');
  assert.equal(S.stage(S.knownCard(T0, 4)), 'young');
  assert.equal(S.strength(null), 0);
  assert.ok(S.strength(S.knownCard(T0, 30)) > S.strength(S.knownCard(T0, 3)));
  assert.equal(S.strength({ s: 'review', ivl: 400 }), 1);
});

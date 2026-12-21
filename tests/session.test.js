'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, clock } = require('./helpers');

const T0 = new Date(2026, 0, 10, 12).getTime();
const MIN = 60000;
const DAY = 86400000;

function fresh() {
  const LD = load();
  const now = clock(T0);
  const opts = () => ({ now, rand: LD.util.rng(11), audio: true, typing: true, listening: true });
  return { LD, now, opts };
}

/* Answer everything correctly unless `wrong` says otherwise. */
function run(LD, ses, wrong = () => false) {
  const pack = LD.course.pack('ja');
  let guard = 0;
  const log = [];
  while (!ses.finished) {
    assert.ok(++guard < 500, 'session does not end');
    const step = ses.current();
    if (step.t === 'teach') { log.push('teach:' + step.id); ses.advance(); continue; }
    const ex = ses.exercise();
    log.push(ex.kind + ':' + step.id);
    if (ex.options) {
      /* a quiz may only show things already taught in this lesson or known from before */
      if (ses.mode === 'lesson' && pack.index[step.id].type === 'kana' && ex.kind !== 'listen') {
        const taught = new Set(log.filter((l) => l.startsWith('teach:')).map((l) => l.slice(6)));
        const lessonSet = new Set(ses.lesson.items);
        for (const o of ex.options) {
          const cards = LD.store.lang('ja').cards;
          const it = pack.items.find((i) => i.type === 'kana' && (i.html === o.html || i.romaji === o.html) && (lessonSet.has(i.id) || cards[i.id]));
          assert.ok(it, 'option is neither in this lesson nor already learned: ' + o.html);
        }
        assert.ok(ex.options.length >= 3);
        assert.ok(taught.has(step.id));
      }
    }
    ses.answer(!wrong(step, ex));
  }
  return log;
}

test('a lesson teaches each item, quizzes it twice, and schedules it', () => {
  const { LD, opts } = fresh();
  const ses = LD.session.lesson('ja.h1', opts());
  assert.equal(ses.goal, 15);
  const log = run(LD, ses);
  assert.equal(log.filter((l) => l.startsWith('teach:')).length, 5);
  assert.equal(log.length, 15);
  const st = LD.store.lang('ja');
  assert.equal(Object.keys(st.cards).length, 5);
  for (const c of Object.values(st.cards)) {
    assert.equal(c.s, 'learning');
    assert.equal(c.due - T0, 10 * MIN);
    assert.equal(c.seen, 0);
  }
  assert.ok(st.lessons['ja.h1']);
  assert.equal(st.lastUnit, 'hiragana');
  assert.equal(ses.summary.learned, 5);
  assert.equal(ses.summary.xp, 10 * 10 + 20);
  assert.equal(LD.store.day(LD.util.dayKey(T0)).x, 120);
  assert.equal(LD.store.day(LD.util.dayKey(T0)).n, 5);
  assert.equal(LD.store.streak(T0), 1);
  assert.equal(ses.progress(), 1);
});

test('a missed item is asked again and starts from the first learning step', () => {
  const { LD, opts } = fresh();
  const ses = LD.session.lesson('ja.h1', opts());
  let missedOnce = false;
  const log = run(LD, ses, (step) => { if (step.id === 'ja.h.a' && !missedOnce) { missedOnce = true; return true; } return false; });
  assert.equal(log.length, 16);
  assert.deepEqual(ses.summary.missed, ['ja.h.a']);
  const cards = LD.store.lang('ja').cards;
  assert.equal(cards['ja.h.a'].due - T0, 0);
  assert.equal(cards['ja.h.i'].due - T0, 10 * MIN);
});

test('lessons unlock in order within a unit, and each unit starts open', () => {
  const { LD, opts } = fresh();
  const pack = LD.course.pack('ja');
  assert.ok(LD.course.lessonOpen(pack.lessonIndex['ja.h1']));
  assert.ok(!LD.course.lessonOpen(pack.lessonIndex['ja.h2']));
  assert.ok(LD.course.lessonOpen(pack.lessonIndex['ja.b1']));
  assert.ok(LD.course.lessonOpen(pack.lessonIndex['ja.kj1']));
  assert.equal(LD.course.nextLesson().id, 'ja.h1');
  run(LD, LD.session.lesson('ja.h1', opts()));
  assert.ok(LD.course.lessonOpen(pack.lessonIndex['ja.h2']));
  assert.equal(LD.course.nextLesson().id, 'ja.h2');
  run(LD, LD.session.lesson('ja.b1', opts()));
  assert.equal(LD.course.nextLesson().id, 'ja.b2', 'continues the unit studied last');
});

test('repeating a finished lesson never resets its cards', () => {
  const { LD, opts, now } = fresh();
  run(LD, LD.session.lesson('ja.h1', opts()));
  const before = JSON.stringify(LD.store.lang('ja').cards);
  now.advance(5 * MIN);
  const again = LD.session.lesson('ja.h1', opts());
  assert.ok(again.repeat);
  run(LD, again);
  assert.equal(JSON.stringify(LD.store.lang('ja').cards), before);
  assert.equal(again.summary.learned, 0);
});

test('reviews follow the schedule and finish cards that return within minutes', () => {
  const { LD, opts, now } = fresh();
  run(LD, LD.session.lesson('ja.h1', opts()));
  assert.equal(LD.course.dueIds(now()).length, 0);
  assert.equal(LD.course.nextDueAt(now()) - now(), 10 * MIN);
  now.advance(11 * MIN);
  assert.equal(LD.course.dueIds(now()).length, 5);
  const ses = LD.session.review(Object.assign(opts(), { size: 20 }));
  assert.equal(ses.goal, 5);
  let slipped = false;
  run(LD, ses, (step) => { if (step.id === 'ja.h.u' && !slipped) { slipped = true; return true; } return false; });
  const cards = LD.store.lang('ja').cards;
  assert.equal(cards['ja.h.a'].s, 'review');
  assert.equal(cards['ja.h.a'].ivl, 1);
  /* う was missed once: it went back through the steps inside the same sitting */
  assert.ok(ses.answers > 5);
  assert.equal(cards['ja.h.u'].s, 'review');
  assert.equal(ses.summary.firstTry, 4);
  assert.equal(LD.course.dueIds(now()).length, 0);
  now.advance(DAY);
  assert.equal(LD.course.dueIds(now()).length, 5);
  const day = LD.store.get().days[LD.util.dayKey(T0)];
  assert.equal(day.r, ses.answers);
  assert.equal(day.c, ses.answers - 1);
});

test('review session size is respected and learning cards come first', () => {
  const { LD, opts, now } = fresh();
  LD.session.markKnown(['ja.h1', 'ja.h2', 'ja.h3'], 'ja', now());
  run(LD, LD.session.lesson('ja.h4', opts()));
  now.advance(8 * DAY);
  const due = LD.course.dueIds(now());
  assert.equal(due.length, 20);
  assert.equal(LD.store.lang('ja').cards[due[0]].s, 'learning');
  const ses = LD.session.review(Object.assign(opts(), { size: 10 }));
  assert.equal(ses.goal, 10);
  for (const id of ses.ids.slice(0, 5)) assert.equal(LD.store.lang('ja').cards[id].s, 'learning');
});

test('flashcard reviews accept all four grades', () => {
  const { LD, opts, now } = fresh();
  LD.session.markKnown(['ja.h1'], 'ja', now());
  now.advance(10 * DAY);
  const ses = LD.session.review(Object.assign(opts(), { style: 'flashcards' }));
  const ex = ses.exercise();
  assert.equal(ex.ui, 'card');
  assert.ok(ex.preview[1] < ex.preview[3] && ex.preview[3] < ex.preview[4]);
  const id = ses.current().id;
  ses.answer(true, LD.srs.EASY);
  assert.ok(LD.store.lang('ja').cards[id].ivl >= 10);
  while (!ses.finished) ses.answer(true, LD.srs.GOOD);
  assert.equal(ses.summary.correct, 5);
});

test('"I know this already" skips teaching but still schedules a check', () => {
  const { LD, now } = fresh();
  const pack = LD.course.pack('ja');
  const ids = pack.units[0].lessons.map((l) => l.id);
  const n = LD.session.markKnown(ids, 'ja', now());
  assert.equal(n, 104 + 6);
  const cards = LD.store.lang('ja').cards;
  const days = Object.values(cards).map((c) => Math.round((c.due - now()) / DAY));
  assert.ok(Math.min(...days) >= 2 && Math.max(...days) <= 6);
  assert.ok(new Set(days).size >= 4, 'checks are spread across several days');
  assert.equal(LD.session.markKnown(ids, 'ja', now()), 0, 'doing it twice changes nothing');
  assert.equal(LD.course.unitProgress(pack.units[0]).done, pack.units[0].lessons.length);
});

test('a drill leaves the schedule untouched', () => {
  const { LD, opts, now } = fresh();
  LD.session.markKnown(['ja.h1'], 'ja', now());
  const before = JSON.stringify(LD.store.lang('ja').cards);
  const ses = LD.session.drill(LD.course.pack('ja').lessonIndex['ja.h1'].items, opts());
  run(LD, ses, (step) => step.id === 'ja.h.e');
  assert.equal(JSON.stringify(LD.store.lang('ja').cards), before);
  assert.deepEqual(ses.summary.missed, ['ja.h.e']);
});

test('every lesson in the course can be played start to finish', () => {
  const { LD, opts } = fresh();
  const pack = LD.course.pack('ja');
  for (const lesson of pack.lessonList) {
    const ses = LD.session.lesson(lesson.id, opts());
    run(LD, ses);
    assert.equal(ses.summary.learned, lesson.items.length, lesson.id);
  }
  assert.equal(Object.keys(LD.store.lang('ja').cards).length, pack.items.length);
  assert.equal(LD.course.nextLesson(), null);
  const counts = LD.course.stageCounts('ja');
  assert.equal(counts.new, 0);
  assert.equal(counts.learning, counts.total);
});

test('streaks count consecutive study days and forgive an unfinished today', () => {
  const { LD } = fresh();
  const U = LD.util;
  const today = U.dayKey(T0);
  assert.equal(LD.store.streak(T0), 0);
  for (const back of [1, 2, 3]) LD.store.day(U.addDays(today, -back)).x = 30;
  assert.equal(LD.store.streak(T0), 3);
  LD.store.day(today).x = 10;
  assert.equal(LD.store.streak(T0), 4);
  LD.store.day(U.addDays(today, -2)).x = 0;
  assert.equal(LD.store.streak(T0), 2);
});

test('a study day rolls over at 4am, not midnight', () => {
  const { LD } = fresh();
  const U = LD.util;
  assert.equal(U.dayKey(new Date(2026, 2, 5, 23, 30).getTime()), '2026-03-05');
  assert.equal(U.dayKey(new Date(2026, 2, 6, 1, 30).getTime()), '2026-03-05');
  assert.equal(U.dayKey(new Date(2026, 2, 6, 4, 0).getTime()), '2026-03-06');
  assert.equal(U.addDays('2026-02-28', 1), '2026-03-01');
  assert.equal(U.addDays('2026-01-01', -1), '2025-12-31');
  assert.equal(U.endOfStudyDay(new Date(2026, 2, 6, 1, 30).getTime()), new Date(2026, 2, 6, 4).getTime());
  assert.equal(U.endOfStudyDay(new Date(2026, 2, 6, 9).getTime()), new Date(2026, 2, 7, 4).getTime());
});

test('the forecast counts reviews per day', () => {
  const { LD, now } = fresh();
  LD.session.markKnown(['ja.h1', 'ja.h2'], 'ja', now());
  const fc = LD.course.forecast(now(), 7, 'ja');
  assert.equal(fc.length, 7);
  assert.equal(fc.reduce((a, b) => a + b, 0), 10);
  assert.equal(fc[0], 0);
});

test('progress is saved, exported and restored intact', () => {
  const { LD, opts } = fresh();
  const mem = {};
  const backend = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  LD.store.init({ backend });
  run(LD, LD.session.lesson('ja.h1', opts()));
  LD.store.setSetting('goalXp', 200);
  LD.store.flush();
  const saved = JSON.parse(mem[LD.store.KEY]);
  assert.equal(Object.keys(saved.langs.ja.cards).length, 5);
  const backup = LD.store.exportJSON();

  LD.store.reset();
  assert.equal(Object.keys(LD.store.lang('ja').cards).length, 0);
  assert.equal(LD.store.settings().goalXp, 200, 'preferences survive a reset');

  const res = LD.store.importJSON(backup);
  assert.deepEqual(res, { ok: true, cards: 5 });
  assert.ok(LD.store.lang('ja').lessons['ja.h1']);

  /* a second start-up reads the same state back */
  LD.store.init({ backend });
  assert.equal(Object.keys(LD.store.lang('ja').cards).length, 5);
  assert.equal(LD.store.settings().goalXp, 200);
});

test('damaged or foreign data never crashes the store', () => {
  const { LD } = fresh();
  assert.equal(LD.store.importJSON('{oops').ok, false);
  assert.equal(LD.store.importJSON('[1,2,3]').ok, false);
  assert.equal(LD.store.importJSON('{"hello":"world"}').ok, false);
  const odd = { langs: { ja: { cards: { a: null, b: { s: 'weird', due: 'x' }, c: { s: 'review', due: 5, ivl: '3' } }, lessons: 'no' } }, settings: { theme: 42, goalXp: 50, evil: '<script>' }, days: { nope: {}, '2026-01-01': { x: '7' } } };
  const res = LD.store.importJSON(JSON.stringify(odd));
  assert.equal(res.ok, true);
  assert.deepEqual(Object.keys(LD.store.lang('ja').cards), ['c']);
  assert.equal(LD.store.lang('ja').cards.c.ivl, 3);
  assert.equal(LD.store.settings().theme, 'auto');
  assert.equal(LD.store.settings().goalXp, 50);
  assert.ok(!('evil' in LD.store.get().settings));
  assert.deepEqual(Object.keys(LD.store.get().days), ['2026-01-01']);
  for (const bad of ['{not json', 'null', '42', '"text"']) {
    const backend = { getItem: () => bad, setItem() {}, removeItem() {} };
    assert.doesNotThrow(() => LD.store.init({ backend }));
    assert.equal(Object.keys(LD.store.lang('ja').cards).length, 0);
  }
});

test('cards for items that no longer exist are ignored, not fatal', () => {
  const { LD, now } = fresh();
  LD.store.lang('ja').cards['ja.v.gone'] = LD.srs.knownCard(now() - 10 * DAY, 1);
  assert.deepEqual(LD.course.dueIds(now()), []);
  assert.equal(LD.session.review({ now }).goal, 0);
});

/* Lingua Dojo — study sessions.
   A session is a queue of steps (teach this, quiz that). It owns the rules for
   what comes next and what an answer does to the schedule; the UI only draws
   the current step and reports the answer back. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var SRS = LD.srs;
  var Course = LD.course;
  var Session = (LD.session = {});

  var XP_CORRECT = 10;
  var XP_LESSON_BONUS = 20;
  var XP_DRILL = 4;
  var REQUEUE_HORIZON = 20 * SRS.MIN;
  var MAX_SHOWS = 4;

  function Base(mode, opts) {
    this.mode = mode;
    this.opts = opts || {};
    this.lang = Course.pack(this.opts.lang).id;
    this.rand = this.opts.rand || U.random;
    this.queue = [];
    this.passed = 0;
    this.goal = 0;
    this.answers = 0;
    this.correct = 0;
    this.xp = 0;
    this.missed = {};
    this.shows = {};
    this.lastKind = {};
    this.startedAt = (this.opts.now || Date.now)();
    this.finished = false;
    this.summary = null;
  }

  Base.prototype.now = function () { return (this.opts.now || Date.now)(); };

  Base.prototype.current = function () { return this.queue[0] || null; };

  Base.prototype.progress = function () {
    return this.goal ? U.clamp(this.passed / this.goal, 0, 1) : 0;
  };

  Base.prototype.remaining = function () { return this.queue.length; };

  /* Make the exercise for the step at the front of the queue (cached on the step). */
  Base.prototype.exercise = function () {
    var step = this.current();
    if (!step || step.t !== 'quiz') return null;
    if (!step.ex) {
      var item = Course.pack(this.lang).index[step.id];
      var o = {
        lang: this.lang, rand: this.rand, mates: this.mates || [],
        audio: !!this.opts.audio, typing: this.opts.typing, listening: this.opts.listening,
        avoid: this.lastKind[step.id], fewer: this.mode === 'lesson', upcoming: this.lesson ? this.lesson.items : null
      };
      if (step.stage) o.stage = step.stage;
      if (step.kind) o.kind = step.kind;
      step.ex = Course.exercise(item, o);
      this.lastKind[step.id] = step.ex.kind;
    }
    return step.ex;
  };

  Base.prototype.requeue = function (step, gap) {
    var copy = { t: 'quiz', id: step.id, retry: true };
    if (step.stage) copy.stage = step.stage;
    var at = Math.min(gap, this.queue.length);
    this.queue.splice(at, 0, copy);
  };

  Base.prototype.addXp = function (n) {
    this.xp += n;
    LD.store.day(U.dayKey(this.now())).x += n;
  };

  Base.prototype.finishIfEmpty = function () {
    if (!this.queue.length && !this.finished) {
      this.finished = true;
      this.onFinish();
      LD.store.touch();
      LD.store.flush();
    }
  };

  /* Skip a teaching step, or move on after reading it. */
  Base.prototype.advance = function () {
    var step = this.queue.shift();
    if (step && step.t === 'teach') {
      this.passed += 1;
      if (this.mates && this.mates.indexOf(step.id) === -1) this.mates.push(step.id);
    }
    this.finishIfEmpty();
  };

  /* ---- lesson: introduce new items, then quiz them twice ------------------ */

  function Lesson(lessonId, opts) {
    Base.call(this, 'lesson', opts);
    var pack = Course.pack(this.lang);
    var lesson = pack.lessonIndex[lessonId];
    this.lesson = lesson;
    this.mates = []; /* grows as items are taught, so quizzes only use what has been shown */
    this.repeat = Course.lessonDone(lessonId, this.lang);
    var self = this;
    var ids = lesson.items.slice();
    var chunk = pack.index[ids[0]].type === 'kana' ? 3 : 2;
    for (var i = 0; i < ids.length; i += chunk) {
      var group = ids.slice(i, i + chunk);
      group.forEach(function (id) { self.queue.push({ t: 'teach', id: id }); });
      U.shuffle(group, self.rand).forEach(function (id) { self.queue.push({ t: 'quiz', id: id, stage: 'learning' }); });
    }
    U.shuffle(ids, this.rand).forEach(function (id) { self.queue.push({ t: 'quiz', id: id, stage: 'young' }); });
    this.goal = this.queue.length;
  }
  Lesson.prototype = Object.create(Base.prototype);

  Lesson.prototype.answer = function (correct) {
    var step = this.queue.shift();
    this.answers += 1;
    if (correct) {
      this.correct += 1;
      this.passed += 1;
      this.addXp(step.retry ? XP_CORRECT / 2 : XP_CORRECT);
    } else {
      this.missed[step.id] = true;
      this.requeue(step, 3);
    }
    LD.store.touch();
    this.finishIfEmpty();
  };

  Lesson.prototype.onFinish = function () {
    var now = this.now();
    var st = LD.store.lang(this.lang);
    var self = this;
    var added = 0;
    this.lesson.items.forEach(function (id) {
      if (st.cards[id]) return; /* repeating a lesson never resets real progress */
      var card = SRS.newCard(now);
      if (!self.missed[id]) card = SRS.answer(card, SRS.GOOD, now);
      card.seen = 0;
      card.right = 0;
      st.cards[id] = card;
      added += 1;
    });
    var day = LD.store.day(U.dayKey(now));
    if (!this.repeat) {
      st.lessons[this.lesson.id] = now;
      st.lastUnit = this.lesson.unit;
      day.l += 1;
      this.addXp(XP_LESSON_BONUS);
    }
    day.n += added;
    this.summary = {
      mode: 'lesson', title: this.lesson.title, xp: this.xp, learned: added,
      answers: this.answers, correct: this.correct, items: this.lesson.items.slice(),
      missed: Object.keys(this.missed), repeat: this.repeat
    };
  };

  /* ---- review: cards that are due ----------------------------------------- */

  function Review(opts) {
    Base.call(this, 'review', opts);
    var now = this.now();
    var ids = (this.opts.ids || Course.dueIds(now, this.lang)).slice(0, this.opts.size || 20);
    this.flashcards = this.opts.style === 'flashcards';
    var self = this;
    /* interleave so the same kind of item does not arrive in one block */
    U.shuffle(ids, this.rand).forEach(function (id) { self.queue.push({ t: 'quiz', id: id }); });
    this.goal = ids.length;
    this.ids = ids;
    this.results = {};
  }
  Review.prototype = Object.create(Base.prototype);

  Review.prototype.exercise = function () {
    var step = this.current();
    if (!step) return null;
    if (this.flashcards) {
      if (!step.ex) {
        var item = Course.pack(this.lang).index[step.id];
        var card = Course.card(step.id, this.lang);
        step.ex = { itemId: step.id, type: item.type, kind: 'card', ui: 'card', preview: SRS.preview(card, this.now()) };
      }
      return step.ex;
    }
    return Base.prototype.exercise.call(this);
  };

  /* grade: SRS.AGAIN … SRS.EASY. In quiz mode the UI passes GOOD or AGAIN. */
  Review.prototype.answer = function (correct, grade) {
    var step = this.queue.shift();
    var now = this.now();
    var st = LD.store.lang(this.lang);
    var g = grade || (correct ? SRS.GOOD : SRS.AGAIN);
    var before = st.cards[step.id];
    var after = SRS.answer(before, g, now);
    st.cards[step.id] = after;
    this.answers += 1;
    this.shows[step.id] = (this.shows[step.id] || 0) + 1;
    var day = LD.store.day(U.dayKey(now));
    day.r += 1;
    if (g !== SRS.AGAIN) {
      this.correct += 1;
      day.c += 1;
      this.addXp(XP_CORRECT);
    } else {
      this.missed[step.id] = true;
    }
    if (!(step.id in this.results)) this.results[step.id] = g !== SRS.AGAIN;
    /* a card that comes back within minutes is finished in this sitting */
    if (after.due - now <= REQUEUE_HORIZON && this.shows[step.id] < MAX_SHOWS) {
      this.requeue(step, Math.max(3, Math.min(6, this.queue.length)));
    } else {
      this.passed += 1;
    }
    LD.store.touch();
    this.finishIfEmpty();
  };

  Review.prototype.onFinish = function () {
    var self = this;
    this.summary = {
      mode: 'review', xp: this.xp, answers: this.answers, correct: this.correct,
      items: this.ids.slice(), missed: Object.keys(this.missed),
      firstTry: this.ids.filter(function (id) { return self.results[id]; }).length
    };
  };

  /* ---- drill: free practice that leaves the schedule alone ---------------- */

  function Drill(ids, opts) {
    Base.call(this, 'drill', opts);
    var self = this;
    this.mates = ids.slice();
    this.ids = ids.slice();
    U.shuffle(ids, this.rand).forEach(function (id) { self.queue.push({ t: 'quiz', id: id, stage: 'young' }); });
    this.goal = ids.length;
    this.title = (opts && opts.title) || 'Practice';
  }
  Drill.prototype = Object.create(Base.prototype);

  Drill.prototype.answer = function (correct) {
    var step = this.queue.shift();
    this.answers += 1;
    this.shows[step.id] = (this.shows[step.id] || 0) + 1;
    if (correct) {
      this.correct += 1;
      this.passed += 1;
      this.addXp(XP_DRILL);
    } else {
      this.missed[step.id] = true;
      if (this.shows[step.id] < MAX_SHOWS) this.requeue(step, 3); else this.passed += 1;
    }
    LD.store.touch();
    this.finishIfEmpty();
  };

  Drill.prototype.onFinish = function () {
    this.summary = {
      mode: 'drill', title: this.title, xp: this.xp, answers: this.answers, correct: this.correct,
      items: this.ids.slice(), missed: Object.keys(this.missed)
    };
  };

  Session.lesson = function (lessonId, opts) { return new Lesson(lessonId, opts); };
  Session.review = function (opts) { return new Review(opts); };
  Session.drill = function (ids, opts) { return new Drill(ids, opts); };

  /* Mark a lesson (or every lesson in a unit) as already known: items skip the
     learning steps and come back for a check in a few days. */
  Session.markKnown = function (lessonIds, langId, now) {
    var pack = Course.pack(langId);
    var st = LD.store.lang(pack.id);
    now = now || Date.now();
    var n = 0;
    lessonIds.forEach(function (lid, i) {
      var lesson = pack.lessonIndex[lid];
      if (!lesson || st.lessons[lid]) return;
      st.lessons[lid] = now;
      lesson.items.forEach(function (id, j) {
        if (st.cards[id]) return;
        /* spread the checks over a few days so they do not all land at once */
        st.cards[id] = SRS.knownCard(now, 2 + ((i + j) % 5));
        n += 1;
      });
    });
    LD.store.touch();
    return n;
  };

  Session.XP_CORRECT = XP_CORRECT;
})(typeof window !== 'undefined' ? window : globalThis);

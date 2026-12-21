/* Lingua Dojo — spaced repetition scheduler.
   An SM-2 style scheduler with short learning steps, the same family Anki uses.
   Pure functions: a card goes in, a new card comes out. No storage, no clock
   except the `now` you pass, so every rule here is unit-tested.

   Card shape (kept small because every studied item stores one):
     s     state: 'learning' | 'review' | 'relearning'
     due   when it should next be shown (ms since epoch)
     ivl   current interval in days (review cards)
     ease  interval multiplier, 1.3 … 3.0
     step  index into the learning steps
     reps  successful reviews in a row
     lapses times it was forgotten after graduating
     seen  total answers, right total correct answers
     first when it was first studied                                         */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var S = (LD.srs = {});

  var MIN = 60000;
  var DAY = 86400000;

  S.AGAIN = 1;
  S.HARD = 2;
  S.GOOD = 3;
  S.EASY = 4;

  S.config = {
    learningSteps: [1 * MIN, 10 * MIN],
    relearningSteps: [10 * MIN],
    graduatingInterval: 1,
    easyInterval: 4,
    startingEase: 2.5,
    minEase: 1.3,
    maxEase: 3.0,
    maxInterval: 365,
    matureInterval: 21
  };

  S.newCard = function (now) {
    return {
      s: 'learning', due: now, ivl: 0, ease: S.config.startingEase,
      step: 0, reps: 0, lapses: 0, seen: 0, right: 0, first: now
    };
  };

  function clampEase(e) {
    return Math.round(Math.max(S.config.minEase, Math.min(S.config.maxEase, e)) * 100) / 100;
  }
  function clampIvl(d) {
    return Math.max(1, Math.min(S.config.maxInterval, Math.round(d)));
  }

  /* Answer a card. Returns a new card; the input is not modified. */
  S.answer = function (card, grade, now) {
    var c = {};
    for (var k in card) c[k] = card[k];
    var cfg = S.config;
    c.seen = (c.seen || 0) + 1;
    if (grade !== S.AGAIN) c.right = (c.right || 0) + 1;
    c.last = now;

    if (c.s === 'learning' || c.s === 'relearning') {
      var steps = c.s === 'learning' ? cfg.learningSteps : cfg.relearningSteps;
      if (grade === S.AGAIN) {
        c.step = 0;
        c.due = now + steps[0];
      } else if (grade === S.HARD) {
        /* repeat the current step */
        c.due = now + steps[Math.min(c.step, steps.length - 1)];
      } else if (grade === S.GOOD) {
        c.step += 1;
        if (c.step >= steps.length) {
          graduate(c, c.s === 'learning' ? cfg.graduatingInterval : Math.max(1, c.ivl), now);
        } else {
          c.due = now + steps[c.step];
        }
      } else {
        graduate(c, c.s === 'learning' ? cfg.easyInterval : Math.max(1, c.ivl) + 1, now);
      }
      return c;
    }

    /* review card */
    var late = Math.max(0, (now - c.due) / DAY);
    if (grade === S.AGAIN) {
      c.lapses += 1;
      c.reps = 0;
      c.ease = clampEase(c.ease - 0.2);
      c.ivl = clampIvl(c.ivl * 0.4);
      c.s = 'relearning';
      c.step = 0;
      c.due = now + cfg.relearningSteps[0];
      return c;
    }
    var next;
    if (grade === S.HARD) {
      c.ease = clampEase(c.ease - 0.15);
      next = c.ivl * 1.2;
    } else if (grade === S.GOOD) {
      /* a card remembered after being overdue has earned part of the delay */
      next = (c.ivl + late / 2) * c.ease;
    } else {
      c.ease = clampEase(c.ease + 0.15);
      next = (c.ivl + late) * c.ease * 1.3;
    }
    c.ivl = clampIvl(Math.max(next, c.ivl + 1));
    c.reps += 1;
    c.due = now + c.ivl * DAY;
    return c;
  };

  function graduate(c, ivl, now) {
    c.s = 'review';
    c.step = 0;
    c.ivl = clampIvl(ivl);
    c.reps += 1;
    c.due = now + c.ivl * DAY;
  }

  /* A card for something the learner says they already know: skips the
     learning steps and comes back in a few days to confirm. */
  S.knownCard = function (now, days) {
    var c = S.newCard(now);
    c.s = 'review';
    c.ivl = days || 4;
    c.reps = 1;
    c.due = now + c.ivl * DAY;
    return c;
  };

  /* How long until the card returns for each possible grade (for button labels). */
  S.preview = function (card, now) {
    var out = {};
    [S.AGAIN, S.HARD, S.GOOD, S.EASY].forEach(function (g) {
      out[g] = S.answer(card, g, now).due - now;
    });
    return out;
  };

  S.isDue = function (card, now) {
    return !!card && card.due <= now;
  };

  /* Stage for display: learning → young → mature. */
  S.stage = function (card) {
    if (!card) return 'new';
    if (card.s !== 'review') return 'learning';
    return card.ivl >= S.config.matureInterval ? 'mature' : 'young';
  };

  /* 0…1 strength used to tint charts. */
  S.strength = function (card) {
    if (!card) return 0;
    if (card.s !== 'review') return 0.15;
    return Math.min(1, 0.3 + 0.7 * (Math.log(card.ivl + 1) / Math.log(S.config.matureInterval + 1)));
  };

  S.DAY = DAY;
  S.MIN = MIN;
})(typeof window !== 'undefined' ? window : globalThis);

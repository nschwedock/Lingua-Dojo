/* Lingua Dojo — course registry and exercise generation.
   A language is a "pack": a list of items (things to learn) and units of
   lessons that introduce them. Adding a language means adding a pack under
   js/lang/<id>/ and calling LD.course.register(); nothing here is specific
   to Japanese except the kana helpers used for typed answers. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var K = LD.kana;
  var SRS = LD.srs;
  var Course = (LD.course = {});

  var packs = {};
  var order = [];

  Course.register = function (pack) {
    var index = {};
    pack.items.forEach(function (it) {
      if (index[it.id]) throw new Error('Duplicate item id: ' + it.id);
      prepare(it);
      index[it.id] = it;
    });
    pack.index = index;
    pack.lessonIndex = {};
    pack.itemLesson = {};
    pack.lessonList = [];
    pack.units.forEach(function (unit) {
      unit.lessons.forEach(function (lesson, i) {
        lesson.unit = unit.id;
        lesson.n = i + 1;
        pack.lessonIndex[lesson.id] = lesson;
        pack.lessonList.push(lesson);
        lesson.items.forEach(function (id) {
          if (!index[id]) throw new Error('Lesson ' + lesson.id + ' refers to unknown item ' + id);
          if (!pack.itemLesson[id]) pack.itemLesson[id] = lesson.id;
        });
      });
    });
    packs[pack.id] = pack;
    if (order.indexOf(pack.id) === -1) order.push(pack.id);
    return pack;
  };

  Course.languages = function () { return order.map(function (id) { return packs[id]; }); };
  Course.pack = function (id) { return packs[id || LD.store.get().activeLang] || packs[order[0]]; };

  /* Derive display fields once, so data files only state each fact one time. */
  function prepare(it) {
    if (it.type === 'vocab') {
      it.jp = U.rubyText(it.src);
      it.kana = U.rubyKana(it.src);
      it.html = U.rubyHtml(it.src);
      it.romaji = K.toRomaji(it.kana);
    } else if (it.type === 'phrase') {
      var p = U.parseSentence(it.src);
      it.tokens = p.tokens;
      it.jp = p.text;
      it.kana = p.kana;
      it.html = p.html;
      it.romaji = it.romaji || K.toRomaji(it.kana.replace(/[。、？！]/g, ' ')).trim();
    } else if (it.type === 'grammar') {
      it.examples = it.examples.map(function (ex) {
        var s = U.parseSentence(ex.jp);
        return { src: ex.jp, en: ex.en, x: ex.x || null, tokens: s.tokens, jp: s.text, kana: s.kana, html: s.html, note: ex.note || '' };
      });
      it.jp = it.title;
      it.html = U.escapeHtml(it.title);
      it.kana = '';
    } else if (it.type === 'kanji') {
      it.html = U.escapeHtml(it.jp);
      it.kana = (it.kun[0] || it.on[0] || '').replace(/[.\-]/g, '');
      it.words = (it.ex || []).map(function (w) {
        return { src: w[0], jp: U.rubyText(w[0]), kana: U.rubyKana(w[0]), html: U.rubyHtml(w[0]), en: w[1] };
      });
    } else if (it.type === 'kana') {
      it.kana = it.jp;
      it.html = U.escapeHtml(it.jp);
      it.en = it.romaji;
    }
  }

  /* ---- progress queries -------------------------------------------------- */

  Course.card = function (id, langId) { return LD.store.lang(langId).cards[id] || null; };

  Course.lessonDone = function (lessonId, langId) { return !!LD.store.lang(langId).lessons[lessonId]; };

  /* A lesson is open when it is first in its unit or the one before it is done. */
  Course.lessonOpen = function (lesson, langId) {
    var pack = Course.pack(langId);
    var unit = pack.units.filter(function (u) { return u.id === lesson.unit; })[0];
    var i = unit.lessons.indexOf(lesson);
    return i === 0 || Course.lessonDone(unit.lessons[i - 1].id, langId);
  };

  Course.unitProgress = function (unit, langId) {
    var done = unit.lessons.filter(function (l) { return Course.lessonDone(l.id, langId); }).length;
    return { done: done, total: unit.lessons.length };
  };

  /* The lesson to suggest next: continue the unit studied most recently,
     otherwise the first unfinished lesson in course order. */
  Course.nextLesson = function (langId) {
    var pack = Course.pack(langId);
    var st = LD.store.lang(pack.id);
    var units = pack.units.slice();
    var last = units.filter(function (u) { return u.id === st.lastUnit; })[0];
    if (last) { units.splice(units.indexOf(last), 1); units.unshift(last); }
    for (var i = 0; i < units.length; i++) {
      for (var j = 0; j < units[i].lessons.length; j++) {
        if (!st.lessons[units[i].lessons[j].id]) return units[i].lessons[j];
      }
    }
    return null;
  };

  Course.dueIds = function (now, langId) {
    var pack = Course.pack(langId);
    var cards = LD.store.lang(pack.id).cards;
    var ids = Object.keys(cards).filter(function (id) { return pack.index[id] && cards[id].due <= now; });
    ids.sort(function (a, b) {
      var la = cards[a].s !== 'review' ? 0 : 1;
      var lb = cards[b].s !== 'review' ? 0 : 1;
      return la - lb || cards[a].due - cards[b].due;
    });
    return ids;
  };

  /* When the next card comes due (ms), or null if nothing is scheduled. */
  Course.nextDueAt = function (now, langId) {
    var pack = Course.pack(langId);
    var cards = LD.store.lang(pack.id).cards;
    var best = null;
    Object.keys(cards).forEach(function (id) {
      if (pack.index[id] && cards[id].due > now && (best === null || cards[id].due < best)) best = cards[id].due;
    });
    return best;
  };

  Course.stageCounts = function (langId, type) {
    var pack = Course.pack(langId);
    var cards = LD.store.lang(pack.id).cards;
    var out = { new: 0, learning: 0, young: 0, mature: 0, total: 0 };
    pack.items.forEach(function (it) {
      if (type && it.type !== type) return;
      out[SRS.stage(cards[it.id])]++;
      out.total++;
    });
    return out;
  };

  /* Reviews coming due on each of the next `days` study days (index 0 = today, incl. overdue). */
  Course.forecast = function (now, days, langId) {
    var pack = Course.pack(langId);
    var cards = LD.store.lang(pack.id).cards;
    var out = [];
    for (var i = 0; i < days; i++) out.push(0);
    var end0 = U.endOfStudyDay(now);
    Object.keys(cards).forEach(function (id) {
      if (!pack.index[id]) return;
      var d = cards[id].due <= end0 ? 0 : Math.ceil((cards[id].due - end0) / SRS.DAY);
      if (d < days) out[d]++;
    });
    return out;
  };

  /* ---- exercises --------------------------------------------------------- */

  var KINDS = {
    kana: ['jp-en', 'en-jp', 'type', 'listen'],
    vocab: ['jp-en', 'en-jp', 'type', 'read', 'listen'],
    kanji: ['jp-en', 'en-jp', 'read'],
    phrase: ['jp-en', 'en-jp', 'listen', 'build'],
    grammar: ['cloze', 'build', 'jp-en']
  };
  var RECOGNITION = { 'jp-en': 1, 'en-jp': 1, cloze: 1 };
  var PRODUCTION = { type: 1, read: 1, build: 1, listen: 1 };

  function buildable(tokens) {
    return tokens.filter(function (t) { return !t.punct; }).length >= 3;
  }

  /* Which exercise kinds are possible for this item, given what the device can do. */
  Course.kindsFor = function (item, opts) {
    opts = opts || {};
    return KINDS[item.type].filter(function (kind) {
      if (kind === 'listen' && (!opts.audio || opts.listening === false)) return false;
      if ((kind === 'type' || kind === 'read') && opts.typing === false) return false;
      if (item.type === 'kana' && item.ambig && (kind === 'en-jp' || kind === 'listen')) return false;
      if (item.noListen && kind === 'listen') return false;
      if (item.type === 'vocab' && kind === 'read') return U.hasKanji(item.jp);
      if (item.type === 'kanji' && kind === 'read') return item.words.length > 0;
      if (item.type === 'phrase' && kind === 'build') return buildable(item.tokens);
      if (item.type === 'grammar') {
        if (kind === 'cloze') return item.examples.some(function (e) { return e.x && e.tokens.some(function (t) { return t.cloze; }); });
        if (kind === 'build') return item.examples.some(function (e) { return buildable(e.tokens); });
      }
      return true;
    });
  };

  function chooseKind(item, card, opts, rand) {
    var kinds = Course.kindsFor(item, opts);
    if (opts.kind && kinds.indexOf(opts.kind) !== -1) return opts.kind;
    var stage = opts.stage || SRS.stage(card);
    var preferred = kinds;
    if (stage === 'new' || stage === 'learning') {
      preferred = kinds.filter(function (k) { return RECOGNITION[k]; });
    } else if (stage === 'mature') {
      preferred = kinds.filter(function (k) { return PRODUCTION[k]; });
    }
    if (!preferred.length) preferred = kinds;
    if (opts.avoid && preferred.length > 1) {
      var without = preferred.filter(function (k) { return k !== opts.avoid; });
      if (without.length) preferred = without;
    }
    return U.pick(preferred, rand);
  }

  /* Pick wrong answers of the same kind of thing, preferring items the learner
     has met, so a quiz never depends on recognising something untaught. */
  function distractors(pack, item, n, keyOf, opts, rand) {
    var cards = LD.store.lang(pack.id).cards;
    var mates = {};
    (opts.mates || []).forEach(function (id) { mates[id] = true; });
    var answerKey = keyOf(item);
    var seenKeys = {};
    seenKeys[answerKey] = true;
    var same = pack.items.filter(function (o) {
      if (o === item || o.type !== item.type) return false;
      if (item.type === 'kana' && (o.script !== item.script || o.romaji === item.romaji)) return false;
      return true;
    });
    var upcoming = {};
    (opts.upcoming || []).forEach(function (id) { upcoming[id] = true; });
    function known(o) { return !!(mates[o.id] || cards[o.id]); }
    function affinity(o) {
      var t = 0;
      if (mates[o.id]) t += 2;
      if (upcoming[o.id]) t += 6; /* about to be taught in this same lesson */
      if (item.type === 'vocab' && o.pos === item.pos) t += 3;
      if (item.type === 'kana' && o.group === item.group) t += 1;
      return t;
    }
    function ranked(list) {
      return U.shuffle(list, rand)
        .map(function (o) { return { o: o, t: affinity(o) }; })
        .sort(function (a, b) { return b.t - a.t; })
        .map(function (x) { return x.o; });
    }
    /* things the learner has met come first; within them, the most similar */
    var met = ranked(same.filter(known));
    var unmet = ranked(same.filter(function (o) { return !known(o); }));
    /* draw from a pool a little larger than needed so the wrong answers vary between rounds */
    var cut = Math.max(n * 2, 6);
    var list = U.shuffle(met.slice(0, cut), rand).concat(met.slice(cut));
    var out = [];
    function take(from, limit) {
      for (var i = 0; i < from.length && out.length < limit; i++) {
        var k = keyOf(from[i]);
        if (k == null || seenKeys[k]) continue;
        seenKeys[k] = true;
        out.push(from[i]);
      }
    }
    take(list, n);
    /* in a lesson, two fair wrong answers beat three where one is untaught */
    if (out.length < n && !(opts.fewer && out.length >= 2)) take(unmet, n);
    return out;
  }

  function optionsFrom(correctOpt, wrongOpts, rand) {
    correctOpt.correct = true;
    return U.shuffle([correctOpt].concat(wrongOpts), rand);
  }

  var NOUN = { kana: 'character', vocab: 'word', kanji: 'kanji', phrase: 'phrase', grammar: 'sentence' };

  /* Build one exercise for an item. Returns a plain object the UI can render. */
  Course.exercise = function (item, opts) {
    opts = opts || {};
    var rand = opts.rand || U.random;
    var pack = Course.pack(opts.lang);
    var card = Course.card(item.id, pack.id);
    var kind = chooseKind(item, card, opts, rand);
    var ex = { itemId: item.id, type: item.type, kind: kind };
    var jpCls = item.type === 'kana' || item.type === 'kanji' ? 'glyph' : 'jp';

    if (item.type === 'grammar') return grammarExercise(pack, item, ex, opts, rand);

    if (kind === 'jp-en') {
      ex.ui = 'choice';
      ex.instruction = item.type === 'kana' ? 'Which sound is this?' : 'What does this mean?';
      ex.prompt = { html: item.html, cls: jpCls, say: sayOf(item), plain: item.jp };
      ex.options = optionsFrom(
        { html: U.escapeHtml(item.en), cls: 'en' },
        distractors(pack, item, 3, function (o) { return o.en; }, opts, rand).map(function (o) { return { html: U.escapeHtml(o.en), cls: 'en' }; }),
        rand
      );
    } else if (kind === 'en-jp') {
      ex.ui = 'choice';
      ex.instruction = item.type === 'kana' ? 'Which character makes this sound?' : 'Which ' + NOUN[item.type] + ' means this?';
      ex.prompt = { html: U.escapeHtml(item.en), cls: item.type === 'kana' ? 'romaji' : 'en' };
      ex.options = optionsFrom(
        { html: item.html, cls: jpCls, say: sayOf(item) },
        distractors(pack, item, 3, function (o) { return o.jp; }, opts, rand).map(function (o) { return { html: o.html, cls: jpCls }; }),
        rand
      );
    } else if (kind === 'listen') {
      ex.ui = 'choice';
      ex.listen = true;
      ex.instruction = item.type === 'kana' ? 'Which character did you hear?' : 'What did you hear?';
      ex.prompt = { html: '', cls: 'listen', say: sayOf(item), revealHtml: item.html };
      if (item.type === 'kana') {
        ex.options = optionsFrom(
          { html: item.html, cls: 'glyph' },
          distractors(pack, item, 3, function (o) { return o.jp; }, opts, rand).map(function (o) { return { html: o.html, cls: 'glyph' }; }),
          rand
        );
      } else {
        ex.options = optionsFrom(
          { html: U.escapeHtml(item.en), cls: 'en' },
          distractors(pack, item, 3, function (o) { return o.kana === item.kana ? null : o.en; }, opts, rand).map(function (o) { return { html: U.escapeHtml(o.en), cls: 'en' }; }),
          rand
        );
      }
    } else if (kind === 'type') {
      ex.ui = 'type';
      if (item.type === 'kana') {
        ex.instruction = 'Type the sound in romaji';
        ex.prompt = { html: item.html, cls: 'glyph', say: sayOf(item), sayAfter: true };
        ex.input = 'latin';
        ex.accept = [item.kana];
        ex.acceptLatin = [item.romaji].concat(item.alt || []);
        ex.answerHtml = U.escapeHtml(item.romaji);
      } else {
        ex.instruction = 'Type this in Japanese';
        ex.prompt = { html: U.escapeHtml(item.en), cls: 'en' };
        ex.input = 'kana';
        ex.accept = [];
        synonyms(pack, item).forEach(function (o) { ex.accept = ex.accept.concat([o.kana], o.alt || []); });
        ex.answerHtml = item.html;
        ex.say = sayOf(item);
      }
    } else if (kind === 'read') {
      ex.ui = 'type';
      ex.input = 'kana';
      ex.instruction = 'Type the reading';
      if (item.type === 'kanji') {
        var w = U.pick(item.words, rand);
        ex.prompt = { html: U.escapeHtml(w.jp), cls: 'jp', plain: w.jp, sub: w.en };
        ex.accept = [w.kana];
        ex.answerHtml = w.html;
        ex.say = w.kana;
      } else {
        ex.prompt = { html: U.escapeHtml(item.jp), cls: 'jp', plain: item.jp };
        ex.accept = [item.kana].concat(item.alt || []);
        ex.answerHtml = item.html;
        ex.say = sayOf(item);
      }
    } else if (kind === 'build') {
      buildExercise(ex, item.tokens, item.en, item.jp, item.html, rand);
    }
    return ex;
  };

  function synonyms(pack, item) {
    return pack.items.filter(function (o) { return o.type === 'vocab' && o.en === item.en; });
  }

  function sayOf(item) {
    if (item.type === 'kana') return item.jp;
    if (item.type === 'vocab') return item.kana;
    if (item.type === 'kanji') return '';
    return item.jp;
  }

  function buildExercise(ex, tokens, en, jp, html, rand) {
    var words = tokens.filter(function (t) { return !t.punct; });
    var tiles = U.shuffle(words, rand);
    var tries = 0;
    while (tries++ < 8 && tiles.every(function (t, i) { return t.text === words[i].text; })) tiles = U.shuffle(words, rand);
    ex.ui = 'build';
    ex.instruction = 'Put the words in natural order';
    ex.prompt = { html: U.escapeHtml(en), cls: 'en' };
    ex.tiles = tiles.map(function (t) { return { html: t.html, text: t.text }; });
    ex.solution = words.map(function (t) { return t.text; });
    ex.answerHtml = html;
    ex.say = jp;
  }

  function grammarExercise(pack, item, ex, opts, rand) {
    var kind = ex.kind;
    if (kind === 'cloze') {
      var cands = item.examples.filter(function (e) { return e.x && e.tokens.some(function (t) { return t.cloze; }); });
      var e1 = U.pick(cands, rand);
      var idx = -1;
      e1.tokens.forEach(function (t, i) { if (t.cloze && idx === -1) idx = i; });
      var blanked = e1.tokens.map(function (t, i) {
        return i === idx ? '<span class="blank" data-fill="' + U.escapeHtml(t.text) + '">＿＿</span>' : t.html;
      }).join('');
      ex.ui = 'choice';
      ex.instruction = 'Fill in the blank';
      ex.prompt = { html: blanked, cls: 'jp', sub: e1.en, fill: true, sayAfterText: e1.jp };
      ex.options = optionsFrom(
        { html: e1.tokens[idx].html, cls: 'jp' },
        e1.x.slice(0, 3).map(function (w) { return { html: U.rubyHtml(w), cls: 'jp' }; }),
        rand
      );
      ex.answerHtml = e1.html;
      ex.say = e1.jp;
      return ex;
    }
    if (kind === 'build') {
      var e2 = U.pick(item.examples.filter(function (e) { return buildable(e.tokens); }), rand);
      buildExercise(ex, e2.tokens, e2.en, e2.jp, e2.html, rand);
      return ex;
    }
    /* jp-en on one of the example sentences */
    var e3 = U.pick(item.examples, rand);
    var others = [];
    pack.items.forEach(function (o) {
      if (o.type === 'grammar') o.examples.forEach(function (e) { if (e.en !== e3.en) others.push(e.en); });
      else if (o.type === 'phrase' && o.en !== e3.en) others.push(o.en);
    });
    ex.kind = 'jp-en';
    ex.ui = 'choice';
    ex.instruction = 'What does this mean?';
    ex.prompt = { html: e3.html, cls: 'jp', say: e3.jp, plain: e3.jp };
    ex.options = optionsFrom(
      { html: U.escapeHtml(e3.en), cls: 'en' },
      U.sample(U.uniq(others), 3, rand).map(function (t) { return { html: U.escapeHtml(t), cls: 'en' }; }),
      rand
    );
    return ex;
  }

  /* Judge a typed answer. `close` flags a near miss worth a gentler message. */
  Course.checkTyped = function (ex, typed) {
    var t = String(typed || '').trim();
    if (!t) return { correct: false, empty: true };
    var latin = t.toLowerCase().replace(/\s+/g, '');
    if (ex.acceptLatin && ex.acceptLatin.indexOf(latin) !== -1) return { correct: true };
    for (var i = 0; i < ex.accept.length; i++) {
      if (K.matches(t, ex.accept[i])) return { correct: true };
    }
    return { correct: false };
  };

  Course.checkBuild = function (ex, texts) {
    if (texts.length !== ex.solution.length) return { correct: false };
    for (var i = 0; i < texts.length; i++) if (texts[i] !== ex.solution[i]) return { correct: false };
    return { correct: true };
  };

  Course._prepare = prepare;
  Course._reset = function () { packs = {}; order = []; };
})(typeof window !== 'undefined' ? window : globalThis);

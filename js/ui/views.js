/* Lingua Dojo — the main screens: Today, Learn, Kana, Library, Progress, Preferences. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var SRS = LD.srs;
  var Course = LD.course;
  var UI = LD.ui;
  var h = UI.h;
  var Views = (UI.views = {});

  function pack() { return Course.pack(); }
  function lang() { return pack().ttsLang; }
  function st() { return LD.store.lang(pack().id); }

  var WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'];
  var WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function dateFromKey(key) { var p = key.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }

  function pageHead(title, sub, right) {
    return h('header.page-head', h('div', h('h1', title), sub ? h('p.muted', sub) : null), right || null);
  }

  /* ====================================================================== Today */

  Views.today = function () {
    var now = Date.now();
    var p = pack();
    var due = Course.dueIds(now);
    var next = Course.nextLesson();
    var started = Object.keys(st().cards).length > 0 || Object.keys(st().lessons).length > 0;
    var settings = LD.store.settings();
    var today = LD.store.day(U.dayKey(now));
    var streak = LD.store.streak(now);
    var hour = new Date(now).getHours();
    var greet = hour < 4 ? ['こんばんは', 'Good evening'] : hour < 11 ? ['おはよう', 'Good morning'] : hour < 18 ? ['こんにちは', 'Hello'] : ['こんばんは', 'Good evening'];
    var d = new Date(now);
    var dateJa = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WEEKDAYS_JA[d.getDay()] + '曜日';

    var page = h('div.page.page-today');
    page.appendChild(h('header.page-head.today-head',
      h('div', h('h1', { lang: 'ja', title: greet[1] }, greet[0]), h('p.muted', greet[1] + '. ', h('span', { lang: 'ja' }, dateJa))),
      null));

    if (!started) {
      page.appendChild(h('section.panel.welcome',
        h('div.welcome-text',
          h('h2', 'Start with the first five sounds'),
          h('p', 'Lingua Dojo teaches Japanese in short lessons, then brings each thing back for review just before you would forget it. A few minutes a day is enough.'),
          h('div.row',
            UI.button('Start lesson 1', { kind: 'primary', icon: 'arrow' }, function () { LD.app.startLesson(p.lessonList[0].id); }),
            UI.button('I can already read kana', { kind: 'quiet' }, function () { LD.app.skipKana(); }))),
        h('div.welcome-art', { 'aria-hidden': 'true' }, ['あ', 'い', 'う', 'え', 'お'].map(function (c) { return UI.genko(c, 'md'); }))));
    } else {
      /* review panel */
      var reviewPanel = h('section.panel.panel-review' + (due.length ? '.has-due' : ''));
      if (due.length) {
        var mins = Math.max(1, Math.round((Math.min(due.length, settings.sessionSize) * 9) / 60));
        reviewPanel.appendChild(h('div.panel-main',
          h('h2', 'Reviews'),
          h('p.big-number', String(due.length), h('span', due.length === 1 ? ' card due' : ' cards due')),
          h('p.muted', 'About ' + U.plural(mins, 'minute') + ' for the next ' + Math.min(due.length, settings.sessionSize) + '.')));
        reviewPanel.appendChild(UI.button('Start review', { kind: 'primary', icon: 'arrow' }, function () { LD.app.startReview(); }));
      } else {
        var nextAt = Course.nextDueAt(now);
        reviewPanel.appendChild(h('div.panel-main',
          h('h2', 'Reviews'),
          h('p.big-number.quiet', 'All caught up'),
          h('p.muted', nextAt ? 'Next review in ' + U.humanInterval(nextAt - now) + '.' : 'Finish a lesson and its items will come back here for review.')));
      }
      page.appendChild(reviewPanel);

      /* next lesson */
      if (next) {
        var unit = p.units.filter(function (u) { return u.id === next.unit; })[0];
        var prog = Course.unitProgress(unit);
        page.appendChild(h('section.panel.panel-lesson',
          h('div.panel-main',
            h('h2', 'Next lesson'),
            h('p.lesson-title', next.title),
            h('p.muted', unit.title + ', lesson ' + next.n + ' of ' + prog.total + '. ', h('span', { lang: 'ja' }, next.blurb))),
          UI.button('Start lesson', { kind: due.length ? 'secondary' : 'primary', icon: 'arrow' }, function () { LD.app.startLesson(next.id); })));
      } else {
        page.appendChild(h('section.panel', h('div.panel-main', h('h2', 'Course complete'),
          h('p.muted', 'You have finished every lesson. Keep up with your reviews to make it stick.'))));
      }
    }

    if (LD.platform && LD.platform.installable && LD.platform.installable()) {
      page.appendChild(h('section.panel.panel-lesson',
        h('div.panel-main', h('h2', 'Desktop app'),
          h('p.muted', 'Install Lingua Dojo on this computer to open it from your desktop in its own window.')),
        UI.button('Install as a desktop app', { kind: 'secondary', icon: 'desktop' }, function () { LD.platform.requestInstall(); })));
    }

    /* stamp card: the last seven days */
    var card = h('section.panel.stamp-card');
    var days = [];
    var key = U.dayKey(now);
    for (var i = 6; i >= 0; i--) days.push(U.addDays(key, -i));
    card.appendChild(h('div.stamp-card-head',
      h('h2', 'This week'),
      h('p.streak', UI.icon('flame'), streak ? U.plural(streak, 'day') + ' in a row' : 'No streak yet')));
    card.appendChild(h('ol.stamps', days.map(function (k) {
      var info = LD.store.get().days[k];
      var done = !!(info && info.x > 0);
      var dt = dateFromKey(k);
      return h('li' + (done ? '.done' : '') + (k === key ? '.today' : ''), { title: WEEKDAYS_EN[dt.getDay()] + (done ? ': ' + info.x + ' XP' : ': no study') },
        h('span.stamp-slot', done ? h('span.stamp', { lang: 'ja', 'aria-hidden': 'true' }, '済') : null),
        h('span.stamp-day', { lang: 'ja', 'aria-hidden': 'true' }, WEEKDAYS_JA[dt.getDay()]),
        h('span.sr-only', WEEKDAYS_EN[dt.getDay()] + (done ? ', studied' : ', not studied')));
    })));
    var goalPct = U.clamp(today.x / settings.goalXp, 0, 1);
    card.appendChild(h('div.goal',
      h('div.goal-row', h('span', 'Today’s goal'), h('span.muted', today.x + ' / ' + settings.goalXp + ' XP')),
      h('div.progress.progress-goal', { role: 'progressbar', 'aria-label': 'Daily goal', 'aria-valuemin': '0', 'aria-valuemax': String(settings.goalXp), 'aria-valuenow': String(Math.min(today.x, settings.goalXp)) },
        h('div.progress-fill', { style: { width: Math.round(goalPct * 100) + '%' } })),
      goalPct >= 1 ? h('p.muted', 'Goal reached. Anything more today is a bonus.') : null));
    page.appendChild(card);

    /* what you know */
    if (started) {
      var counts = [['kana', 'Kana'], ['vocab', 'Words'], ['kanji', 'Kanji'], ['grammar', 'Grammar']].map(function (t) {
        var c = Course.stageCounts(null, t[0]);
        return h('div.know', h('dt', t[1]), h('dd', String(c.total - c.new), h('span.muted', ' / ' + c.total)));
      });
      page.appendChild(h('section.panel.panel-know', h('h2', 'Learned so far'), h('dl.know-grid', counts)));
    }
    return page;
  };

  /* ====================================================================== Learn */

  Views.learn = function () {
    var p = pack();
    var page = h('div.page.page-learn');
    page.appendChild(pageHead('Learn', 'Work down any unit in order. Units are independent, so you can run kana, words and kanji side by side.'));
    var nextUp = Course.nextLesson();
    p.units.forEach(function (unit) {
      var prog = Course.unitProgress(unit);
      var complete = prog.done === prog.total;
      var head = h('div.unit-head',
        h('div', h('h2', unit.title), h('p.muted', unit.blurb)),
        h('div.unit-meta',
          h('span.unit-count', prog.done + ' / ' + prog.total),
          !complete ? h('button.link', { type: 'button', onclick: function () { skipUnit(unit); } }, 'I know this already') : null));
      var list = h('ol.lessons');
      unit.lessons.forEach(function (lesson) {
        var done = Course.lessonDone(lesson.id);
        var open = Course.lessonOpen(lesson);
        var isNext = nextUp && nextUp.id === lesson.id;
        var row = h('li.lesson' + (done ? '.done' : open ? '.open' : '.locked') + (isNext ? '.next' : ''));
        var btn = h('button.lesson-btn', { type: 'button', disabled: !open && !done, onclick: function () { lessonSheet(lesson); } },
          h('span.lesson-n', String(lesson.n)),
          h('span.lesson-text', h('span.lesson-name', lesson.title), h('span.lesson-blurb', { lang: 'ja' }, lesson.blurb)),
          done ? h('span.stamp.stamp-sm', { lang: 'ja', title: 'Completed' }, '済')
            : open ? h('span.lesson-go', isNext ? 'Start' : 'Open', UI.icon('arrow'))
              : h('span.lesson-lock', { title: 'Finish the lesson before this one first' }, UI.icon('lock')));
        row.appendChild(btn);
        list.appendChild(row);
      });
      page.appendChild(h('section.unit' + (complete ? '.complete' : ''), { id: 'unit-' + unit.id }, head, list));
    });
    return page;
  };

  function skipUnit(unit) {
    var left = unit.lessons.filter(function (l) { return !Course.lessonDone(l.id); });
    UI.confirm('Mark “' + unit.title + '” as known?',
      'The ' + U.plural(left.length, 'remaining lesson') + ' will be marked complete. Their items skip the teaching step and come back for a quick check over the next few days, so anything you have forgotten will still surface.',
      'Mark as known', function () {
        var n = LD.session.markKnown(left.map(function (l) { return l.id; }));
        LD.store.flush();
        UI.toast(U.plural(n, 'item') + ' added to your reviews');
        LD.app.refresh();
      });
  }

  function lessonSheet(lesson) {
    var p = pack();
    var done = Course.lessonDone(lesson.id);
    var items = lesson.items.map(function (id) { return p.index[id]; });
    var list = h('ul.item-rows', items.map(function (item) {
      var stage = SRS.stage(Course.card(item.id));
      return h('li', h('button.item-row', { type: 'button', onclick: function () { UI.study.showDetail(item); } },
        UI.itemGist(item), h('span.stage.stage-' + stage, UI.stageLabel[stage])));
    }));
    var dlg = UI.dialog({
      title: lesson.title,
      wide: true,
      content: [h('p.muted', { lang: 'ja' }, lesson.blurb), list],
      actions: [
        !done ? { label: 'I know this already', kind: 'quiet', onclick: function () {
          var n = LD.session.markKnown([lesson.id]);
          LD.store.flush();
          UI.toast(U.plural(n, 'item') + ' added to your reviews');
          LD.app.refresh();
        } } : null,
        { label: done ? 'Practice again' : 'Start lesson', kind: 'primary', onclick: function () { setTimeout(function () { LD.app.startLesson(lesson.id); }, 0); } }
      ].filter(Boolean)
    });
    return dlg;
  }
  Views.lessonSheet = lessonSheet;

  /* ====================================================================== Kana */

  var kanaTab = 'hiragana';
  Views.kana = function () {
    var p = pack();
    var page = h('div.page.page-kana');
    var cards = st().cards;
    var charts = p.kanaCharts;
    var rows = charts[kanaTab];
    var known = [];
    var all = [];
    rows.forEach(function (r) { r.cells.forEach(function (id) { if (id) { all.push(id); if (cards[id]) known.push(id); } }); });

    page.appendChild(pageHead('Kana', 'Tap a character to hear it. The darker the square, the better you know it.',
      UI.segmented([{ value: 'hiragana', label: 'Hiragana' }, { value: 'katakana', label: 'Katakana' }], kanaTab, function (v) { kanaTab = v; LD.app.refresh(); }, 'Script')));

    page.appendChild(h('div.row.kana-actions',
      UI.button(known.length ? 'Practice the ' + known.length + ' I have learned' : 'Practice what I have learned', { kind: 'primary', disabled: known.length < 4 }, function () {
        LD.app.startDrill(U.sample(known, Math.min(known.length, 20)), 'Kana practice');
      }),
      UI.button('Practice all ' + all.length, { kind: 'quiet' }, function () { LD.app.startDrill(U.sample(all, 20), 'Kana practice'); }),
      known.length < 4 ? h('span.muted', 'Learn a few characters first, or practise the whole chart.') : null));

    var groups = [['basic', 'Basic sounds', 5], ['voiced', 'Voiced sounds', 5], ['combo', 'Combined sounds', 3]];
    var wrap = h('div.kana-groups');
    groups.forEach(function (g) {
      var grid = h('div.kana-chart.cols-' + g[2]);
      rows.filter(function (r) { return r.kind === g[0]; }).forEach(function (r) {
        var cells = r.cells.slice();
        while (cells.length < g[2]) cells.push(null);
        cells.forEach(function (id) {
          if (!id) { grid.appendChild(h('span.kana-cell.empty', { 'aria-hidden': 'true' })); return; }
          var item = p.index[id];
          var strength = SRS.strength(cards[id]);
          grid.appendChild(h('button.kana-cell' + (cards[id] ? '.known' : ''), {
            type: 'button', lang: 'ja', style: { '--k': String(strength) }, 'aria-label': item.jp + ', ' + item.romaji + ', ' + UI.stageLabel[SRS.stage(cards[id])],
            onclick: function () { LD.audio.speak(item.jp, lang()); UI.study.showDetail(item); }
          }, h('span.kana-glyph', item.jp), h('span.kana-romaji', { lang: 'en' }, item.romaji)));
        });
      });
      wrap.appendChild(h('section.kana-group.kana-' + g[0], h('h2', g[1]), grid));
    });
    page.appendChild(wrap);
    return page;
  };

  /* ====================================================================== Library */

  var lib = { q: '', type: 'all', status: 'all' };
  Views.library = function () {
    var p = pack();
    var page = h('div.page.page-library');
    page.appendChild(pageHead('Library', 'Everything in the course. Search in English, kana, kanji or romaji.'));

    var listEl = h('ul.item-rows.library-list');
    var countEl = h('p.muted.library-count', { 'aria-live': 'polite' });
    var input = h('input.search-input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search the library', value: lib.q,
      oninput: function () { lib.q = input.value; drawList(); } });

    var types = [['all', 'All'], ['vocab', 'Words'], ['kanji', 'Kanji'], ['grammar', 'Grammar'], ['phrase', 'Phrases'], ['kana', 'Kana']];
    var statuses = [['all', 'Everything'], ['learned', 'Learned'], ['due', 'Due now'], ['new', 'Not started']];
    page.appendChild(h('div.library-tools',
      h('label.search', UI.icon('search'), input),
      UI.segmented(types.map(function (t) { return { value: t[0], label: t[1] }; }), lib.type, function (v) { lib.type = v; drawList(); }, 'Kind'),
      UI.segmented(statuses.map(function (t) { return { value: t[0], label: t[1] }; }), lib.status, function (v) { lib.status = v; drawList(); }, 'Status')));
    page.appendChild(countEl);
    page.appendChild(listEl);

    function haystack(item) {
      if (!item._hay) {
        var parts = [item.jp, item.kana, item.en, item.romaji, item.title, item.pattern];
        if (item.kana) parts.push(LD.kana.toRomaji(item.kana), LD.kana.toHiraganaScript(item.kana));
        if (item.type === 'kanji') { parts = parts.concat(item.on, item.kun.map(function (k) { return k.replace('.', ''); })); item.words.forEach(function (w) { parts.push(w.jp, w.kana, w.en); }); }
        item._hay = parts.filter(Boolean).join(' ').toLowerCase();
      }
      return item._hay;
    }

    function drawList() {
      var now = Date.now();
      var cards = st().cards;
      var q = lib.q.trim().toLowerCase();
      var qKana = q ? LD.kana.fromRomaji(q) : '';
      var out = p.items.filter(function (item) {
        if (lib.type !== 'all' && item.type !== lib.type) return false;
        if (lib.type === 'all' && item.type === 'kana' && !q) return false;
        var card = cards[item.id];
        if (lib.status === 'learned' && !card) return false;
        if (lib.status === 'new' && card) return false;
        if (lib.status === 'due' && !(card && card.due <= now)) return false;
        if (!q) return true;
        var hay = haystack(item);
        return hay.indexOf(q) !== -1 || (qKana !== q && hay.indexOf(qKana) !== -1);
      });
      UI.clear(listEl);
      countEl.textContent = out.length ? U.plural(out.length, 'item') : '';
      if (!out.length) {
        listEl.appendChild(h('li.empty', q ? 'Nothing matches “' + lib.q.trim() + '”. Try a shorter word, or search by meaning.' : 'Nothing here yet. Items appear as you finish lessons.'));
        return;
      }
      var frag = document.createDocumentFragment();
      out.forEach(function (item) {
        var stage = SRS.stage(cards[item.id]);
        frag.appendChild(h('li', h('button.item-row', { type: 'button', onclick: function () { UI.study.showDetail(item); } },
          h('span.item-kind', UI.typeLabel[item.type]), UI.itemGist(item), h('span.stage.stage-' + stage, UI.stageLabel[stage]))));
      });
      listEl.appendChild(frag);
    }
    drawList();
    return page;
  };

  /* ====================================================================== Progress */

  Views.progress = function () {
    var now = Date.now();
    var page = h('div.page.page-progress');
    page.appendChild(pageHead('Progress', 'How much you know, and what is coming up.'));
    var days = LD.store.get().days;
    var key = U.dayKey(now);

    var totals = { r: 0, c: 0, x: 0, n: 0, d: 0 };
    Object.keys(days).forEach(function (k) { var d = days[k]; totals.r += d.r; totals.c += d.c; totals.x += d.x; totals.n += d.n; if (d.x > 0) totals.d += 1; });
    var r30 = 0, c30 = 0;
    for (var i = 0; i < 30; i++) { var dd = days[U.addDays(key, -i)]; if (dd) { r30 += dd.r; c30 += dd.c; } }

    page.appendChild(h('section.panel', h('dl.stat-grid',
      stat(String(LD.store.streak(now)), 'day streak'),
      stat(String(totals.d), totals.d === 1 ? 'day studied' : 'days studied'),
      stat(String(totals.r), 'reviews done'),
      stat(r30 ? Math.round((c30 / r30) * 100) + '%' : 'n/a', 'review accuracy, 30 days'),
      stat(String(totals.x), 'XP in total'))));

    /* knowledge by kind */
    var kinds = [['kana', 'Kana'], ['vocab', 'Words'], ['kanji', 'Kanji'], ['grammar', 'Grammar'], ['phrase', 'Phrases']];
    var bars = h('div.stage-bars');
    kinds.forEach(function (k) {
      var c = Course.stageCounts(null, k[0]);
      var seg = function (name) { return c[name] ? h('span.seg.seg-' + name, { style: { 'flex-grow': String(c[name]) }, title: UI.stageLabel[name] + ': ' + c[name] }) : null; };
      bars.appendChild(h('div.stage-bar-row',
        h('span.stage-bar-label', k[1]),
        h('div.stage-bar', { role: 'img', 'aria-label': k[1] + ': ' + c.mature + ' mastered, ' + c.young + ' familiar, ' + c.learning + ' learning, ' + c.new + ' not started' },
          seg('mature'), seg('young'), seg('learning'), seg('new')),
        h('span.stage-bar-n', (c.total - c.new) + ' / ' + c.total)));
    });
    page.appendChild(h('section.panel', h('h2', 'What you know'), bars,
      h('ul.legend', ['mature', 'young', 'learning', 'new'].map(function (s) { return h('li', h('span.swatch.seg-' + s), UI.stageLabel[s]); })),
      h('p.muted', 'Familiar means it is in long-term review. Mastered means you have remembered it across a gap of three weeks or more.')));

    /* forecast */
    var fc = Course.forecast(now, 7);
    var max = Math.max.apply(null, fc.concat([1]));
    var d0 = dateFromKey(key);
    page.appendChild(h('section.panel', h('h2', 'Reviews coming up'),
      h('ol.forecast', fc.map(function (n, i) {
        var dt = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i, 12);
        return h('li', { title: U.plural(n, 'review') },
          h('span.forecast-n', String(n)),
          h('span.forecast-bar', h('span', { style: { height: Math.max(n ? 6 : 0, Math.round((n / max) * 100)) + '%' } })),
          h('span.forecast-day', i === 0 ? 'Today' : WEEKDAYS_EN[dt.getDay()]));
      }))));

    /* 15-week heatmap */
    var weeks = 15;
    var start = U.addDays(key, -(weeks * 7 - 1) - dateFromKey(key).getDay() + 6 - 6);
    /* align the grid so each column is a Sunday-to-Saturday week ending this week */
    var todayDow = dateFromKey(key).getDay();
    start = U.addDays(key, -((weeks - 1) * 7 + todayDow));
    var maxX = 1;
    Object.keys(days).forEach(function (k) { if (days[k].x > maxX) maxX = days[k].x; });
    var goal = LD.store.settings().goalXp;
    var grid = h('div.heatmap', { role: 'img', 'aria-label': 'Study activity over the last ' + weeks + ' weeks' });
    for (var w = 0; w < weeks; w++) {
      var col = h('div.heat-col');
      for (var dow = 0; dow < 7; dow++) {
        var k2 = U.addDays(start, w * 7 + dow);
        var info = days[k2];
        var future = k2 > key;
        var level = !info || !info.x ? 0 : info.x >= goal ? 3 : info.x >= goal / 2 ? 2 : 1;
        col.appendChild(h('span.heat.heat-' + level + (future ? '.future' : '') + (k2 === key ? '.today' : ''), { title: k2 + (info && info.x ? ': ' + info.x + ' XP' : future ? '' : ': no study') }));
      }
      grid.appendChild(col);
    }
    page.appendChild(h('section.panel', h('h2', 'Activity'), grid,
      h('p.muted', 'Each square is a day; darker means more study. The darkest squares are days you met your goal.')));
    return page;
  };

  function stat(value, label) { return h('div', h('dt', label), h('dd', value)); }

  /* ====================================================================== Preferences */

  Views.preferences = function () {
    var s = LD.store.settings();
    var page = h('div.page.page-prefs');
    page.appendChild(pageHead('Settings'));
    var set = function (key) { return function (v) { LD.store.setSetting(key, v); LD.app.applySettings(); }; };
    var setAndRefresh = function (key) { return function (v) { LD.store.setSetting(key, v); LD.app.applySettings(); LD.app.refresh(); }; };

    function row(label, help, control) {
      return h('div.pref', h('div.pref-text', h('div.pref-label', label), help ? h('div.muted', help) : null), h('div.pref-control', control));
    }

    page.appendChild(h('section.panel', h('h2', 'Appearance'),
      row('Theme', null, UI.segmented([{ value: 'auto', label: 'Match system' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }], s.theme, set('theme'), 'Theme')),
      row('Readings above kanji', 'The small kana above kanji (furigana). “On hover” hides them until you point at a word.',
        UI.segmented([{ value: 'always', label: 'Always' }, { value: 'hover', label: 'On hover' }, { value: 'never', label: 'Never' }], s.furigana, set('furigana'), 'Furigana')),
      row('Romaji under words', 'Roman letters for each word. Turn this off once you are comfortable with kana.', UI.toggle(s.romaji, set('romaji'), 'Romaji under words'))));

    page.appendChild(h('section.panel', h('h2', 'Study'),
      row('Daily goal', 'A lesson is worth roughly 150 XP, a review card 10.',
        UI.segmented([50, 100, 200, 300].map(function (n) { return { value: n, label: n + ' XP' }; }), s.goalXp, setAndRefresh('goalXp'), 'Daily goal')),
      row('Cards per review session', null,
        UI.segmented([10, 20, 30, 50].map(function (n) { return { value: n, label: String(n) }; }), s.sessionSize, set('sessionSize'), 'Cards per review session')),
      row('Review style', 'Quiz checks your answer for you. Flashcards let you grade yourself, which is faster once you are honest with yourself.',
        UI.segmented([{ value: 'quiz', label: 'Quiz' }, { value: 'flashcards', label: 'Flashcards' }], s.reviewStyle, set('reviewStyle'), 'Review style')),
      row('Typing exercises', 'Type answers in romaji; they turn into kana as you go.', UI.toggle(s.typing, set('typing'), 'Typing exercises')),
      row('Listening exercises', null, UI.toggle(s.listening, set('listening'), 'Listening exercises'))));

    var audioOk = LD.audio.available(lang());
    var voices = LD.audio.voices(lang());
    var voiceSelect = h('select', { 'aria-label': 'Voice', onchange: function () { LD.store.setSetting('voice', voiceSelect.value); LD.audio.speak('こんにちは', lang()); } },
      h('option', { value: '' }, 'Best available'),
      voices.map(function (v) { var o = h('option', { value: v }, v); if (v === s.voice) o.selected = true; return o; }));
    page.appendChild(h('section.panel', h('h2', 'Sound'),
      audioOk ? null : h('p.notice', 'This computer has no Japanese voice installed, so spoken audio and listening exercises are off. Installing a Japanese voice in your system’s speech settings turns them on.'),
      row('Speak automatically', 'Say each new word and answer aloud.', UI.toggle(s.autoplay, set('autoplay'), 'Speak automatically')),
      row('Speaking speed', null, UI.segmented([{ value: 0.7, label: 'Slow' }, { value: 0.9, label: 'Normal' }, { value: 1.1, label: 'Fast' }], s.speechRate, function (v) { LD.store.setSetting('speechRate', v); LD.audio.speak('こんにちは', lang(), v); }, 'Speaking speed')),
      voices.length > 1 ? row('Voice', null, voiceSelect) : null,
      row('Answer sounds', 'A short chime for right and wrong answers.', UI.toggle(s.sound, set('sound'), 'Answer sounds'))));

    /* backup */
    var fileInput = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () { confirmImport(String(reader.result)); fileInput.value = ''; };
      reader.readAsText(f);
    } });
    page.appendChild(h('section.panel', h('h2', 'Your progress'),
      h('p.muted', LD.store.persistent()
        ? 'Progress is saved in this browser on this computer. Save a backup file now and then, and before clearing browser data or moving to another computer.'
        : 'This browser is not letting the app save, so progress will be lost when you close the window. Save a backup file before you leave.'),
      h('div.row',
        UI.button('Save backup file', { kind: 'secondary', icon: 'download' }, function () { LD.app.saveBackup(); }),
        UI.button('Copy backup', { kind: 'quiet', icon: 'copy' }, function () { LD.app.copyBackup(); }),
        UI.button('Restore from file', { kind: 'quiet', icon: 'upload' }, function () { fileInput.click(); }),
        UI.button('Restore from pasted text', { kind: 'quiet' }, pasteImport),
        fileInput),
      h('div.row.danger-row', UI.button('Erase all progress', { kind: 'danger' }, function () {
        UI.confirm('Erase all progress?', 'Every lesson, review and streak will be deleted from this computer. This cannot be undone. Your settings are kept.', 'Erase everything', function () {
          LD.store.reset();
          UI.toast('Progress erased');
          LD.app.refresh();
        }, true);
      }))));

    page.appendChild(h('section.panel.about', h('h2', 'About'),
      h('p.muted', 'Lingua Dojo ' + (LD.version || '') + '. Reviews are scheduled with a spaced-repetition method: each time you remember something, the gap before you see it again grows.'),
      LD.platform && LD.platform.aboutExtra ? LD.platform.aboutExtra() : null));
    return page;
  };

  function confirmImport(text) {
    var probe;
    try { probe = JSON.parse(text); } catch (e) { probe = null; }
    if (!probe) { UI.toast('That is not a valid backup file'); return; }
    UI.confirm('Restore this backup?', 'It will replace the progress on this computer.', 'Restore', function () {
      var res = LD.store.importJSON(text);
      UI.toast(res.ok ? 'Restored ' + U.plural(res.cards, 'card') : res.error);
      LD.app.applySettings();
      LD.app.refresh();
    });
  }

  function pasteImport() {
    var area = h('textarea.paste-area', { rows: '8', 'aria-label': 'Backup text', placeholder: 'Paste the backup text here' });
    UI.dialog({
      title: 'Restore from pasted text',
      content: [h('p.muted', 'Paste the text you copied with “Copy backup”.'), area],
      actions: [{ label: 'Cancel' }, { label: 'Restore', kind: 'primary', onclick: function () {
        var res = LD.store.importJSON(area.value);
        UI.toast(res.ok ? 'Restored ' + U.plural(res.cards, 'card') : res.error);
        if (!res.ok) return false;
        LD.app.applySettings();
        LD.app.refresh();
      } }]
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);

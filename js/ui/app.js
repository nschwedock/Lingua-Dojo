/* Lingua Dojo — application shell: navigation, routing, settings, start-up. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var UI = LD.ui;
  var h = UI.h;
  var App = (LD.app = {});

  LD.version = '1.0.0';

  var ROUTES = [
    ['today', 'Today', 'today'],
    ['learn', 'Learn', 'learn'],
    ['kana', 'Kana', 'kana'],
    ['library', 'Library', 'library'],
    ['progress', 'Progress', 'progress'],
    ['preferences', 'Settings', 'prefs']
  ];
  var current = 'today';
  var viewEl = null;
  var navEl = null;

  function routeFromHash() {
    var name = String(location.hash || '').replace(/^#/, '');
    return ROUTES.some(function (r) { return r[0] === name; }) ? name : 'today';
  }

  function drawNav() {
    UI.clear(navEl);
    var due = LD.course.dueIds(Date.now()).length;
    ROUTES.forEach(function (r) {
      var a = h('a.nav-link', { href: '#' + r[0], 'aria-current': r[0] === current ? 'page' : null },
        UI.icon(r[2]), h('span.nav-label', r[1]),
        r[0] === 'today' && due ? h('span.badge', { 'aria-label': due + ' reviews due' }, due > 99 ? '99+' : String(due)) : null);
      navEl.appendChild(a);
    });
  }

  function draw(keepScroll) {
    var main = document.getElementById('main');
    var y = keepScroll ? main.scrollTop : 0;
    var wy = keepScroll ? window.scrollY : 0;
    UI.clear(viewEl);
    viewEl.appendChild(UI.views[current]());
    drawNav();
    main.scrollTop = y;
    window.scrollTo(0, wy);
    document.title = ROUTES.filter(function (r) { return r[0] === current; })[0][1] + ' · Lingua Dojo';
  }

  App.refresh = function () { if (!UI.study.active()) draw(true); else drawNav(); };

  App.go = function (name) {
    if (location.hash !== '#' + name) location.hash = name; else { current = name; draw(false); }
  };

  /* ---- settings that change the page itself ---- */
  App.applySettings = function () {
    var s = LD.store.settings();
    var dark = s.theme === 'dark' || (s.theme === 'auto' && root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-furigana', s.furigana);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#131922' : '#F2F4EF');
  };

  /* ---- starting sessions ---- */
  function sessionOpts() {
    var s = LD.store.settings();
    return { audio: LD.audio.available(LD.course.pack().ttsLang), typing: s.typing, listening: s.listening };
  }
  function afterStudy(extra) {
    return function (summary) {
      draw(false);
      if (extra) extra(summary);
    };
  }

  App.startLesson = function (lessonId, onExit) {
    var pack = LD.course.pack();
    var lesson = pack.lessonIndex[lessonId];
    if (!lesson) return;
    var session = LD.session.lesson(lessonId, sessionOpts());
    UI.study.open({ session: session, intro: lesson.intro || null, onExit: onExit || afterStudy() });
  };

  App.startReview = function (onExit) {
    var s = LD.store.settings();
    var opts = sessionOpts();
    opts.size = s.sessionSize;
    opts.style = s.reviewStyle;
    var session = LD.session.review(opts);
    if (!session.goal) { UI.toast('Nothing is due for review right now'); return; }
    UI.study.open({ session: session, onExit: onExit || afterStudy() });
  };

  App.startDrill = function (ids, title) {
    if (!ids.length) return;
    var opts = sessionOpts();
    opts.title = title;
    UI.study.open({ session: LD.session.drill(ids, opts), onExit: afterStudy() });
  };

  App.skipKana = function () {
    var pack = LD.course.pack();
    var kanaUnits = pack.units.filter(function (u) { return u.id === 'hiragana' || u.id === 'katakana'; });
    UI.confirm('Skip the kana lessons?',
      'Hiragana and katakana will be marked as known and you will start with your first conversations. The characters still come up in review over the next few days, so any you are shaky on will get practice.',
      'Skip kana', function () {
        var ids = [];
        kanaUnits.forEach(function (u) { u.lessons.forEach(function (l) { ids.push(l.id); }); });
        LD.session.markKnown(ids);
        LD.store.lang().lastUnit = 'basics';
        LD.store.setSetting('romaji', false);
        LD.store.flush();
        draw(false);
      });
  };

  /* ---- backup ---- */
  function backupName() { return 'lingua-dojo-backup-' + U.dayKey(Date.now(), 0) + '.json'; }

  App.saveBackup = function () {
    var text = LD.store.exportJSON();
    LD.platform.saveFile(backupName(), text).then(function (ok) {
      UI.toast(ok ? 'Backup saved to your downloads' : 'Could not save a file here. Use “Copy backup” instead.');
    });
  };

  App.copyBackup = function () {
    var text = LD.store.exportJSON();
    var done = function () { UI.toast('Backup copied. Paste it somewhere safe.'); };
    var manual = function () {
      var area = h('textarea.paste-area', { rows: '8', readonly: true, 'aria-label': 'Backup text' });
      area.value = text;
      UI.dialog({ title: 'Copy your backup', content: [h('p.muted', 'Select all of this text, copy it, and keep it somewhere safe.'), area], actions: [{ label: 'Done', kind: 'primary' }] });
      setTimeout(function () { area.focus(); area.select(); }, 50);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual);
      else manual();
    } catch (e) { manual(); }
  };

  /* Keep a copy of the app on the device so it opens without a connection.
     Only where that is possible: a real web address, outside a host frame. */
  function registerOffline() {
    try {
      var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
      if (!('serviceWorker' in navigator) || root.claude || root.top !== root) return;
      if (location.protocol !== 'https:' && !(location.protocol === 'http:' && local)) return;
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline use is a bonus */ });
    } catch (e) { /* ignore */ }
  }

  /* ---- start-up ---- */
  App.boot = function () {
    LD.store.init();
    App.applySettings();
    viewEl = document.getElementById('view');
    navEl = document.getElementById('nav');
    current = routeFromHash();
    draw(false);

    root.addEventListener('hashchange', function () {
      if (UI.study.active()) return;
      current = routeFromHash();
      draw(false);
    });
    if (root.matchMedia) {
      var mq = root.matchMedia('(prefers-color-scheme: dark)');
      var onScheme = function () { App.applySettings(); };
      if (mq.addEventListener) mq.addEventListener('change', onScheme); else if (mq.addListener) mq.addListener(onScheme);
    }
    /* voices arrive late in some browsers: redraw so speaker buttons appear */
    LD.audio.onChange(function () { App.refresh(); });
    /* save before the window closes, and refresh counts when it comes back */
    root.addEventListener('pagehide', function () { LD.store.flush(); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') LD.store.flush(); else App.refresh();
    });
    /* cards come due while the app sits open */
    setInterval(function () { if (!UI.study.active() && document.visibilityState !== 'hidden') drawNav(); }, 60000);

    document.addEventListener('keydown', function (e) {
      if (UI.study.active() || UI.dialogOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key === 'r' || e.key === 'R') { if (LD.course.dueIds(Date.now()).length) { e.preventDefault(); App.startReview(); } }
      else if (e.key === 'l' || e.key === 'L') { var n = LD.course.nextLesson(); if (n) { e.preventDefault(); App.startLesson(n.id); } }
      else if (e.key === '/') { e.preventDefault(); App.go('library'); setTimeout(function () { var s = document.querySelector('.search-input'); if (s) s.focus(); }, 30); }
    });

    if (LD.platform && LD.platform.start) LD.platform.start();
    registerOffline();
    document.documentElement.classList.add('ready');
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', App.boot); else App.boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);

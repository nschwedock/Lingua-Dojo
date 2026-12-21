/* Lingua Dojo — progress storage.
   Everything the learner has done lives in one JSON document, saved to the
   browser's localStorage on this computer. A host (see platform.js) can add a
   remote copy; the app itself never depends on one. */
(function (root) {
  'use strict';
  var LD = (root.LD = root.LD || {});
  var U = LD.util;
  var Store = (LD.store = {});

  var KEY = 'lingua-dojo:v1';
  var VERSION = 1;

  Store.DEFAULT_SETTINGS = {
    theme: 'auto',        /* auto | light | dark */
    goalXp: 100,          /* daily goal */
    sessionSize: 20,      /* cards per review session */
    furigana: 'always',   /* always | hover | never */
    romaji: true,         /* show romaji under kana while learning */
    autoplay: true,       /* speak Japanese automatically */
    speechRate: 0.9,
    voice: '',            /* name of the preferred system voice; '' = pick the best one */
    typing: true,         /* include typing exercises */
    listening: true,      /* include listening exercises */
    reviewStyle: 'quiz',  /* quiz | flashcards */
    sound: true           /* answer chimes */
  };

  function blank() {
    return {
      v: VERSION,
      updatedAt: 0,
      settings: {},
      activeLang: 'ja',
      langs: {},
      days: {}
    };
  }

  var state = blank();
  var listeners = [];
  var saveTimer = null;
  var backend = null;
  var remote = null;

  function detectBackend() {
    try {
      var ls = root.localStorage;
      if (!ls) return null;
      ls.setItem(KEY + ':probe', '1');
      ls.removeItem(KEY + ':probe');
      return ls;
    } catch (e) {
      return null;
    }
  }

  /* Accept anything shaped like our document and repair the rest, so an old
     or hand-edited backup can never crash the app. */
  function sanitize(raw) {
    var s = blank();
    if (!raw || typeof raw !== 'object') return s;
    s.updatedAt = +raw.updatedAt || 0;
    if (raw.settings && typeof raw.settings === 'object') {
      Object.keys(Store.DEFAULT_SETTINGS).forEach(function (k) {
        if (typeof raw.settings[k] === typeof Store.DEFAULT_SETTINGS[k]) s.settings[k] = raw.settings[k];
      });
    }
    if (typeof raw.activeLang === 'string') s.activeLang = raw.activeLang;
    if (raw.langs && typeof raw.langs === 'object') {
      Object.keys(raw.langs).forEach(function (id) {
        var L = raw.langs[id] || {};
        var out = { cards: {}, lessons: {}, lastUnit: typeof L.lastUnit === 'string' ? L.lastUnit : '' };
        if (L.cards && typeof L.cards === 'object') {
          Object.keys(L.cards).forEach(function (cid) {
            var c = L.cards[cid];
            if (c && typeof c === 'object' && isFinite(c.due) && typeof c.s === 'string') {
              out.cards[cid] = {
                s: c.s === 'review' || c.s === 'relearning' ? c.s : 'learning',
                due: +c.due, ivl: +c.ivl || 0, ease: +c.ease || 2.5, step: +c.step || 0,
                reps: +c.reps || 0, lapses: +c.lapses || 0, seen: +c.seen || 0,
                right: +c.right || 0, first: +c.first || +c.due, last: +c.last || 0
              };
            }
          });
        }
        if (L.lessons && typeof L.lessons === 'object') {
          Object.keys(L.lessons).forEach(function (lid) {
            if (L.lessons[lid]) out.lessons[lid] = +L.lessons[lid] || 1;
          });
        }
        s.langs[id] = out;
      });
    }
    if (raw.days && typeof raw.days === 'object') {
      Object.keys(raw.days).forEach(function (d) {
        var x = raw.days[d];
        if (/^\d{4}-\d{2}-\d{2}$/.test(d) && x && typeof x === 'object') {
          s.days[d] = { r: +x.r || 0, c: +x.c || 0, n: +x.n || 0, x: +x.x || 0, l: +x.l || 0 };
        }
      });
    }
    return s;
  }

  Store.init = function (opts) {
    backend = opts && 'backend' in opts ? opts.backend : detectBackend();
    state = blank();
    if (backend) {
      try {
        var raw = backend.getItem(KEY);
        if (raw) state = sanitize(JSON.parse(raw));
      } catch (e) {
        state = blank();
      }
    }
    return state;
  };

  Store.persistent = function () { return !!backend; };

  Store.get = function () { return state; };

  Store.settings = function () {
    var out = {};
    Object.keys(Store.DEFAULT_SETTINGS).forEach(function (k) {
      out[k] = k in state.settings ? state.settings[k] : Store.DEFAULT_SETTINGS[k];
    });
    return out;
  };

  Store.setSetting = function (key, value) {
    state.settings[key] = value;
    Store.touch();
  };

  Store.lang = function (id) {
    id = id || state.activeLang;
    if (!state.langs[id]) state.langs[id] = { cards: {}, lessons: {}, lastUnit: '' };
    return state.langs[id];
  };

  Store.day = function (key) {
    key = key || U.dayKey();
    if (!state.days[key]) state.days[key] = { r: 0, c: 0, n: 0, x: 0, l: 0 };
    return state.days[key];
  };

  Store.on = function (fn) {
    listeners.push(fn);
    return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
  };

  Store.flush = function () {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (backend) {
      try { backend.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota or private mode: keep running in memory */ }
    }
    if (remote) { try { remote.push(state); } catch (e2) { /* remote is best-effort */ } }
  };

  /* Mark the document changed: notify the UI and save shortly after. */
  Store.touch = function () {
    state.updatedAt = Date.now();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(Store.flush, 250);
    listeners.slice().forEach(function (fn) { try { fn(state); } catch (e) { /* a broken listener must not block saving */ } });
  };

  Store.exportJSON = function () {
    return JSON.stringify({ app: 'lingua-dojo', exportedAt: new Date().toISOString(), data: state }, null, 2);
  };

  /* Returns { ok, error, cards } without throwing. */
  Store.importJSON = function (text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) { return { ok: false, error: 'That is not a valid backup file (it could not be read as JSON).' }; }
    var data = parsed && parsed.app === 'lingua-dojo' ? parsed.data : parsed;
    if (!data || typeof data !== 'object' || !data.langs) {
      return { ok: false, error: 'That file is not a Lingua Dojo backup.' };
    }
    state = sanitize(data);
    var cards = 0;
    Object.keys(state.langs).forEach(function (id) { cards += Object.keys(state.langs[id].cards).length; });
    Store.touch();
    Store.flush();
    return { ok: true, cards: cards };
  };

  Store.reset = function () {
    var settings = state.settings;
    state = blank();
    state.settings = settings;
    Store.touch();
    Store.flush();
  };

  /* Replace the whole document (used when a newer remote copy arrives). */
  Store.adopt = function (raw) {
    state = sanitize(raw);
    if (backend) { try { backend.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
    listeners.slice().forEach(function (fn) { try { fn(state); } catch (e) { /* ignore */ } });
  };

  Store.setRemote = function (r) { remote = r; };

  /* Days in a row with study, ending today (or yesterday if today is still empty). */
  Store.streak = function (now) {
    var key = U.dayKey(now);
    var n = 0;
    if (!(state.days[key] && state.days[key].x > 0)) key = U.addDays(key, -1);
    while (state.days[key] && state.days[key].x > 0) { n++; key = U.addDays(key, -1); }
    return n;
  };

  Store.studiedToday = function (now) {
    var d = state.days[U.dayKey(now)];
    return !!(d && d.x > 0);
  };

  Store._sanitize = sanitize;
  Store.KEY = KEY;
})(typeof window !== 'undefined' ? window : globalThis);
